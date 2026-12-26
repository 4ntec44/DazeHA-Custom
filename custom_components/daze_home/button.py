"""Plateforme button pour Daze : commandes directes start / resume / stop."""

from __future__ import annotations

from collections.abc import Awaitable, Callable
from dataclasses import dataclass

from homeassistant.components.button import ButtonEntity, ButtonEntityDescription
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import DazeConfigEntry
from .api import DazeApiClient
from .coordinator import DazeCoordinator
from .entity import DazeSocketEntity, socket_device_info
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
    entities: list[ButtonEntity] = []
    for network_uid, network_data in coordinator.data.networks.items():
        for evse in network_data.evses:
            for socket in evse.sockets:
                for description in BUTTON_DESCRIPTIONS:
                    entities.append(
                        DazeChargeButton(
                            coordinator,
                            network_uid,
                            evse.serial_number,
                            socket.id,
                            description,
                        )
                    )
    async_add_entities(entities)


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
    ) -> None:
        super().__init__(coordinator, network_uid, evse_serial, socket_id)
        self.entity_description = description
        self._attr_unique_id = f"{socket_id}_{description.key}"
        evse = self._evse
        socket = self._socket
        if evse is not None and socket is not None:
            self._attr_device_info = socket_device_info(evse, socket)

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
                f"Échec de la commande {self.entity_description.key} sur {socket.serial_number} : {err}"
            ) from err
        await self.coordinator.async_request_refresh()
