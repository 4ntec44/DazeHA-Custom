"""Classes de base pour les entités Daze (réseau / borne / prise)."""

from __future__ import annotations

import inspect
from dataclasses import dataclass, field

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import DazeCoordinator
from .models import DazeAccountData, DazeEvse, DazeNetwork, DazeNetworkData, DazeSocket


def _supports_via_device_id(dev_reg: dr.DeviceRegistry | None = None) -> bool:
    """Indique si le registre d'appareils accepte via_device_id."""
    target = (
        dev_reg.async_get_or_create
        if dev_reg is not None
        else dr.DeviceRegistry.async_get_or_create
    )
    return "via_device_id" in inspect.signature(target).parameters


@dataclass(slots=True)
class DazeDeviceIds:
    """Identifiants internes du registre d'appareils créés hiérarchiquement."""

    network_ids: dict[str, str] = field(default_factory=dict)
    evse_ids: dict[str, str] = field(default_factory=dict)
    socket_ids: dict[str, str] = field(default_factory=dict)


def network_device_info(network: DazeNetwork) -> DeviceInfo:
    return DeviceInfo(
        identifiers={(DOMAIN, network.uid)},
        name=network.name or network.uid,
        manufacturer="Daze",
        model="Réseau",
    )


def evse_device_info(
    network: DazeNetwork,
    evse: DazeEvse,
    *,
    via_device_id: str | None = None,
) -> DeviceInfo:
    via_kwargs: dict[str, object] = {}
    if _supports_via_device_id():
        if via_device_id is not None:
            via_kwargs["via_device_id"] = via_device_id
    else:
        via_kwargs["via_device"] = (DOMAIN, network.uid)
    return DeviceInfo(
        identifiers={(DOMAIN, evse.serial_number)},
        name=evse.evse_name or evse.serial_number,
        manufacturer="Daze",
        model=evse.device_profile or "Dazebox",
        sw_version=evse.software_version,
        hw_version=evse.firmware_version,
        serial_number=evse.serial_number,
        **via_kwargs,  # type: ignore[arg-type]
    )


def socket_device_info(
    evse: DazeEvse,
    socket: DazeSocket,
    *,
    via_device_id: str | None = None,
) -> DeviceInfo:
    via_kwargs: dict[str, object] = {}
    if _supports_via_device_id():
        if via_device_id is not None:
            via_kwargs["via_device_id"] = via_device_id
    else:
        via_kwargs["via_device"] = (DOMAIN, evse.serial_number)
    return DeviceInfo(
        identifiers={(DOMAIN, socket.id)},
        name=f"{evse.evse_name or evse.serial_number} - {socket.serial_number}",
        manufacturer="Daze",
        model="Prise",
        **via_kwargs,  # type: ignore[arg-type]
    )


@callback
def sync_ensure_devices(
    hass: HomeAssistant,
    entry: ConfigEntry,
    data: DazeAccountData,
) -> DazeDeviceIds:
    """Crée d'abord les appareils parents puis lie les enfants via via_device_id."""
    dev_reg = dr.async_get(hass)
    use_via_id = _supports_via_device_id(dev_reg)
    ids = DazeDeviceIds()

    for network_uid, network_data in data.networks.items():
        network = network_data.network
        net_dev = dev_reg.async_get_or_create(
            config_entry_id=entry.entry_id,
            identifiers={(DOMAIN, network.uid)},
            name=network.name or network.uid,
            manufacturer="Daze",
            model="Réseau",
        )
        ids.network_ids[network_uid] = net_dev.id

        for evse in network_data.evses:
            evse_via: dict[str, object] = (
                {"via_device_id": net_dev.id}
                if use_via_id
                else {"via_device": (DOMAIN, network.uid)}
            )
            evse_dev = dev_reg.async_get_or_create(
                config_entry_id=entry.entry_id,
                identifiers={(DOMAIN, evse.serial_number)},
                name=evse.evse_name or evse.serial_number,
                manufacturer="Daze",
                model=evse.device_profile or "Dazebox",
                sw_version=evse.software_version,
                hw_version=evse.firmware_version,
                serial_number=evse.serial_number,
                **evse_via,  # type: ignore[arg-type]
            )
            ids.evse_ids[evse.serial_number] = evse_dev.id

            for socket in evse.sockets:
                socket_via: dict[str, object] = (
                    {"via_device_id": evse_dev.id}
                    if use_via_id
                    else {"via_device": (DOMAIN, evse.serial_number)}
                )
                socket_dev = dev_reg.async_get_or_create(
                    config_entry_id=entry.entry_id,
                    identifiers={(DOMAIN, socket.id)},
                    name=f"{evse.evse_name or evse.serial_number} - {socket.serial_number}",
                    manufacturer="Daze",
                    model="Prise",
                    **socket_via,  # type: ignore[arg-type]
                )
                ids.socket_ids[socket.id] = socket_dev.id

    return ids


class DazeEntity(CoordinatorEntity[DazeCoordinator]):
    """Base commune pour toutes les entités Daze."""

    _attr_has_entity_name = True

    def __init__(self, coordinator: DazeCoordinator, network_uid: str) -> None:
        super().__init__(coordinator)
        self._network_uid = network_uid

    @property
    def _network_data(self) -> DazeNetworkData | None:
        if self.coordinator.data is None:
            return None
        return self.coordinator.data.networks.get(self._network_uid)


class DazeNetworkEntity(DazeEntity):
    @property
    def _network(self) -> DazeNetwork | None:
        data = self._network_data
        return data.network if data is not None else None

    @property
    def available(self) -> bool:
        return super().available and self._network is not None


class DazeEvseEntity(DazeEntity):
    def __init__(
        self, coordinator: DazeCoordinator, network_uid: str, evse_serial: str
    ) -> None:
        super().__init__(coordinator, network_uid)
        self._evse_serial = evse_serial

    @property
    def _evse(self) -> DazeEvse | None:
        data = self._network_data
        if data is None:
            return None
        return next(
            (e for e in data.evses if e.serial_number == self._evse_serial), None
        )

    @property
    def available(self) -> bool:
        return super().available and self._evse is not None


class DazeSocketEntity(DazeEvseEntity):
    def __init__(
        self,
        coordinator: DazeCoordinator,
        network_uid: str,
        evse_serial: str,
        socket_id: str,
    ) -> None:
        super().__init__(coordinator, network_uid, evse_serial)
        self._socket_id = socket_id

    @property
    def _socket(self) -> DazeSocket | None:
        evse = self._evse
        if evse is None:
            return None
        return next((s for s in evse.sockets if s.id == self._socket_id), None)

    @property
    def available(self) -> bool:
        return super().available and self._socket is not None
