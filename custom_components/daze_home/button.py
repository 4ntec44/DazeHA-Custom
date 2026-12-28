"""Plateforme button pour Daze : commandes directes start / resume / stop."""

from __future__ import annotations

from collections.abc import Awaitable, Callable
from dataclasses import dataclass

from homeassistant.components.button import ButtonEntity, ButtonEntityDescription
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import DazeConfigEntry
from .api import DazeApiClient
from .coordinator import DazeCoordinator
from .entity import DazeSocketEntity, socket_device_info, sync_ensure_devices
from .exceptions import DazeCannotConnectError


@dataclass(frozen=True, kw_only=True)
class DazeButtonEntityDescription(ButtonEntityDescription):
    press_fn: Callable[[DazeApiClient, str], Awaitable[None]]


BUTTON_DESCRIPTIONS: tuple[DazeButtonEntityDescription, ...] = (
    DazeButtonEntityDescription(
        key="start_charge",
        translation_key="start_charge",
        press_fn=lambda api, serial: api.async_start_charge(serial),
    ),
    DazeButtonEntityDescription(
        key="resume_charge",
        translation_key="resume_charge",
        press_fn=lambda api, serial: api.async_play_charge(serial),
    ),
    DazeButtonEntityDescription(
        key="stop_charge",
        translation_key="stop_charge",
        press_fn=lambda api, serial: api.async_stop_charge(serial),
    ),
)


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
        new_entities: list[ButtonEntity] = []
        for network_uid, network_data in coordinator.data.networks.items():
            for evse in network_data.evses:
                evse_dev_id = devices.evse_ids.get(evse.serial_number)
                for socket in evse.sockets:
                    for description in BUTTON_DESCRIPTIONS:
                        unique_id = f"{socket.id}_{description.key}"
                        if unique_id in known_unique_ids:
                            continue
                        known_unique_ids.add(unique_id)
                        new_entities.append(
                            DazeChargeButton(
                                coordinator,
                                network_uid,
                                evse.serial_number,
                                socket.id,
                                description,
                                via_device_id=evse_dev_id,
                            )
                        )
        if new_entities:
            async_add_entities(new_entities)

    _async_add_new_entities()
    entry.async_on_unload(coordinator.async_add_listener(_async_add_new_entities))


class DazeChargeButton(DazeSocketEntity, ButtonEntity):
    """Envoie une commande de charge unitaire à une prise."""

    entity_description: DazeButtonEntityDescription

    def __init__(
        self,
        coordinator: DazeCoordinator,
        network_uid: str,
        evse_serial: str,
        socket_id: str,
        description: DazeButtonEntityDescription,
        *,
        via_device_id: str | None = None,
    ) -> None:
        super().__init__(coordinator, network_uid, evse_serial, socket_id)
        self.entity_description = description
        self._attr_unique_id = f"{socket_id}_{description.key}"
        evse = self._evse
        socket = self._socket
        if evse is not None and socket is not None:
            self._attr_device_info = socket_device_info(
                evse, socket, via_device_id=via_device_id
            )

    async def async_press(self) -> None:
        socket = self._socket
        if socket is None:
            return
        try:
            await self.entity_description.press_fn(
                self.coordinator.api, socket.serial_number
            )
        except DazeCannotConnectError as err:
            raise HomeAssistantError(
                f"Échec de la commande {self.entity_description.key} "
                f"sur {socket.serial_number} : {err}"
            ) from err
        await self.coordinator.async_request_refresh()
