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
from .entity import DazeSocketEntity, socket_device_info
from .exceptions import DazeCannotConnectError


async def async_setup_entry(
    hass: HomeAssistant,
    entry: DazeConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    coordinator = entry.runtime_data

    entities: list[SwitchEntity] = []
    for network_uid, network_data in coordinator.data.networks.items():
        for evse in network_data.evses:
            for socket in evse.sockets:
                entities.append(
                    DazeChargingSwitch(
                        coordinator, network_uid, evse.serial_number, socket.id
                    )
                )

    async_add_entities(entities)


class DazeChargingSwitch(DazeSocketEntity, SwitchEntity):
    """Activation / mise en pause de la charge pour une prise."""

    _attr_translation_key = "charging"

    def __init__(
        self,
        coordinator: DazeCoordinator,
        network_uid: str,
        evse_serial: str,
        socket_id: str,
    ) -> None:
        super().__init__(coordinator, network_uid, evse_serial, socket_id)
        self._attr_unique_id = f"{socket_id}_charging"
        self._optimistic_is_on: bool | None = None
        self._optimistic_until: float = 0.0
        self._optimistic_unsub: CALLBACK_TYPE | None = None
        evse = self._evse
        socket = self._socket
        if evse is not None and socket is not None:
            self._attr_device_info = socket_device_info(evse, socket)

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
        return None

    @property
    def is_on(self) -> bool:
        if (
            self._optimistic_is_on is not None
            and time.monotonic() < self._optimistic_until
        ):
            return self._optimistic_is_on
        return self._reported_is_on is True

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
                f"Impossible d'arrêter la charge sur {socket.serial_number} : {err}"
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
