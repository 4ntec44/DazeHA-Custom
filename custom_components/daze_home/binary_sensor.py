"""Plateforme binary_sensor pour Daze (états prêts pour automatisations)."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass

from homeassistant.components.binary_sensor import (
    BinarySensorDeviceClass,
    BinarySensorEntity,
    BinarySensorEntityDescription,
)
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import DazeConfigEntry
from .coordinator import DazeCoordinator
from .entity import (
    DazeEvseEntity,
    DazeNetworkEntity,
    DazeSocketEntity,
    evse_device_info,
    network_device_info,
    socket_device_info,
    sync_ensure_devices,
)
from .models import DazeEvse, DazeNetwork, DazeSocket


@dataclass(frozen=True, kw_only=True)
class DazeSocketBinarySensorDescription(BinarySensorEntityDescription):
    value_fn: Callable[[DazeSocket], bool | None]


@dataclass(frozen=True, kw_only=True)
class DazeEvseBinarySensorDescription(BinarySensorEntityDescription):
    value_fn: Callable[[DazeEvse], bool | None]


@dataclass(frozen=True, kw_only=True)
class DazeNetworkBinarySensorDescription(BinarySensorEntityDescription):
    value_fn: Callable[[DazeNetwork], bool | None]


SOCKET_BINARY_SENSORS: tuple[DazeSocketBinarySensorDescription, ...] = (
    DazeSocketBinarySensorDescription(
        key="charging",
        translation_key="charging",
        device_class=BinarySensorDeviceClass.BATTERY_CHARGING,
        value_fn=lambda s: s.evse_state == 3 if s.evse_state is not None else None,
    ),
    DazeSocketBinarySensorDescription(
        key="paused",
        translation_key="paused",
        value_fn=lambda s: s.is_paused,
    ),
    DazeSocketBinarySensorDescription(
        key="scheduled_paused",
        translation_key="scheduled_paused",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda s: s.is_scheduled_paused,
    ),
    DazeSocketBinarySensorDescription(
        key="smart_tariff_paused",
        translation_key="smart_tariff_paused",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda s: s.is_smart_tariff_paused,
    ),
    DazeSocketBinarySensorDescription(
        key="problem",
        translation_key="problem",
        device_class=BinarySensorDeviceClass.PROBLEM,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda s: (
            s.evse_system_error > 0 if s.evse_system_error is not None else None
        ),
    ),
)

EVSE_BINARY_SENSORS: tuple[DazeEvseBinarySensorDescription, ...] = (
    DazeEvseBinarySensorDescription(
        key="online",
        translation_key="online",
        device_class=BinarySensorDeviceClass.CONNECTIVITY,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda e: e.active,
    ),
    DazeEvseBinarySensorDescription(
        key="eco_mode",
        translation_key="eco_mode",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda e: e.eco_mode_enabled,
    ),
    DazeEvseBinarySensorDescription(
        key="dynamic_load_management",
        translation_key="dynamic_load_management",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda e: e.is_dynamic_load_management_on or e.dpm,
    ),
)

NETWORK_BINARY_SENSORS: tuple[DazeNetworkBinarySensorDescription, ...] = (
    DazeNetworkBinarySensorDescription(
        key="photovoltaic",
        translation_key="photovoltaic",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda n: n.is_photovoltaic,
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
        new_entities: list[BinarySensorEntity] = []

        for network_uid, network_data in coordinator.data.networks.items():
            net_dev_id = devices.network_ids.get(network_uid)
            for description in NETWORK_BINARY_SENSORS:
                unique_id = f"{network_uid}_{description.key}"
                if unique_id not in known_unique_ids:
                    known_unique_ids.add(unique_id)
                    new_entities.append(
                        DazeNetworkBinarySensor(
                            coordinator, network_uid, network_data.network, description
                        )
                    )
            for evse in network_data.evses:
                evse_dev_id = devices.evse_ids.get(evse.serial_number)
                for description in EVSE_BINARY_SENSORS:
                    unique_id = f"{evse.serial_number}_{description.key}"
                    if unique_id not in known_unique_ids:
                        known_unique_ids.add(unique_id)
                        new_entities.append(
                            DazeEvseBinarySensor(
                                coordinator,
                                network_uid,
                                evse.serial_number,
                                description,
                                via_device_id=net_dev_id,
                            )
                        )
                for socket in evse.sockets:
                    for description in SOCKET_BINARY_SENSORS:
                        unique_id = f"{socket.id}_{description.key}"
                        if unique_id not in known_unique_ids:
                            known_unique_ids.add(unique_id)
                            new_entities.append(
                                DazeSocketBinarySensor(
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


class DazeSocketBinarySensor(DazeSocketEntity, BinarySensorEntity):
    entity_description: DazeSocketBinarySensorDescription

    def __init__(
        self,
        coordinator: DazeCoordinator,
        network_uid: str,
        evse_serial: str,
        socket_id: str,
        description: DazeSocketBinarySensorDescription,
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

    @property
    def is_on(self) -> bool | None:
        socket = self._socket
        return self.entity_description.value_fn(socket) if socket is not None else None


class DazeEvseBinarySensor(DazeEvseEntity, BinarySensorEntity):
    entity_description: DazeEvseBinarySensorDescription

    def __init__(
        self,
        coordinator: DazeCoordinator,
        network_uid: str,
        evse_serial: str,
        description: DazeEvseBinarySensorDescription,
        *,
        via_device_id: str | None = None,
    ) -> None:
        super().__init__(coordinator, network_uid, evse_serial)
        self.entity_description = description
        self._attr_unique_id = f"{evse_serial}_{description.key}"
        evse = self._evse
        net_data = self._network_data
        if evse is not None and net_data is not None:
            self._attr_device_info = evse_device_info(
                net_data.network, evse, via_device_id=via_device_id
            )

    @property
    def is_on(self) -> bool | None:
        evse = self._evse
        return self.entity_description.value_fn(evse) if evse is not None else None


class DazeNetworkBinarySensor(DazeNetworkEntity, BinarySensorEntity):
    entity_description: DazeNetworkBinarySensorDescription

    def __init__(
        self,
        coordinator: DazeCoordinator,
        network_uid: str,
        network: DazeNetwork,
        description: DazeNetworkBinarySensorDescription,
    ) -> None:
        super().__init__(coordinator, network_uid)
        self.entity_description = description
        self._attr_unique_id = f"{network_uid}_{description.key}"
        self._attr_device_info = network_device_info(network)

    @property
    def is_on(self) -> bool | None:
        network = self._network
        return self.entity_description.value_fn(network) if network is not None else None
