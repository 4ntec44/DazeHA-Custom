"""Plateforme sensor pour Daze : télémétrie prise, diagnostic borne, tarif réseau."""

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
