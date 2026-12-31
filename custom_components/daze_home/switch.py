"""Plateforme switch pour Daze : interrupteur de charge par prise."""

from __future__ import annotations

import time
from datetime import datetime
from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.event import async_call_later

from . import DazeConfigEntry
from .const import (
    CHARGE_COMMAND_PLAY,
    CHARGE_COMMAND_STOP,
    OPTIMISTIC_STATE_TIMEOUT_SECONDS,
)
from .coordinator import DazeCoordinator
from .entity import DazeSocketEntity, socket_device_info, sync_ensure_devices
from .exceptions import DazeCannotConnectError


async def async_setup_entry(
    hass: HomeAssistant,
    entry: DazeConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    coordinator = entry.runtime_data
    known_unique_ids: set[str] = set()

    @callback
    def _async_add_new_entities() -> None:
        if coordinator.data is None:
            return
        devices = sync_ensure_devices(hass, entry, coordinator.data)
        new_entities: list[SwitchEntity] = []
        for network_uid, network_data in coordinator.data.networks.items():
            for evse in network_data.evses:
                evse_dev_id = devices.evse_ids.get(evse.serial_number)
                for socket in evse.sockets:
                    unique_id = f"{socket.id}_charging"
                    if unique_id in known_unique_ids:
                        continue
                    known_unique_ids.add(unique_id)
                    new_entities.append(
                        DazeChargingSwitch(
                            coordinator,
                            network_uid,
                            evse.serial_number,
                            socket.id,
                            via_device_id=evse_dev_id,
                        )
                    )
        if new_entities:
            async_add_entities(new_entities)

    _async_add_new_entities()
    entry.async_on_unload(coordinator.async_add_listener(_async_add_new_entities))


class DazeChargingSwitch(DazeSocketEntity, SwitchEntity):
    """Activation / mise en pause de la charge pour une prise."""

    _attr_translation_key = "charging"

    def __init__(
        self,
        coordinator: DazeCoordinator,
        network_uid: str,
        evse_serial: str,
        socket_id: str,
        *,
        via_device_id: str | None = None,
    ) -> None:
        super().__init__(coordinator, network_uid, evse_serial, socket_id)
        self._attr_unique_id = f"{socket_id}_charging"
        self._optimistic_is_on: bool | None = None
        self._optimistic_until: float = 0.0
        self._optimistic_unsub: CALLBACK_TYPE | None = None
        evse = self._evse
        socket = self._socket
        if evse is not None and socket is not None:
            self._attr_device_info = socket_device_info(
                evse, socket, via_device_id=via_device_id
            )

    async def async_will_remove_from_hass(self) -> None:
        self._cancel_optimistic_timer()
        await super().async_will_remove_from_hass()

    @property
    def _reported_is_on(self) -> bool | None:
        socket = self._socket
        if socket is None:
            return None
        if socket.available_charge_command == CHARGE_COMMAND_STOP:
            return True
        if socket.available_charge_command == CHARGE_COMMAND_PLAY:
            return False
        # Borne en veille sans session active ni puissance mesurée -> considérée comme éteinte ;
        # en cas de doute (session présente, état inconnu/autre ou puissance > 0), renvoyer None.
        if (
            socket.evse_state == 1
            and socket.session_id is None
            and socket.last_status in (None, 1)
            and not socket.is_paused
            and (socket.last_power is None or socket.last_power <= 0)
        ):
            return False
        return None

    @property
    def is_on(self) -> bool | None:
        if (
            self._optimistic_is_on is not None
            and time.monotonic() < self._optimistic_until
        ):
            return self._optimistic_is_on
        return self._reported_is_on

    async def async_turn_on(self, **kwargs: Any) -> None:
        socket = self._socket
        if socket is None:
            return
        try:
            if socket.is_paused or socket.available_charge_command == CHARGE_COMMAND_PLAY:
                await self.coordinator.api.async_play_charge(socket.serial_number)
            else:
                await self.coordinator.api.async_start_charge(socket.serial_number)
        except DazeCannotConnectError as err:
            raise HomeAssistantError(
                f"Impossible de démarrer/reprendre la charge sur {socket.serial_number} : {err}"
            ) from err
        await self._async_assume_state(True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        socket = self._socket
        if socket is None:
            return
        try:
            await self.coordinator.api.async_stop_charge(socket.serial_number)
        except DazeCannotConnectError as err:
            raise HomeAssistantError(
                f"Impossible de mettre la charge en pause sur {socket.serial_number} : {err}"
            ) from err
        await self._async_assume_state(False)

    @callback
    def _cancel_optimistic_timer(self) -> None:
        if self._optimistic_unsub is not None:
            self._optimistic_unsub()
            self._optimistic_unsub = None

    @callback
    def _handle_optimistic_timeout(self, _now: datetime) -> None:
        self._optimistic_unsub = None
        self._optimistic_is_on = None
        self.async_write_ha_state()

    async def _async_assume_state(self, is_on: bool) -> None:
        self._cancel_optimistic_timer()
        self._optimistic_is_on = is_on
        self._optimistic_until = time.monotonic() + OPTIMISTIC_STATE_TIMEOUT_SECONDS
        self._optimistic_unsub = async_call_later(
            self.hass,
            OPTIMISTIC_STATE_TIMEOUT_SECONDS,
            self._handle_optimistic_timeout,
        )
        self.async_write_ha_state()
        await self.coordinator.async_request_refresh()

    @callback
    def _handle_coordinator_update(self) -> None:
        if (
            self._optimistic_is_on is not None
            and self._reported_is_on == self._optimistic_is_on
        ):
            self._cancel_optimistic_timer()
            self._optimistic_is_on = None
        super()._handle_coordinator_update()
