import type { FixedFile } from './fixedCoreFiles';

export const PLATFORM_FIXED_FILES: FixedFile[] = [
  {
    id: 'switch.py',
    path: 'custom_components/daze_home/switch.py',
    language: 'python',
    status: 'modified',
    summary: 'Timer async_call_later pour expiration propre de l’état optimiste (annulé à l’unload) et conversion des erreurs réseau en HomeAssistantError.',
    content: `"""Plateforme switch pour Daze : interrupteur de charge par prise."""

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
`,
  },
  {
    id: 'button.py',
    path: 'custom_components/daze_home/button.py',
    language: 'python',
    status: 'modified',
    summary: 'Utilisation de entry.runtime_data et conversion propre de DazeCannotConnectError en HomeAssistantError.',
    content: `"""Plateforme button pour Daze : commandes directes start / resume / stop."""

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
                f"Échec de la commande {self.entity_description.key} sur {socket.serial_number} : {err}"
            ) from err
        await self.coordinator.async_request_refresh()
`,
  },
  {
    id: 'binary_sensor.py',
    path: 'custom_components/daze_home/binary_sensor.py',
    language: 'python',
    status: 'added',
    summary: 'Nouvelle plateforme exploitant les indicateurs déjà retournés par l’API Daze : charge active, pause, pause programmée, tarif intelligent, erreur, connectivité, mode éco, DPM et PV.',
    content: `"""Plateforme binary_sensor pour Daze (états prêts pour automatisations)."""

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
`,
  },
  {
    id: 'sensor.py',
    path: 'custom_components/daze_home/sensor.py',
    language: 'python',
    status: 'modified',
    summary: 'Ajout des gardes nulles, unité EUR/kWh sur DazeNetworkTariffSensor, capteur session_energy_remote (remoteInfo.deliveredEnergyAsWattHour) et entry.runtime_data.',
    content: `"""Plateforme sensor pour Daze : télémétrie prise, diagnostic borne, tarif réseau."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime
from typing import Any

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.const import (
    EntityCategory,
    UnitOfElectricCurrent,
    UnitOfElectricPotential,
    UnitOfEnergy,
    UnitOfPower,
    UnitOfTemperature,
    UnitOfTime,
)
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.event import (
    async_track_state_change_event,
    async_track_time_change,
)
from homeassistant.helpers.restore_state import RestoreEntity
from homeassistant.helpers.typing import StateType
from homeassistant.util import dt as dt_util

from . import DazeConfigEntry
from .const import (
    CHARGE_COMMAND_LABELS,
    DEFAULT_TARIFF_MODE,
    DOMAIN,
    EVSE_STATE_LABELS,
    EVSE_SYSTEM_ERROR_LABELS,
    OPTION_TARIFF_MODE,
    OPTION_TARIFF_TEMPO_COLOR_ENTITY,
    TARIFF_MODE_TEMPO,
    TARIFF_MODE_TOU,
)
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
from .tariff import (
    configured_hc_entity_ids,
    record_tempo_color,
    resolve_tariff,
    scheduled_change_times,
    tempo_effective_date,
)


def _ma_to_a(value: int | None) -> float | None:
    return value / 1000 if value is not None else None


def _wh_to_kwh(value: int | None) -> float | None:
    return value / 1000 if value is not None else None


def _charge_time_to_minutes(value: str | None) -> float | None:
    if not value:
        return None
    parts = value.split(":")
    if len(parts) != 3 or not all(part.isdigit() for part in parts):
        return None
    hours, minutes, seconds = (int(part) for part in parts)
    return round(hours * 60 + minutes + seconds / 60, 1)


def _iso_to_datetime(value: str | None) -> datetime | None:
    return dt_util.parse_datetime(value) if value else None


@dataclass(frozen=True, kw_only=True)
class DazeSocketSensorEntityDescription(SensorEntityDescription):
    value_fn: Callable[[DazeSocket], StateType | datetime]
    requires_three_phase: bool = False


@dataclass(frozen=True, kw_only=True)
class DazeEvseSensorEntityDescription(SensorEntityDescription):
    value_fn: Callable[[DazeEvse], StateType]
    requires_three_phase: bool = False


SOCKET_SENSOR_DESCRIPTIONS: tuple[DazeSocketSensorEntityDescription, ...] = (
    DazeSocketSensorEntityDescription(
        key="power",
        translation_key="power",
        device_class=SensorDeviceClass.POWER,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfPower.WATT,
        value_fn=lambda s: s.last_power,
    ),
    DazeSocketSensorEntityDescription(
        key="session_energy",
        translation_key="session_energy",
        device_class=SensorDeviceClass.ENERGY,
        state_class=SensorStateClass.TOTAL_INCREASING,
        native_unit_of_measurement=UnitOfEnergy.KILO_WATT_HOUR,
        suggested_display_precision=2,
        value_fn=lambda s: _wh_to_kwh(s.last_energy),
    ),
    DazeSocketSensorEntityDescription(
        key="session_energy_remote",
        translation_key="session_energy_remote",
        device_class=SensorDeviceClass.ENERGY,
        state_class=SensorStateClass.TOTAL_INCREASING,
        native_unit_of_measurement=UnitOfEnergy.KILO_WATT_HOUR,
        suggested_display_precision=2,
        entity_category=EntityCategory.DIAGNOSTIC,
        entity_registry_enabled_default=False,
        value_fn=lambda s: _wh_to_kwh(s.session_energy_wh),
    ),
    DazeSocketSensorEntityDescription(
        key="charging_current_l1",
        translation_key="charging_current_l1",
        device_class=SensorDeviceClass.CURRENT,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfElectricCurrent.AMPERE,
        value_fn=lambda s: _ma_to_a(s.last_charging_current_l1),
    ),
    DazeSocketSensorEntityDescription(
        key="charging_current_l2",
        translation_key="charging_current_l2",
        device_class=SensorDeviceClass.CURRENT,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfElectricCurrent.AMPERE,
        value_fn=lambda s: _ma_to_a(s.last_charging_current_l2),
        requires_three_phase=True,
    ),
    DazeSocketSensorEntityDescription(
        key="charging_current_l3",
        translation_key="charging_current_l3",
        device_class=SensorDeviceClass.CURRENT,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfElectricCurrent.AMPERE,
        value_fn=lambda s: _ma_to_a(s.last_charging_current_l3),
        requires_three_phase=True,
    ),
    DazeSocketSensorEntityDescription(
        key="voltage_l1",
        translation_key="voltage_l1",
        device_class=SensorDeviceClass.VOLTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfElectricPotential.VOLT,
        value_fn=lambda s: s.last_ac_voltage_l1,
    ),
    DazeSocketSensorEntityDescription(
        key="voltage_l2",
        translation_key="voltage_l2",
        device_class=SensorDeviceClass.VOLTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfElectricPotential.VOLT,
        value_fn=lambda s: s.last_ac_voltage_l2,
        requires_three_phase=True,
    ),
    DazeSocketSensorEntityDescription(
        key="voltage_l3",
        translation_key="voltage_l3",
        device_class=SensorDeviceClass.VOLTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfElectricPotential.VOLT,
        value_fn=lambda s: s.last_ac_voltage_l3,
        requires_three_phase=True,
    ),
    DazeSocketSensorEntityDescription(
        key="board_temperature",
        translation_key="board_temperature",
        device_class=SensorDeviceClass.TEMPERATURE,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfTemperature.CELSIUS,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda s: s.last_board_temperature,
    ),
    DazeSocketSensorEntityDescription(
        key="case_temperature",
        translation_key="case_temperature",
        device_class=SensorDeviceClass.TEMPERATURE,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfTemperature.CELSIUS,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda s: s.last_case_temperature,
    ),
    DazeSocketSensorEntityDescription(
        key="max_charging_current",
        translation_key="max_charging_current",
        device_class=SensorDeviceClass.CURRENT,
        native_unit_of_measurement=UnitOfElectricCurrent.AMPERE,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda s: _ma_to_a(s.last_max_charging_current),
    ),
    DazeSocketSensorEntityDescription(
        key="status",
        translation_key="status",
        device_class=SensorDeviceClass.ENUM,
        options=list(EVSE_STATE_LABELS.values()),
        value_fn=lambda s: EVSE_STATE_LABELS.get(s.last_status),
    ),
    DazeSocketSensorEntityDescription(
        key="evse_state",
        translation_key="evse_state",
        device_class=SensorDeviceClass.ENUM,
        options=list(EVSE_STATE_LABELS.values()),
        value_fn=lambda s: EVSE_STATE_LABELS.get(s.evse_state),
    ),
    DazeSocketSensorEntityDescription(
        key="system_error",
        translation_key="system_error",
        device_class=SensorDeviceClass.ENUM,
        options=list(EVSE_SYSTEM_ERROR_LABELS.values()),
        value_fn=lambda s: EVSE_SYSTEM_ERROR_LABELS.get(s.evse_system_error),
    ),
    DazeSocketSensorEntityDescription(
        key="fan_status",
        translation_key="fan_status",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda s: s.last_fan_status,
    ),
    DazeSocketSensorEntityDescription(
        key="available_charge_command",
        translation_key="available_charge_command",
        device_class=SensorDeviceClass.ENUM,
        options=list(CHARGE_COMMAND_LABELS.values()),
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda s: CHARGE_COMMAND_LABELS.get(s.available_charge_command),
    ),
    DazeSocketSensorEntityDescription(
        key="session_id",
        translation_key="session_id",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda s: s.session_id,
    ),
    DazeSocketSensorEntityDescription(
        key="session_start",
        translation_key="session_start",
        device_class=SensorDeviceClass.TIMESTAMP,
        value_fn=lambda s: _iso_to_datetime(s.session_start_time),
    ),
    DazeSocketSensorEntityDescription(
        key="session_duration",
        translation_key="session_duration",
        device_class=SensorDeviceClass.DURATION,
        native_unit_of_measurement=UnitOfTime.MINUTES,
        suggested_display_precision=0,
        value_fn=lambda s: _charge_time_to_minutes(s.session_charge_time),
    ),
    DazeSocketSensorEntityDescription(
        key="session_user",
        translation_key="session_user",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda s: s.session_user_name,
    ),
)

EVSE_SENSOR_DESCRIPTIONS: tuple[DazeEvseSensorEntityDescription, ...] = (
    DazeEvseSensorEntityDescription(
        key="wifi_ssid",
        translation_key="wifi_ssid",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda e: e.wifi_ssid,
    ),
    DazeEvseSensorEntityDescription(
        key="software_version",
        translation_key="software_version",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda e: e.software_version,
    ),
    DazeEvseSensorEntityDescription(
        key="firmware_version",
        translation_key="firmware_version",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda e: e.firmware_version,
    ),
    DazeEvseSensorEntityDescription(
        key="grid_current_l1",
        translation_key="grid_current_l1",
        device_class=SensorDeviceClass.CURRENT,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfElectricCurrent.AMPERE,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda e: _ma_to_a(e.last_supply_grid_instant_current_l1),
    ),
    DazeEvseSensorEntityDescription(
        key="grid_current_l2",
        translation_key="grid_current_l2",
        device_class=SensorDeviceClass.CURRENT,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfElectricCurrent.AMPERE,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda e: _ma_to_a(e.last_supply_grid_instant_current_l2),
        requires_three_phase=True,
    ),
    DazeEvseSensorEntityDescription(
        key="grid_current_l3",
        translation_key="grid_current_l3",
        device_class=SensorDeviceClass.CURRENT,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfElectricCurrent.AMPERE,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda e: _ma_to_a(e.last_supply_grid_instant_current_l3),
        requires_three_phase=True,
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
        new_entities: list[SensorEntity] = []

        for network_uid, network_data in coordinator.data.networks.items():
            net_dev_id = devices.network_ids.get(network_uid)
            tariff_uid = f"{network_uid}_tariff"
            if tariff_uid not in known_unique_ids:
                known_unique_ids.add(tariff_uid)
                new_entities.append(
                    DazeNetworkTariffSensor(
                        coordinator, entry, network_uid, network_data.network
                    )
                )
            for evse in network_data.evses:
                evse_dev_id = devices.evse_ids.get(evse.serial_number)
                for description in EVSE_SENSOR_DESCRIPTIONS:
                    if description.requires_three_phase and not evse.evse_is_three_phase:
                        continue
                    unique_id = f"{evse.serial_number}_{description.key}"
                    if unique_id not in known_unique_ids:
                        known_unique_ids.add(unique_id)
                        new_entities.append(
                            DazeEvseSensor(
                                coordinator,
                                network_uid,
                                evse.serial_number,
                                description,
                                via_device_id=net_dev_id,
                            )
                        )
                for socket in evse.sockets:
                    for description in SOCKET_SENSOR_DESCRIPTIONS:
                        if description.requires_three_phase and not evse.evse_is_three_phase:
                            continue
                        unique_id = f"{socket.id}_{description.key}"
                        if unique_id not in known_unique_ids:
                            known_unique_ids.add(unique_id)
                            new_entities.append(
                                DazeSocketSensor(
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


class DazeSocketSensor(DazeSocketEntity, SensorEntity):
    entity_description: DazeSocketSensorEntityDescription

    def __init__(
        self,
        coordinator: DazeCoordinator,
        network_uid: str,
        evse_serial: str,
        socket_id: str,
        description: DazeSocketSensorEntityDescription,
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
    def native_value(self) -> StateType | datetime:
        socket = self._socket
        return self.entity_description.value_fn(socket) if socket is not None else None


class DazeEvseSensor(DazeEvseEntity, SensorEntity):
    entity_description: DazeEvseSensorEntityDescription

    def __init__(
        self,
        coordinator: DazeCoordinator,
        network_uid: str,
        evse_serial: str,
        description: DazeEvseSensorEntityDescription,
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
    def native_value(self) -> StateType:
        evse = self._evse
        return self.entity_description.value_fn(evse) if evse is not None else None


class DazeNetworkTariffSensor(DazeNetworkEntity, RestoreEntity, SensorEntity):
    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_suggested_display_precision = 4

    def __init__(
        self,
        coordinator: DazeCoordinator,
        entry: DazeConfigEntry,
        network_uid: str,
        network: DazeNetwork,
    ) -> None:
        super().__init__(coordinator, network_uid)
        self._entry = entry
        self._attr_unique_id = f"{network_uid}_tariff"
        self._attr_device_info = network_device_info(network)
        self._tariff_unsubs: list[CALLBACK_TYPE] = []
        self._tracker_sig: tuple[Any, ...] | None = None

    def _device_name_starts_with_tariff(self) -> bool:
        dev_name: str | None = None
        dev_entry = getattr(self, "device_entry", None)
        if dev_entry is not None:
            dev_name = dev_entry.name_by_user or dev_entry.name
        elif self.hass is not None:
            dev_reg = dr.async_get(self.hass)
            ident = (DOMAIN, self._network_uid)
            reg_dev = next(
                (
                    dev
                    for dev in dr.async_entries_for_config_entry(
                        dev_reg, self._entry.entry_id
                    )
                    if ident in dev.identifiers
                ),
                None,
            )
            if reg_dev is not None:
                dev_name = reg_dev.name_by_user or reg_dev.name
        if not dev_name:
            network = self._network
            dev_name = network.name if network else None
        if not dev_name:
            return False
        return dev_name.strip().lower().startswith(("tarif", "tariff"))

    @property
    def translation_key(self) -> str | None:
        if self._device_name_starts_with_tariff():
            return None
        return "tariff"

    @property
    def name(self) -> Any:
        if self._device_name_starts_with_tariff():
            return None
        return super().name

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        tempo_entity = self._entry.options.get(OPTION_TARIFF_TEMPO_COLOR_ENTITY)
        if (
            self.hass is not None
            and isinstance(tempo_entity, str)
            and tempo_entity
        ):
            last_state = await self.async_get_last_state()
            if last_state is not None:
                last_color = (last_state.attributes or {}).get("tempo_color")
                last_ts = getattr(last_state, "last_updated", None) or getattr(
                    last_state, "last_changed", None
                )
                if last_color in ("blue", "white", "red") and isinstance(last_ts, datetime):
                    eff_day = tempo_effective_date(dt_util.as_local(last_ts))
                    record_tempo_color(self.hass, tempo_entity, eff_day, last_color)
        self._sync_tariff_trackers()

    async def async_will_remove_from_hass(self) -> None:
        self._clear_tariff_trackers()
        await super().async_will_remove_from_hass()

    @callback
    def _clear_tariff_trackers(self) -> None:
        for unsub in self._tariff_unsubs:
            unsub()
        self._tariff_unsubs.clear()
        self._tracker_sig = None

    @callback
    def _async_tariff_trigger(self, *_args: Any) -> None:
        self._sync_tariff_trackers()
        self.async_write_ha_state()

    @callback
    def _sync_tariff_trackers(self) -> None:
        if self.hass is None:
            return
        opts = self._entry.options
        mode = opts.get(OPTION_TARIFF_MODE, DEFAULT_TARIFF_MODE)
        tempo_entity = opts.get(OPTION_TARIFF_TEMPO_COLOR_ENTITY)
        hc_entities = (
            tuple(configured_hc_entity_ids(opts))
            if mode in (TARIFF_MODE_TOU, TARIFF_MODE_TEMPO)
            else ()
        )
        times = tuple(scheduled_change_times(opts, hass=self.hass))
        sig = (mode, tempo_entity, hc_entities, times)
        if sig == self._tracker_sig:
            return

        self._clear_tariff_trackers()
        self._tracker_sig = sig

        for change_time in times:
            self._tariff_unsubs.append(
                async_track_time_change(
                    self.hass,
                    self._async_tariff_trigger,
                    hour=change_time.hour,
                    minute=change_time.minute,
                    second=0,
                )
            )
        watched_entities: list[str] = list(hc_entities)
        if (
            mode == TARIFF_MODE_TEMPO
            and isinstance(tempo_entity, str)
            and tempo_entity
            and tempo_entity not in watched_entities
        ):
            watched_entities.append(tempo_entity)
        if watched_entities:
            self._tariff_unsubs.append(
                async_track_state_change_event(
                    self.hass,
                    watched_entities,
                    self._async_tariff_trigger,
                )
            )

    @callback
    def _handle_coordinator_update(self) -> None:
        self._sync_tariff_trackers()
        super()._handle_coordinator_update()

    def _resolved(self):
        return resolve_tariff(self.hass, self._entry.options, self._network)

    @property
    def native_unit_of_measurement(self) -> str | None:
        resolved = self._resolved()
        if not resolved.currency_code:
            return None
        return f"{resolved.currency_code}/kWh"

    @property
    def native_value(self) -> StateType:
        return self._resolved().price

    @property
    def extra_state_attributes(self) -> dict[str, StateType]:
        network = self._network
        if network is None:
            return {}
        resolved = self._resolved()
        return {
            "currency_code": resolved.currency_code,
            "currency_symbol": resolved.currency_symbol,
            "energy_cost": network.energy_cost,
            "tariff_mode": resolved.mode,
            "tariff_period": resolved.period,
            "tempo_color": resolved.tempo_color,
            "tariff_source": resolved.source,
            "api_price_energy": network.price_energy,
        }
`,
  },
  {
    id: 'translations/fr.json',
    path: 'custom_components/daze_home/translations/fr.json',
    language: 'json',
    status: 'added',
    summary: 'Traduction française complète de la configuration, des options, des capteurs, des nouveaux binary_sensor, des boutons et de l’interrupteur.',
    content: `{
  "config": {
    "step": {
      "user": {
        "title": "Connexion à Daze",
        "description": "Saisissez vos identifiants Daze (webportal.dazeservice.com). Seuls les jetons de session sont conservés ; le mot de passe n'est jamais stocké.",
        "data": {
          "email": "E-mail",
          "password": "Mot de passe"
        }
      },
      "reauth_confirm": {
        "title": "Ré-authentification Daze",
        "description": "Votre session Daze n'a pas pu être renouvelée automatiquement. Saisissez à nouveau votre mot de passe.",
        "data": {
          "password": "Mot de passe"
        }
      }
    },
    "error": {
      "invalid_auth": "E-mail ou mot de passe invalide.",
      "cannot_connect": "Impossible de se connecter au serveur Daze.",
      "wrong_account": "Ces identifiants correspondent à un autre compte Daze.",
      "unknown": "Erreur inattendue."
    },
    "abort": {
      "already_configured": "Ce compte Daze est déjà configuré.",
      "reauth_successful": "Ré-authentification réussie."
    }
  },
  "options": {
    "step": {
      "init": {
        "title": "Options Daze, tarif et tableau de bord",
        "description": "Fréquence d'actualisation, mode de tarification (API, Fixe, HP/HC, Tempo EDF) et préférences du panneau latéral.",
        "data": {
          "scan_interval": "Intervalle d'actualisation (secondes)",
          "tariff_mode": "Source du tarif électrique",
          "show_dashboard": "Activer le panneau latéral",
          "show_chart": "Afficher le graphique de puissance en direct",
          "show_session_stats": "Afficher les statistiques de session",
          "show_diagnostics": "Afficher la vue diagnostics",
          "dashboard_theme": "Thème du panneau",
          "dashboard_language": "Langue par défaut du panneau"
        },
        "data_description": {
          "scan_interval": "Délai entre deux interrogations du cloud Daze (entre 30 et 300 secondes).",
          "tariff_mode": "Sélectionnez la source utilisée pour l'entité tarif et le calcul des coûts de recharge.",
          "show_dashboard": "Affiche l'entrée Daze Home dans la barre latérale de Home Assistant.",
          "show_chart": "Affiche la courbe de puissance des 30 dernières minutes.",
          "show_session_stats": "Affiche énergie, durée et coût estimé de la session en cours.",
          "show_diagnostics": "Affiche l'onglet Diagnostics avancés dans le panneau.",
          "dashboard_theme": "Apparence claire, sombre ou automatique selon Home Assistant.",
          "dashboard_language": "Langue d'affichage par défaut du panneau et de la carte."
        }
      },
      "tariff_fixed": {
        "title": "Tarif fixe personnalisé",
        "description": "Remplace le tarif issu de l'API Daze par un prix fixe saisi manuellement.",
        "data": {
          "tariff_currency": "Devise",
          "tariff_fixed_price": "Prix fixe du kWh (TTC)"
        },
        "data_description": {
          "tariff_currency": "Devise affichée sur l'entité tarif et dans l'historique des coûts.",
          "tariff_fixed_price": "Exemple : 0,2516 pour le tarif Base réglementé."
        }
      },
      "tariff_tou": {
        "title": "Tarif Heures Pleines / Heures Creuses",
        "description": "Indiquez vos tarifs HP et HC ainsi que les horaires d'application (saisie manuelle ou entités Home Assistant).",
        "data": {
          "tariff_currency": "Devise",
          "tariff_hp_price": "Prix Heures Pleines (HP)",
          "tariff_hc_price": "Prix Heures Creuses (HC)",
          "tariff_hc_start": "Début des Heures Creuses (manuel)",
          "tariff_hc_start_entity": "Entité HA début des Heures Creuses (optionnel)",
          "tariff_hc_end": "Fin des Heures Creuses (manuel)",
          "tariff_hc_end_entity": "Entité HA fin des Heures Creuses (optionnel)",
          "tariff_hc2_enabled": "Ajouter une 2e plage d'Heures Creuses",
          "tariff_hc2_start": "Début de la 2e plage HC (manuel)",
          "tariff_hc2_start_entity": "Entité HA début 2e plage HC (optionnel)",
          "tariff_hc2_end": "Fin de la 2e plage HC (manuel)",
          "tariff_hc2_end_entity": "Entité HA fin 2e plage HC (optionnel)"
        },
        "data_description": {
          "tariff_currency": "Devise appliquée au capteur tarif et aux coûts estimés.",
          "tariff_hp_price": "Prix par kWh appliqué en dehors des plages d'Heures Creuses.",
          "tariff_hc_price": "Prix réduit par kWh appliqué pendant les plages d'Heures Creuses.",
          "tariff_hc_start": "Exemple : 22:00 (utilisé si aucune entité HA n'est sélectionnée ou si elle est indisponible).",
          "tariff_hc_start_entity": "Ex. input_datetime.hc_debut. Remplace l'horaire manuel ci-dessus pour centraliser vos plages.",
          "tariff_hc_end": "Exemple : 06:00 le lendemain matin (repli si aucune entité n'est définie).",
          "tariff_hc_end_entity": "Ex. input_datetime.hc_fin. Remplace l'horaire manuel ci-dessus.",
          "tariff_hc2_enabled": "Activez si votre contrat dispose d'une seconde plage HC (ex. méridienne).",
          "tariff_hc2_start": "Heure de début de la 2e plage HC (ex. 12:30), si activée.",
          "tariff_hc2_start_entity": "Entrée Home Assistant optionnelle (input_datetime, time, sensor) pour le début de la 2e plage.",
          "tariff_hc2_end": "Heure de fin de la 2e plage HC (ex. 14:30), si activée.",
          "tariff_hc2_end_entity": "Entrée Home Assistant optionnelle (input_datetime, time, sensor) pour la fin de la 2e plage."
        }
      },
      "tariff_tempo": {
        "title": "Tarif EDF Tempo",
        "description": "Configurez les 6 tarifs Tempo (Bleu / Blanc / Rouge en HC et HP), les plages HC (manuelles ou via entités HA) et éventuellement l'entité couleur du jour.",
        "data": {
          "tariff_currency": "Devise",
          "tariff_tempo_color_entity": "Entité couleur du jour Tempo (optionnel)",
          "tariff_tempo_default_color": "Couleur Tempo par défaut (repli)",
          "tariff_hc_start": "Début des Heures Creuses (manuel)",
          "tariff_hc_start_entity": "Entité HA début des Heures Creuses (optionnel)",
          "tariff_hc_end": "Fin des Heures Creuses (manuel)",
          "tariff_hc_end_entity": "Entité HA fin des Heures Creuses (optionnel)",
          "tariff_hc2_enabled": "Ajouter une 2e plage d'Heures Creuses",
          "tariff_hc2_start": "Début de la 2e plage HC (manuel)",
          "tariff_hc2_start_entity": "Entité HA début 2e plage HC (optionnel)",
          "tariff_hc2_end": "Fin de la 2e plage HC (manuel)",
          "tariff_hc2_end_entity": "Entité HA fin 2e plage HC (optionnel)",
          "tariff_tempo_blue_hc": "Jour Bleu — Heures Creuses",
          "tariff_tempo_blue_hp": "Jour Bleu — Heures Pleines",
          "tariff_tempo_white_hc": "Jour Blanc — Heures Creuses",
          "tariff_tempo_white_hp": "Jour Blanc — Heures Pleines",
          "tariff_tempo_red_hc": "Jour Rouge — Heures Creuses",
          "tariff_tempo_red_hp": "Jour Rouge — Heures Pleines"
        },
        "data_description": {
          "tariff_currency": "Devise appliquée au capteur tarif et aux coûts estimés.",
          "tariff_tempo_color_entity": "Ex. sensor.rte_tempo_couleur_actuelle. Laissez vide pour piloter manuellement via la couleur ci-dessous.",
          "tariff_tempo_default_color": "Couleur utilisée si aucune entité n'est liée ou si elle est indisponible.",
          "tariff_hc_start": "Horaire standard EDF Tempo : 22:00 (repli si aucune entité n'est sélectionnée).",
          "tariff_hc_start_entity": "Ex. input_datetime.hc_debut pour centraliser l'heure de début avec vos automatisations.",
          "tariff_hc_end": "Horaire standard EDF Tempo : 06:00 (repli si aucune entité n'est sélectionnée).",
          "tariff_hc_end_entity": "Ex. input_datetime.hc_fin pour centraliser l'heure de fin avec vos automatisations.",
          "tariff_hc2_enabled": "Activez si vous souhaitez définir une 2e plage HC supplémentaire.",
          "tariff_hc2_start": "Heure de début de la 2e plage HC (ex. 12:30), si activée.",
          "tariff_hc2_start_entity": "Entrée Home Assistant optionnelle (input_datetime, time, sensor) pour le début de la 2e plage.",
          "tariff_hc2_end": "Heure de fin de la 2e plage HC (ex. 14:30), si activée.",
          "tariff_hc2_end_entity": "Entrée Home Assistant optionnelle (input_datetime, time, sensor) pour la fin de la 2e plage.",
          "tariff_tempo_blue_hc": "Prix par kWh en jour Bleu pendant les Heures Creuses.",
          "tariff_tempo_blue_hp": "Prix par kWh en jour Bleu pendant les Heures Pleines.",
          "tariff_tempo_white_hc": "Prix par kWh en jour Blanc pendant les Heures Creuses.",
          "tariff_tempo_white_hp": "Prix par kWh en jour Blanc pendant les Heures Pleines.",
          "tariff_tempo_red_hc": "Prix par kWh en jour Rouge pendant les Heures Creuses.",
          "tariff_tempo_red_hp": "Prix par kWh en jour Rouge pendant les Heures Pleines."
        }
      }
    },
    "error": {
      "invalid_time_range": "L'heure de début et l'heure de fin ne peuvent pas être identiques."
    }
  },
  "selector": {
    "tariff_mode": {
      "options": {
        "api": "Tarif cloud DAZE (API par défaut)",
        "fixed": "Tarif fixe personnalisé",
        "tou": "Heures Pleines / Heures Creuses (HP / HC)",
        "tempo": "Tempo EDF (Bleu / Blanc / Rouge)"
      }
    },
    "tempo_color": {
      "options": {
        "blue": "Bleu",
        "white": "Blanc",
        "red": "Rouge"
      }
    },
    "dashboard_theme": {
      "options": {
        "auto": "Automatique (Home Assistant)",
        "dark": "Sombre",
        "light": "Clair"
      }
    },
    "dashboard_language": {
      "options": {
        "auto": "Automatique (Home Assistant)",
        "fr": "Français",
        "en": "English",
        "it": "Italiano",
        "es": "Español",
        "zh": "简体中文",
        "ja": "日本語"
      }
    }
  },
  "entity": {
    "binary_sensor": {
      "charging": { "name": "En charge" },
      "paused": { "name": "Charge en pause" },
      "scheduled_paused": { "name": "Pause programmée" },
      "smart_tariff_paused": { "name": "Pause tarif intelligent" },
      "problem": { "name": "Problème détecté" },
      "online": { "name": "Connectivité borne" },
      "eco_mode": { "name": "Mode éco / solaire" },
      "dynamic_load_management": { "name": "Délestage dynamique (DPM)" },
      "photovoltaic": { "name": "Installation photovoltaïque" }
    },
    "button": {
      "start_charge": { "name": "Démarrer la charge" },
      "resume_charge": { "name": "Reprendre la charge" },
      "stop_charge": { "name": "Mettre la charge en pause" }
    },
    "sensor": {
      "power": { "name": "Puissance" },
      "session_energy": { "name": "Énergie de session" },
      "session_energy_remote": { "name": "Énergie de session (remoteInfo)" },
      "charging_current_l1": { "name": "Courant de charge L1" },
      "charging_current_l2": { "name": "Courant de charge L2" },
      "charging_current_l3": { "name": "Courant de charge L3" },
      "voltage_l1": { "name": "Tension L1" },
      "voltage_l2": { "name": "Tension L2" },
      "voltage_l3": { "name": "Tension L3" },
      "board_temperature": { "name": "Température carte" },
      "case_temperature": { "name": "Température boîtier" },
      "max_charging_current": { "name": "Courant de charge max." },
      "status": {
        "name": "Statut",
        "state": {
          "standby": "En veille",
          "ev_connected_wait_auth": "Véhicule connecté, en attente d'autorisation",
          "charging": "En charge",
          "evse_error": "Erreur",
          "ev_connected_authorized": "Véhicule connecté, autorisé",
          "ev_connected_wait_power": "Véhicule connecté, en attente de puissance",
          "preparing": "Préparation",
          "finishing": "Fin de charge",
          "reserved": "Réservé",
          "scheduled_pause": "En pause (programmée)",
          "smart_tariff_pause": "En pause (tarif intelligent)"
        }
      },
      "evse_state": {
        "name": "État EVSE",
        "state": {
          "standby": "En veille",
          "ev_connected_wait_auth": "Véhicule connecté, en attente d'autorisation",
          "charging": "En charge",
          "evse_error": "Erreur",
          "ev_connected_authorized": "Véhicule connecté, autorisé",
          "ev_connected_wait_power": "Véhicule connecté, en attente de puissance",
          "preparing": "Préparation",
          "finishing": "Fin de charge",
          "reserved": "Réservé",
          "scheduled_pause": "En pause (programmée)",
          "smart_tariff_pause": "En pause (tarif intelligent)"
        }
      },
      "system_error": {
        "name": "Erreur système",
        "state": {
          "none": "Aucune erreur",
          "fault_rcm": "Défaut RCM",
          "fault_rcm_test": "Défaut autotest RCM",
          "cp_state_e": "Erreur pilote de contrôle (état E)",
          "fault_contactor": "Défaut contacteur",
          "cp_state_invalid": "État pilote de contrôle invalide",
          "overtemperature": "Surchauffe",
          "overcurrent": "Surintensité",
          "fault_pivot": "Défaut pivot",
          "triggered_rcbo": "Disjoncteur différentiel déclenché",
          "evse_not_powered": "Borne non alimentée",
          "board_l1_overtemp": "Surchauffe carte L1"
        }
      },
      "fan_status": { "name": "État ventilateur" },
      "available_charge_command": {
        "name": "Commande de charge disponible",
        "state": {
          "stop": "Mettre en pause",
          "play": "Reprendre"
        }
      },
      "session_id": { "name": "ID de session" },
      "session_start": { "name": "Début de session" },
      "session_duration": { "name": "Durée de session" },
      "session_user": { "name": "Utilisateur de session" },
      "wifi_ssid": { "name": "SSID Wi-Fi" },
      "software_version": { "name": "Version logicielle" },
      "firmware_version": { "name": "Version firmware" },
      "grid_current_l1": { "name": "Courant réseau L1" },
      "grid_current_l2": { "name": "Courant réseau L2" },
      "grid_current_l3": { "name": "Courant réseau L3" },
      "tariff": { "name": "Tarif énergie" }
    },
    "switch": {
      "charging": { "name": "Charge (pause / reprise)" }
    }
  }
}
`,
  },
  {
    id: 'manifest.json',
    path: 'custom_components/daze_home/manifest.json',
    language: 'json',
    status: 'modified',
    summary: 'Domaine daze_home, ordre strict hassfest (domain, name, puis clés alphabétiques), pré-requis Marketplace (categories, connectivity, issue_tracker, version), liens publics DazeHA-Custom et version 1.3.17.',
    content: `{
  "domain": "daze_home",
  "name": "Daze Home",
  "after_dependencies": ["recorder"],
  "categories": ["energy.ev_charging"],
  "codeowners": ["@4ntec44"],
  "config_flow": true,
  "connectivity": ["cloud"],
  "dependencies": ["frontend", "http", "panel_custom"],
  "documentation": "https://github.com/4ntec44/DazeHA-Custom",
  "integration_type": "hub",
  "iot_class": "cloud_polling",
  "issue_tracker": "https://github.com/4ntec44/DazeHA-Custom/issues",
  "requirements": [],
  "version": "1.3.17"
}
`,
  },
  {
    id: 'icons.json',
    path: 'custom_components/daze_home/icons.json',
    language: 'json',
    status: 'modified',
    summary: 'Ajout des icônes MDI pour la nouvelle plateforme binary_sensor.',
    content: `{
  "entity": {
    "binary_sensor": {
      "charging": { "default": "mdi:battery-charging" },
      "paused": { "default": "mdi:pause-circle-outline" },
      "scheduled_paused": { "default": "mdi:calendar-clock" },
      "smart_tariff_paused": { "default": "mdi:cash-clock" },
      "problem": { "default": "mdi:alert-circle-outline" },
      "online": { "default": "mdi:lan-connect" },
      "eco_mode": { "default": "mdi:leaf" },
      "dynamic_load_management": { "default": "mdi:scale-balance" },
      "photovoltaic": { "default": "mdi:solar-power" }
    },
    "button": {
      "start_charge": { "default": "mdi:play" },
      "resume_charge": { "default": "mdi:play-pause" },
      "stop_charge": { "default": "mdi:stop" }
    },
    "switch": {
      "charging": { "default": "mdi:ev-station" }
    }
  }
}
`,
  },
  {
    id: 'hacs.json',
    path: 'hacs.json',
    language: 'json',
    status: 'modified',
    summary: 'Relèvement de la version minimale Home Assistant sur 2026.8.0 (via_device_id).',
    content: `{
  "name": "Daze Home",
  "render_readme": true,
  "homeassistant": "2026.8.0"
}
`,
  },
  {
    id: 'pyproject.toml',
    path: 'pyproject.toml',
    language: 'toml',
    status: 'modified',
    summary: 'Assouplissement requires-python de >=3.14 à >=3.12 pour correspondre aux environnements Home Assistant réels.',
    content: `[project]
name = "daze-home"
version = "1.3.17"
description = "Home Assistant custom integration for Daze EV charging products (Dazebox)"
readme = "README.md"
requires-python = ">=3.12"
dependencies = []

[dependency-groups]
dev = [
    "homeassistant",
    "pytest",
    "pytest-asyncio",
    "pytest-homeassistant-custom-component",
    "boto3",
    "pycognito",
    "requests",
    "ruff",
]

[tool.pytest.ini_options]
asyncio_mode = "auto"
testpaths = ["tests"]

[tool.ruff]
line-length = 100
target-version = "py312"

[tool.ruff.lint]
select = ["E", "F", "I", "UP", "B", "SIM"]
`,
  },
];
