"""Compatibilité Home Assistant et API Daze simulée pour la suite de tests.

Permet d'exécuter les tests aussi bien dans un environnement Home Assistant complet
(pytest + pytest-homeassistant-custom-component) qu'avec Python standard seul.
"""

from __future__ import annotations

import asyncio
import copy
import importlib
import json
import sys
import types
from collections import defaultdict
from contextlib import ExitStack, contextmanager
from dataclasses import dataclass, field
from datetime import UTC, datetime
from enum import StrEnum
from pathlib import Path
from typing import Any, Generic, TypeVar
from unittest.mock import AsyncMock, patch
from urllib.parse import unquote

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))


def ensure_test_dependencies() -> None:
    """Installe des shims légers uniquement si aiohttp / voluptuous / HA sont absents."""
    try:
        import aiohttp  # noqa: F401
    except ImportError:
        _install_aiohttp_shim()

    try:
        import voluptuous  # noqa: F401
    except ImportError:
        _install_voluptuous_shim()

    try:
        import homeassistant  # noqa: F401
    except ImportError:
        _install_homeassistant_shim()


def _install_aiohttp_shim() -> None:
    mod = types.ModuleType("aiohttp")

    class ClientTimeout:
        def __init__(self, total: float | None = None, connect: float | None = None) -> None:
            self.total = total
            self.connect = connect

    class ClientError(Exception):
        pass

    class ContentTypeError(ClientError):
        pass

    class ClientSession:
        pass

    mod.ClientTimeout = ClientTimeout  # type: ignore[attr-defined]
    mod.ClientError = ClientError  # type: ignore[attr-defined]
    mod.ContentTypeError = ContentTypeError  # type: ignore[attr-defined]
    mod.ClientSession = ClientSession  # type: ignore[attr-defined]
    sys.modules["aiohttp"] = mod


def _install_voluptuous_shim() -> None:
    mod = types.ModuleType("voluptuous")

    class Invalid(Exception):
        pass

    class _Marker:
        def __init__(self, schema: Any, default: Any = None) -> None:
            self.schema = schema
            self.default = default

        def __hash__(self) -> int:
            return hash(self.schema)

        def __eq__(self, other: object) -> bool:
            if isinstance(other, _Marker):
                return self.schema == other.schema
            return self.schema == other

    class Required(_Marker):
        pass

    class Optional(_Marker):
        pass

    class In:
        def __init__(self, container: Any) -> None:
            self.container = container

        def __call__(self, value: Any) -> Any:
            if value not in self.container:
                raise Invalid(f"{value!r} not in {self.container!r}")
            return value

    class Coerce:
        def __init__(self, typ: Any) -> None:
            self.typ = typ

        def __call__(self, value: Any) -> Any:
            try:
                return self.typ(value)
            except (TypeError, ValueError) as err:
                raise Invalid(str(err)) from err

    class Range:
        def __init__(self, min: Any = None, max: Any = None) -> None:
            self.min = min
            self.max = max

        def __call__(self, value: Any) -> Any:
            if self.min is not None and value < self.min:
                raise Invalid(f"{value} < {self.min}")
            if self.max is not None and value > self.max:
                raise Invalid(f"{value} > {self.max}")
            return value

    class All:
        def __init__(self, *validators: Any) -> None:
            self.validators = validators

        def __call__(self, value: Any) -> Any:
            cur = value
            for v in self.validators:
                cur = v(cur)
            return cur

    class Schema:
        def __init__(self, schema: dict[Any, Any]) -> None:
            self.schema = schema

        def __call__(self, data: dict[str, Any]) -> dict[str, Any]:
            result = dict(data)
            for key_marker, validator in self.schema.items():
                key = key_marker.schema if isinstance(key_marker, _Marker) else key_marker
                if key not in result:
                    if isinstance(key_marker, Required):
                        raise Invalid(f"Missing required key {key}")
                    if isinstance(key_marker, Optional) and key_marker.default is not None:
                        result[key] = key_marker.default
                    continue
                if callable(validator):
                    result[key] = validator(result[key])
            return result

    mod.Invalid = Invalid  # type: ignore[attr-defined]
    mod.Required = Required  # type: ignore[attr-defined]
    mod.Optional = Optional  # type: ignore[attr-defined]
    mod.In = In  # type: ignore[attr-defined]
    mod.Coerce = Coerce  # type: ignore[attr-defined]
    mod.Range = Range  # type: ignore[attr-defined]
    mod.All = All  # type: ignore[attr-defined]
    mod.Schema = Schema  # type: ignore[attr-defined]
    sys.modules["voluptuous"] = mod


def _ensure_pkg(name: str) -> types.ModuleType:
    if name in sys.modules:
        return sys.modules[name]
    mod = types.ModuleType(name)
    mod.__path__ = []  # type: ignore[attr-defined]
    sys.modules[name] = mod
    if "." in name:
        parent_name, child_name = name.rsplit(".", 1)
        parent = _ensure_pkg(parent_name)
        setattr(parent, child_name, mod)
    return mod


def _install_homeassistant_shim() -> None:
    _ensure_pkg("homeassistant")

    # exceptions
    exc = _ensure_pkg("homeassistant.exceptions")

    class HomeAssistantError(Exception):
        pass

    class ConfigEntryAuthFailed(HomeAssistantError):
        pass

    exc.HomeAssistantError = HomeAssistantError  # type: ignore[attr-defined]
    exc.ConfigEntryAuthFailed = ConfigEntryAuthFailed  # type: ignore[attr-defined]

    # const
    const = _ensure_pkg("homeassistant.const")

    class Platform(StrEnum):
        BINARY_SENSOR = "binary_sensor"
        BUTTON = "button"
        SENSOR = "sensor"
        SWITCH = "switch"

    class EntityCategory(StrEnum):
        CONFIG = "config"
        DIAGNOSTIC = "diagnostic"

    class UnitOfPower(StrEnum):
        WATT = "W"

    class UnitOfEnergy(StrEnum):
        KILO_WATT_HOUR = "kWh"

    class UnitOfElectricCurrent(StrEnum):
        AMPERE = "A"

    class UnitOfElectricPotential(StrEnum):
        VOLT = "V"

    class UnitOfTemperature(StrEnum):
        CELSIUS = "°C"

    class UnitOfTime(StrEnum):
        MINUTES = "min"

    const.CONF_EMAIL = "email"  # type: ignore[attr-defined]
    const.CONF_PASSWORD = "password"  # type: ignore[attr-defined]
    const.Platform = Platform  # type: ignore[attr-defined]
    const.EntityCategory = EntityCategory  # type: ignore[attr-defined]
    const.UnitOfPower = UnitOfPower  # type: ignore[attr-defined]
    const.UnitOfEnergy = UnitOfEnergy  # type: ignore[attr-defined]
    const.UnitOfElectricCurrent = UnitOfElectricCurrent  # type: ignore[attr-defined]
    const.UnitOfElectricPotential = UnitOfElectricPotential  # type: ignore[attr-defined]
    const.UnitOfTemperature = UnitOfTemperature  # type: ignore[attr-defined]
    const.UnitOfTime = UnitOfTime  # type: ignore[attr-defined]

    # core
    core = _ensure_pkg("homeassistant.core")

    def callback(func: Any) -> Any:
        return func

    class HomeAssistant:
        pass

    core.callback = callback  # type: ignore[attr-defined]
    core.CALLBACK_TYPE = Any  # type: ignore[attr-defined]
    core.HomeAssistant = HomeAssistant  # type: ignore[attr-defined]

    # util.dt
    dt_mod = _ensure_pkg("homeassistant.util.dt")
    dt_mod.UTC = UTC  # type: ignore[attr-defined]

    def _dt_now(tz: Any = None) -> datetime:
        return datetime.now(tz or UTC).astimezone()

    def _dt_as_local(value: datetime) -> datetime:
        return value.astimezone() if value.tzinfo else value.replace(tzinfo=UTC).astimezone()

    dt_mod.now = _dt_now  # type: ignore[attr-defined]
    dt_mod.as_local = _dt_as_local  # type: ignore[attr-defined]
    def _parse_datetime(val: str) -> datetime | None:
        if not val:
            return None
        try:
            return datetime.fromisoformat(val.replace("Z", "+00:00"))
        except ValueError:
            return None

    dt_mod.parse_datetime = _parse_datetime  # type: ignore[attr-defined]

    # config_entries
    ce = _ensure_pkg("homeassistant.config_entries")
    T = TypeVar("T")

    class ConfigEntry(Generic[T]):
        pass

    class ConfigFlow:
        def __init_subclass__(cls, domain: str | None = None, **kwargs: Any) -> None:
            cls.domain = domain

    class OptionsFlow:
        hass: Any = None
        handler: Any = None
        _config_entry: Any = None

        @property
        def config_entry(self) -> Any:
            if self._config_entry is not None:
                return self._config_entry
            if self.hass is not None and self.handler is not None:
                return self.hass.config_entries.async_get_entry(self.handler)
            return None

        @config_entry.setter
        def config_entry(self, value: Any) -> None:
            self._config_entry = value

        def async_show_form(
            self,
            *,
            step_id: str,
            data_schema: Any = None,
            errors: dict[str, str] | None = None,
        ) -> dict[str, Any]:
            return {
                "type": "form",
                "step_id": step_id,
                "data_schema": data_schema,
                "errors": errors or {},
            }

        def async_create_entry(
            self, *, title: str = "", data: dict[str, Any]
        ) -> dict[str, Any]:
            return {"type": "create_entry", "title": title, "data": data}

    ce.ConfigEntry = ConfigEntry  # type: ignore[attr-defined]
    ce.ConfigFlow = ConfigFlow  # type: ignore[attr-defined]
    ce.OptionsFlow = OptionsFlow  # type: ignore[attr-defined]
    ce.ConfigFlowResult = dict  # type: ignore[attr-defined]

    # auth.permissions.const
    perm = _ensure_pkg("homeassistant.auth.permissions.const")
    perm.POLICY_CONTROL = "control"  # type: ignore[attr-defined]

    # helpers
    aio_helper = _ensure_pkg("homeassistant.helpers.aiohttp_client")

    def _get_clientsession(hass: Any) -> Any:
        return getattr(hass, "_clientsession", None)

    aio_helper.async_get_clientsession = _get_clientsession  # type: ignore[attr-defined]

    typing_mod = _ensure_pkg("homeassistant.helpers.typing")
    typing_mod.StateType = Any  # type: ignore[attr-defined]

    ep_mod = _ensure_pkg("homeassistant.helpers.entity_platform")
    ep_mod.AddEntitiesCallback = Any  # type: ignore[attr-defined]

    ev_mod = _ensure_pkg("homeassistant.helpers.event")

    def _async_call_later(hass: Any, delay: Any, action: Any) -> Any:
        return lambda: None

    ev_mod.async_call_later = _async_call_later  # type: ignore[attr-defined]

    def _track_time_change(hass: Any, action: Any, **kwargs: Any) -> Any:
        rec = (kwargs, action)
        lst = getattr(hass, "_time_trackers", None)
        if isinstance(lst, list):
            lst.append(rec)

        def _unsub() -> None:
            if isinstance(lst, list) and rec in lst:
                lst.remove(rec)

        return _unsub

    def _track_state_change_event(hass: Any, entity_ids: Any, action: Any) -> Any:
        ids = {entity_ids} if isinstance(entity_ids, str) else set(entity_ids)
        rec = (ids, action)
        lst = getattr(hass, "_state_trackers", None)
        if isinstance(lst, list):
            lst.append(rec)

        def _unsub() -> None:
            if isinstance(lst, list) and rec in lst:
                lst.remove(rec)

        return _unsub

    ev_mod.async_track_time_change = _track_time_change  # type: ignore[attr-defined]
    ev_mod.async_track_state_change_event = _track_state_change_event  # type: ignore[attr-defined]

    dr_mod = _ensure_pkg("homeassistant.helpers.device_registry")

    class DeviceInfo(dict):
        def __init__(self, **kwargs: Any) -> None:
            super().__init__(**kwargs)

    @dataclass
    class DeviceEntry:
        id: str
        identifiers: set[tuple[str, str]]
        name: str | None = None
        name_by_user: str | None = None
        model: str | None = None
        sw_version: str | None = None
        hw_version: str | None = None
        serial_number: str | None = None
        via_device_id: str | None = None
        config_entries: set[str] = field(default_factory=set)

    class DeviceRegistry:
        def __init__(self) -> None:
            self.devices: dict[str, DeviceEntry] = {}
            self._by_ident: dict[tuple[str, str], str] = {}
            self._seq = 0
            self.creation_order: list[tuple[str, tuple[str, str], str | None]] = []

        def async_get(self, device_id: str) -> DeviceEntry | None:
            return self.devices.get(device_id)

        def async_get_device(
            self, identifiers: set[tuple[str, str]] | None = None
        ) -> DeviceEntry | None:
            for ident in identifiers or ():
                if ident in self._by_ident:
                    return self.devices[self._by_ident[ident]]
            return None

        def async_get_or_create(
            self,
            *,
            config_entry_id: str,
            identifiers: set[tuple[str, str]],
            name: str | None = None,
            manufacturer: str | None = None,
            model: str | None = None,
            sw_version: str | None = None,
            hw_version: str | None = None,
            serial_number: str | None = None,
            via_device_id: str | None = None,
            via_device: tuple[str, str] | None = None,
        ) -> DeviceEntry:
            if via_device is not None:
                raise AssertionError("Legacy via_device tuple must not be used; use via_device_id")
            if via_device_id is not None and via_device_id not in self.devices:
                raise AssertionError(
                    f"Parent device {via_device_id} must be created before child {identifiers}"
                )
            existing = self.async_get_device(identifiers=identifiers)
            if existing is not None:
                existing.config_entries.add(config_entry_id)
                if via_device_id is not None:
                    existing.via_device_id = via_device_id
                return existing
            self._seq += 1
            dev_id = f"dev_{self._seq}"
            first_ident = next(iter(identifiers))
            entry = DeviceEntry(
                id=dev_id,
                identifiers=set(identifiers),
                name=name,
                model=model,
                sw_version=sw_version,
                hw_version=hw_version,
                serial_number=serial_number,
                via_device_id=via_device_id,
                config_entries={config_entry_id},
            )
            self.devices[dev_id] = entry
            for ident in identifiers:
                self._by_ident[ident] = dev_id
            self.creation_order.append((dev_id, first_ident, via_device_id))
            return entry

    def dr_async_get(hass: Any) -> DeviceRegistry:
        if not hasattr(hass, "_device_registry"):
            hass._device_registry = DeviceRegistry()
        return hass._device_registry

    def dr_async_entries_for_config_entry(
        registry: DeviceRegistry, config_entry_id: str
    ) -> list[DeviceEntry]:
        return [
            dev
            for dev in registry.devices.values()
            if config_entry_id in dev.config_entries
        ]

    dr_mod.DeviceInfo = DeviceInfo  # type: ignore[attr-defined]
    dr_mod.DeviceEntry = DeviceEntry  # type: ignore[attr-defined]
    dr_mod.DeviceRegistry = DeviceRegistry  # type: ignore[attr-defined]
    dr_mod.async_get = dr_async_get  # type: ignore[attr-defined]
    dr_mod.async_entries_for_config_entry = (  # type: ignore[attr-defined]
        dr_async_entries_for_config_entry
    )

    er_mod = _ensure_pkg("homeassistant.helpers.entity_registry")

    @dataclass
    class RegistryEntry:
        entity_id: str
        unique_id: str
        platform: str
        device_id: str | None = None
        config_entry_id: str | None = None

    class EntityRegistry:
        def __init__(self) -> None:
            self.entities: dict[str, RegistryEntry] = {}

        def register(self, entry: RegistryEntry) -> None:
            self.entities[entry.entity_id] = entry

    def er_async_get(hass: Any) -> EntityRegistry:
        if not hasattr(hass, "_entity_registry"):
            hass._entity_registry = EntityRegistry()
        return hass._entity_registry

    er_mod.RegistryEntry = RegistryEntry  # type: ignore[attr-defined]
    er_mod.EntityRegistry = EntityRegistry  # type: ignore[attr-defined]
    er_mod.async_get = er_async_get  # type: ignore[attr-defined]

    sel_mod = _ensure_pkg("homeassistant.helpers.selector")

    class _BaseSelector:
        def __init__(self, config: Any = None, **kwargs: Any) -> None:
            self.config = config if config is not None else kwargs

        def __call__(self, value: Any) -> Any:
            return value

    for name in (
        "EntitySelector",
        "EntitySelectorConfig",
        "NumberSelector",
        "NumberSelectorConfig",
        "SelectSelector",
        "SelectSelectorConfig",
        "TextSelector",
        "TextSelectorConfig",
        "TimeSelector",
    ):
        setattr(sel_mod, name, _BaseSelector)
    sel_mod.SelectOptionDict = dict  # type: ignore[attr-defined]
    sel_mod.NumberSelectorMode = types.SimpleNamespace(BOX="box")  # type: ignore[attr-defined]
    sel_mod.SelectSelectorMode = types.SimpleNamespace(  # type: ignore[attr-defined]
        DROPDOWN="dropdown"
    )
    sel_mod.TextSelectorType = types.SimpleNamespace(  # type: ignore[attr-defined]
        EMAIL="email", PASSWORD="password"
    )

    coord_mod = _ensure_pkg("homeassistant.helpers.update_coordinator")

    class UpdateFailed(Exception):
        pass

    class DataUpdateCoordinator(Generic[T]):
        def __init__(
            self,
            hass: Any,
            logger: Any,
            *,
            name: str,
            update_interval: Any = None,
            config_entry: Any = None,
        ) -> None:
            self.hass = hass
            self.logger = logger
            self.name = name
            self.update_interval = update_interval
            self.config_entry = config_entry
            self.data: Any = None
            self.last_update_success = True
            self._listeners: list[Any] = []

        def async_add_listener(self, listener: Any) -> Any:
            self._listeners.append(listener)

            def _remove() -> None:
                if listener in self._listeners:
                    self._listeners.remove(listener)

            return _remove

        def async_update_listeners(self) -> None:
            for listener in list(self._listeners):
                listener()

        async def async_config_entry_first_refresh(self) -> None:
            await self.async_refresh()

        async def async_request_refresh(self) -> None:
            await self.async_refresh()

        async def async_refresh(self) -> None:
            try:
                self.data = await self._async_update_data()
                self.last_update_success = True
            except ConfigEntryAuthFailed:
                raise
            except UpdateFailed:
                self.last_update_success = False
            self.async_update_listeners()

        async def _async_update_data(self) -> Any:
            raise NotImplementedError

    class CoordinatorEntity(Generic[T]):
        def __init__(self, coordinator: Any) -> None:
            self.coordinator = coordinator
            self.hass: Any = getattr(coordinator, "hass", None)

        @property
        def available(self) -> bool:
            return bool(self.coordinator.last_update_success)

        async def async_added_to_hass(self) -> None:
            pass

        async def async_will_remove_from_hass(self) -> None:
            pass

        def async_write_ha_state(self) -> None:
            pass

        def _handle_coordinator_update(self) -> None:
            self.async_write_ha_state()

    coord_mod.DataUpdateCoordinator = DataUpdateCoordinator  # type: ignore[attr-defined]
    coord_mod.CoordinatorEntity = CoordinatorEntity  # type: ignore[attr-defined]
    coord_mod.UpdateFailed = UpdateFailed  # type: ignore[attr-defined]

    # storage & restore_state
    store_mod = _ensure_pkg("homeassistant.helpers.storage")

    class Store(Generic[T]):
        def __init__(self, hass: Any, version: int, key: str) -> None:
            self.hass = hass
            self.version = version
            self.key = key
            self.delay_save_calls = 0

        def _backing(self) -> dict[str, Any]:
            if not hasattr(self.hass, "_storage_backing") or self.hass._storage_backing is None:
                self.hass._storage_backing = {}
            return self.hass._storage_backing

        async def async_load(self) -> Any:
            return copy.deepcopy(self._backing().get(self.key))

        async def async_save(self, data: Any) -> None:
            self._backing()[self.key] = copy.deepcopy(data)

        def async_delay_save(self, data_func: Any, delay: float = 0) -> None:
            self.delay_save_calls += 1
            self._backing()[self.key] = copy.deepcopy(data_func())

    store_mod.Store = Store  # type: ignore[attr-defined]

    restore_mod = _ensure_pkg("homeassistant.helpers.restore_state")

    class RestoreEntity:
        _last_state: Any = None

        async def async_get_last_state(self) -> Any:
            return getattr(self, "_last_state", None)

    restore_mod.RestoreEntity = RestoreEntity  # type: ignore[attr-defined]

    # component entities
    class _BaseEntity:
        _attr_unique_id: str | None = None
        _attr_device_info: Any = None
        _attr_translation_key: str | None = None
        _attr_name: str | None = None
        _attr_entity_category: Any = None
        _attr_suggested_display_precision: int | None = None
        hass: Any = None
        entity_description: Any = None

        @property
        def unique_id(self) -> str | None:
            return self._attr_unique_id

        @property
        def device_info(self) -> Any:
            return self._attr_device_info

        @property
        def translation_key(self) -> str | None:
            if self.entity_description is not None:
                return getattr(self.entity_description, "translation_key", None)
            return self._attr_translation_key

        @property
        def name(self) -> str | None:
            tkey = self.translation_key
            return tkey if tkey is not None else self._attr_name

    class _BaseDescription:
        def __init__(self, **kwargs: Any) -> None:
            for k, v in kwargs.items():
                setattr(self, k, v)

    bs_mod = _ensure_pkg("homeassistant.components.binary_sensor")

    class BinarySensorDeviceClass(StrEnum):
        BATTERY_CHARGING = "battery_charging"
        CONNECTIVITY = "connectivity"
        PROBLEM = "problem"

    class BinarySensorEntity(_BaseEntity):
        pass

    @dataclass(frozen=True, kw_only=True)
    class BinarySensorEntityDescription:
        key: str
        translation_key: str | None = None
        device_class: Any = None
        entity_category: Any = None

    bs_mod.BinarySensorDeviceClass = BinarySensorDeviceClass  # type: ignore[attr-defined]
    bs_mod.BinarySensorEntity = BinarySensorEntity  # type: ignore[attr-defined]
    bs_mod.BinarySensorEntityDescription = (  # type: ignore[attr-defined]
        BinarySensorEntityDescription
    )

    btn_mod = _ensure_pkg("homeassistant.components.button")

    class ButtonEntity(_BaseEntity):
        pass

    @dataclass(frozen=True, kw_only=True)
    class ButtonEntityDescription:
        key: str
        translation_key: str | None = None

    btn_mod.ButtonEntity = ButtonEntity  # type: ignore[attr-defined]
    btn_mod.ButtonEntityDescription = ButtonEntityDescription  # type: ignore[attr-defined]

    sen_mod = _ensure_pkg("homeassistant.components.sensor")

    class SensorDeviceClass(StrEnum):
        POWER = "power"
        ENERGY = "energy"
        CURRENT = "current"
        VOLTAGE = "voltage"
        TEMPERATURE = "temperature"
        ENUM = "enum"
        TIMESTAMP = "timestamp"
        DURATION = "duration"

    class SensorStateClass(StrEnum):
        MEASUREMENT = "measurement"
        TOTAL = "total"
        TOTAL_INCREASING = "total_increasing"

    class SensorEntity(_BaseEntity):
        pass

    @dataclass(frozen=True, kw_only=True)
    class SensorEntityDescription:
        key: str
        translation_key: str | None = None
        device_class: Any = None
        state_class: Any = None
        native_unit_of_measurement: Any = None
        suggested_display_precision: int | None = None
        entity_category: Any = None
        entity_registry_enabled_default: bool = True
        options: list[str] | None = None

    sen_mod.SensorDeviceClass = SensorDeviceClass  # type: ignore[attr-defined]
    sen_mod.SensorStateClass = SensorStateClass  # type: ignore[attr-defined]
    sen_mod.SensorEntity = SensorEntity  # type: ignore[attr-defined]
    sen_mod.SensorEntityDescription = SensorEntityDescription  # type: ignore[attr-defined]

    sw_mod = _ensure_pkg("homeassistant.components.switch")

    class SwitchEntity(_BaseEntity):
        pass

    sw_mod.SwitchEntity = SwitchEntity  # type: ignore[attr-defined]

    # frontend / http / panel_custom / websocket_api / recorder
    fe_mod = _ensure_pkg("homeassistant.components.frontend")

    def _add_extra_js_url(hass: Any, url: str) -> None:
        return None

    def _async_remove_panel(hass: Any, url_path: str, warn_if_unknown: bool = False) -> None:
        return None

    fe_mod.add_extra_js_url = _add_extra_js_url  # type: ignore[attr-defined]
    fe_mod.async_remove_panel = _async_remove_panel  # type: ignore[attr-defined]

    http_mod = _ensure_pkg("homeassistant.components.http")

    @dataclass
    class StaticPathConfig:
        url_path: str
        path: str
        cache_headers: bool = False

    http_mod.StaticPathConfig = StaticPathConfig  # type: ignore[attr-defined]

    pc_mod = _ensure_pkg("homeassistant.components.panel_custom")

    async def async_register_panel(*args: Any, **kwargs: Any) -> None:
        return None

    pc_mod.async_register_panel = async_register_panel  # type: ignore[attr-defined]

    ws_mod = _ensure_pkg("homeassistant.components.websocket_api")
    ws_mod.ERR_UNAUTHORIZED = "unauthorized"  # type: ignore[attr-defined]

    def websocket_command(schema: dict[Any, Any]) -> Any:
        def _dec(func: Any) -> Any:
            func._ws_schema = schema
            return func

        return _dec

    def async_response(func: Any) -> Any:
        return func

    ws_mod.websocket_command = websocket_command  # type: ignore[attr-defined]
    ws_mod.async_response = async_response  # type: ignore[attr-defined]
    def _async_register_command(hass: Any, handler: Any) -> None:
        hass.data.setdefault("_ws_commands", []).append(handler)

    ws_mod.async_register_command = _async_register_command  # type: ignore[attr-defined]
    ws_mod.ActiveConnection = Any  # type: ignore[attr-defined]

    rec_mod = _ensure_pkg("homeassistant.components.recorder")
    rec_hist_mod = _ensure_pkg("homeassistant.components.recorder.history")

    def _get_significant_states(*args: Any, **kwargs: Any) -> dict[str, Any]:
        return {}

    def _get_instance(hass: Any) -> Any:
        return None

    rec_hist_mod.get_significant_states = _get_significant_states  # type: ignore[attr-defined]
    rec_mod.history = rec_hist_mod  # type: ignore[attr-defined]
    rec_mod.get_instance = _get_instance  # type: ignore[attr-defined]


ensure_test_dependencies()


@dataclass
class FakeState:
    entity_id: str
    state: str
    attributes: dict[str, Any] = field(default_factory=dict)
    last_changed: datetime = field(default_factory=lambda: datetime.now(UTC))


class FakeStates:
    def __init__(self, hass: FakeHass | None = None) -> None:
        self._hass = hass
        self._states: dict[str, FakeState] = {}

    def get(self, entity_id: str) -> FakeState | None:
        return self._states.get(entity_id)

    def async_set(
        self,
        entity_id: str,
        state: str,
        attributes: dict[str, Any] | None = None,
        *,
        last_changed: datetime | None = None,
    ) -> FakeState:
        st = FakeState(
            entity_id=entity_id,
            state=state,
            attributes=dict(attributes or {}),
            last_changed=last_changed or datetime.now(UTC),
        )
        self._states[entity_id] = st
        if self._hass is not None:
            for tracked_ids, action in list(self._hass._state_trackers):
                if entity_id in tracked_ids:
                    action({"entity_id": entity_id, "new_state": st})
        return st


class FakeConfigEntries:
    def __init__(self, hass: FakeHass) -> None:
        self._hass = hass
        self._entries: dict[str, FakeConfigEntry] = {}
        self.forwarded: list[tuple[str, list[Any]]] = []

    def add(self, entry: FakeConfigEntry) -> None:
        self._entries[entry.entry_id] = entry

    def async_get_entry(self, entry_id: str) -> FakeConfigEntry | None:
        return self._entries.get(entry_id)

    def async_get_known_entry(self, entry_id: str) -> FakeConfigEntry:
        entry = self._entries.get(entry_id)
        if entry is None:
            raise ValueError(f"Unknown config entry: {entry_id}")
        return entry

    def async_entries(self, domain: str | None = None) -> list[FakeConfigEntry]:
        if domain is None:
            return list(self._entries.values())
        return [e for e in self._entries.values() if e.domain == domain]

    def async_update_entry(
        self,
        entry: FakeConfigEntry,
        *,
        data: dict[str, Any] | None = None,
        options: dict[str, Any] | None = None,
        version: int | None = None,
    ) -> None:
        if data is not None:
            entry.data = dict(data)
        if options is not None:
            entry.options = dict(options)
        if version is not None:
            entry.version = version
        for listener in list(entry._update_listeners):
            task = listener(self._hass, entry)
            if asyncio.iscoroutine(task):
                asyncio.get_running_loop().create_task(task)

    async def async_forward_entry_setups(
        self, entry: FakeConfigEntry, platforms: list[Any]
    ) -> None:
        self.forwarded.append((entry.entry_id, list(platforms)))
        for plat in platforms:
            plat_name = plat.value if isinstance(plat, StrEnum) else str(plat)
            mod = importlib.import_module(f"custom_components.daze_home.{plat_name}")
            added = self._hass.added_entities.setdefault(plat_name, [])
            await mod.async_setup_entry(
                self._hass, entry, lambda ents, target=added: target.extend(ents)
            )

    async def async_unload_platforms(
        self, entry: FakeConfigEntry, platforms: list[Any]
    ) -> bool:
        for cb in list(entry._unload_callbacks):
            cb()
        entry._unload_callbacks.clear()
        return True


class FakeConfigEntry:
    def __init__(
        self,
        *,
        entry_id: str = "entry_1",
        domain: str = "daze_home",
        title: str = "Daze Test",
        data: dict[str, Any] | None = None,
        options: dict[str, Any] | None = None,
        unique_id: str = "id_user_1",
        version: int = 2,
    ) -> None:
        self.entry_id = entry_id
        self.domain = domain
        self.title = title
        self.data = dict(data or {})
        self.options = dict(options or {})
        self.unique_id = unique_id
        self.version = version
        self.state: Any = None
        self.pref_disable_polling: bool = False
        self.pref_disable_new_entities: bool = False
        self.runtime_data: Any = None
        self._update_listeners: list[Any] = []
        self._unload_callbacks: list[Any] = []

    def add_update_listener(self, listener: Any) -> Any:
        self._update_listeners.append(listener)

        def _unsub() -> None:
            if listener in self._update_listeners:
                self._update_listeners.remove(listener)

        return _unsub

    def async_on_unload(self, cb: Any) -> None:
        self._unload_callbacks.append(cb)


class FakeServices:
    def __init__(self) -> None:
        self.calls: list[dict[str, Any]] = []

    async def async_call(
        self,
        domain: str,
        service: str,
        service_data: dict[str, Any] | None = None,
        *,
        blocking: bool = False,
        context: Any = None,
    ) -> None:
        self.calls.append(
            {
                "domain": domain,
                "service": service,
                "service_data": dict(service_data or {}),
                "blocking": blocking,
                "context": context,
            }
        )


class FakeHttp:
    def __init__(self) -> None:
        self.static_paths: list[Any] = []

    async def async_register_static_paths(self, paths: list[Any]) -> None:
        self.static_paths.extend(paths)


class FakeBus:
    def __init__(self) -> None:
        self._listeners: dict[str, list[Any]] = defaultdict(list)

    def async_listen(self, event_type: str, listener: Any) -> Any:
        self._listeners[event_type].append(listener)

        def _unsub() -> None:
            if listener in self._listeners[event_type]:
                self._listeners[event_type].remove(listener)

        return _unsub

    def async_listen_once(self, event_type: str, listener: Any) -> Any:
        return self.async_listen(event_type, listener)

    def async_fire(self, event_type: str, event_data: Any = None) -> None:
        for listener in list(self._listeners.get(event_type, ())):
            listener(event_data)


@dataclass
class FakeDeviceEntry:
    id: str
    identifiers: set[tuple[str, str]]
    name: str | None = None
    name_by_user: str | None = None
    model: str | None = None
    sw_version: str | None = None
    hw_version: str | None = None
    serial_number: str | None = None
    via_device_id: str | None = None
    config_entries: set[str] = field(default_factory=set)


class FakeDeviceRegistry:
    def __init__(self) -> None:
        self.devices: dict[str, FakeDeviceEntry] = {}
        self._by_ident: dict[tuple[str, str], str] = {}
        self._seq = 0
        self.creation_order: list[tuple[str, tuple[str, str], str | None]] = []

    def async_get(self, device_id: str) -> FakeDeviceEntry | None:
        return self.devices.get(device_id)

    def async_get_device(
        self, identifiers: set[tuple[str, str]] | None = None
    ) -> FakeDeviceEntry | None:
        for ident in identifiers or ():
            if ident in self._by_ident:
                return self.devices[self._by_ident[ident]]
        return None

    def async_get_or_create(
        self,
        *,
        config_entry_id: str,
        identifiers: set[tuple[str, str]],
        name: str | None = None,
        manufacturer: str | None = None,
        model: str | None = None,
        sw_version: str | None = None,
        hw_version: str | None = None,
        serial_number: str | None = None,
        via_device_id: str | None = None,
        via_device: tuple[str, str] | None = None,
    ) -> FakeDeviceEntry:
        if via_device is not None:
            raise AssertionError("Legacy via_device tuple must not be used; use via_device_id")
        if via_device_id is not None and via_device_id not in self.devices:
            raise AssertionError(
                f"Parent device {via_device_id} must be created before child {identifiers}"
            )
        existing = self.async_get_device(identifiers=identifiers)
        if existing is not None:
            existing.config_entries.add(config_entry_id)
            if via_device_id is not None:
                existing.via_device_id = via_device_id
            return existing
        self._seq += 1
        dev_id = f"dev_{self._seq}"
        first_ident = next(iter(identifiers))
        entry = FakeDeviceEntry(
            id=dev_id,
            identifiers=set(identifiers),
            name=name,
            model=model,
            sw_version=sw_version,
            hw_version=hw_version,
            serial_number=serial_number,
            via_device_id=via_device_id,
            config_entries={config_entry_id},
        )
        self.devices[dev_id] = entry
        for ident in identifiers:
            self._by_ident[ident] = dev_id
        self.creation_order.append((dev_id, first_ident, via_device_id))
        return entry


@dataclass
class FakeRegistryEntry:
    entity_id: str
    unique_id: str
    platform: str
    device_id: str | None = None
    config_entry_id: str | None = None


class FakeEntityRegistry:
    def __init__(self) -> None:
        self.entities: dict[str, FakeRegistryEntry] = {}

    def register(self, entry: FakeRegistryEntry) -> None:
        self.entities[entry.entity_id] = entry


class FakeStore:
    def __init__(self, hass: Any, version: int, key: str) -> None:
        self.hass = hass
        self.version = version
        self.key = key
        self.delay_save_calls = 0

    def _backing(self) -> dict[str, Any]:
        if not hasattr(self.hass, "_storage_backing") or self.hass._storage_backing is None:
            self.hass._storage_backing = {}
        return self.hass._storage_backing

    async def async_load(self) -> Any:
        return copy.deepcopy(self._backing().get(self.key))

    async def async_save(self, data: Any) -> None:
        self._backing()[self.key] = copy.deepcopy(data)

    def async_delay_save(self, data_func: Any, delay: float = 0) -> None:
        self.delay_save_calls += 1
        self._backing()[self.key] = copy.deepcopy(data_func())


def _fake_dr_async_get(hass: Any) -> FakeDeviceRegistry:
    if not hasattr(hass, "_device_registry"):
        hass._device_registry = FakeDeviceRegistry()
    return hass._device_registry


def _fake_dr_entries_for_config_entry(
    registry: FakeDeviceRegistry, config_entry_id: str
) -> list[FakeDeviceEntry]:
    return [
        dev
        for dev in registry.devices.values()
        if config_entry_id in dev.config_entries
    ]


def _fake_er_async_get(hass: Any) -> FakeEntityRegistry:
    if not hasattr(hass, "_entity_registry"):
        hass._entity_registry = FakeEntityRegistry()
    return hass._entity_registry


def _fake_track_time_change(hass: Any, action: Any, **kwargs: Any) -> Any:
    rec = (kwargs, action)
    lst = getattr(hass, "_time_trackers", None)
    if isinstance(lst, list):
        lst.append(rec)

    def _unsub() -> None:
        if isinstance(lst, list) and rec in lst:
            lst.remove(rec)

    return _unsub


def _fake_track_state_change_event(hass: Any, entity_ids: Any, action: Any) -> Any:
    ids = {entity_ids} if isinstance(entity_ids, str) else set(entity_ids)
    rec = (ids, action)
    lst = getattr(hass, "_state_trackers", None)
    if isinstance(lst, list):
        lst.append(rec)

    def _unsub() -> None:
        if isinstance(lst, list) and rec in lst:
            lst.remove(rec)

    return _unsub


def _fake_is_real_ha() -> bool:
    ha_mod = sys.modules.get("homeassistant")
    return ha_mod is not None and bool(getattr(ha_mod, "__file__", None))


@contextmanager
def patch_fake_hass_env() -> Any:
    """Aligne les helpers HA et le fuseau UTC pour les tests unitaires basés sur FakeHass."""
    with ExitStack() as stack:
        if _fake_is_real_ha():
            from homeassistant.helpers import device_registry as dr
            from homeassistant.helpers import entity_registry as er
            from homeassistant.util import dt as dt_util

            stack.enter_context(patch.object(dt_util, "DEFAULT_TIME_ZONE", UTC))
            stack.enter_context(patch.object(dr, "async_get", _fake_dr_async_get))
            stack.enter_context(
                patch.object(
                    dr,
                    "async_entries_for_config_entry",
                    _fake_dr_entries_for_config_entry,
                )
            )
            stack.enter_context(patch.object(er, "async_get", _fake_er_async_get))
            stack.enter_context(patch.object(er, "RegistryEntry", FakeRegistryEntry))
            stack.enter_context(patch("custom_components.daze_home.tariff.Store", FakeStore))
            stack.enter_context(patch("custom_components.daze_home.panel.Store", FakeStore))
            stack.enter_context(
                patch(
                    "custom_components.daze_home.async_get_clientsession",
                    lambda h: h._clientsession,
                )
            )
            stack.enter_context(
                patch(
                    "custom_components.daze_home.sensor.async_track_time_change",
                    _fake_track_time_change,
                )
            )
            stack.enter_context(
                patch(
                    "custom_components.daze_home.sensor.async_track_state_change_event",
                    _fake_track_state_change_event,
                )
            )
            stack.enter_context(
                patch(
                    "custom_components.daze_home.panel.async_register_panel",
                    new_callable=AsyncMock,
                )
            )
            stack.enter_context(
                patch("custom_components.daze_home.panel.frontend.add_extra_js_url")
            )
            stack.enter_context(
                patch("custom_components.daze_home.panel.frontend.async_remove_panel")
            )
            stack.enter_context(
                patch("custom_components.daze_home.panel.websocket_api.async_register_command")
            )
        yield


class FakeHass:
    def __init__(
        self,
        session: Any = None,
        storage_backing: dict[str, Any] | None = None,
    ) -> None:
        self._clientsession = session
        self._storage_backing = storage_backing if storage_backing is not None else {}
        self._enable_test_store = True
        self.data: dict[str, Any] = {}
        self._time_trackers: list[tuple[dict[str, Any], Any]] = []
        self._state_trackers: list[tuple[set[str], Any]] = []
        self.bus = FakeBus()
        self.states = FakeStates(self)
        self.services = FakeServices()
        self.http = FakeHttp()
        self.is_running = True
        self.is_stopping = False
        self.config = types.SimpleNamespace(
            components=set(),
            config_dir=str(ROOT_DIR),
            path=lambda *parts: str(ROOT_DIR.joinpath(*parts)),
        )
        self.config_entries = FakeConfigEntries(self)
        self.added_entities: dict[str, list[Any]] = {}

    @property
    def loop(self) -> asyncio.AbstractEventLoop:
        try:
            return asyncio.get_running_loop()
        except RuntimeError:
            return asyncio.get_event_loop_policy().get_event_loop()

    def verify_event_loop_thread(self, _what: str) -> None:
        return None

    def async_create_task(
        self, target: Any, name: str | None = None, eager_start: bool = False
    ) -> asyncio.Task[Any]:
        return self.loop.create_task(target, name=name)


class FakePermissions:
    def __init__(self, allowed_entities: set[str] | None = None, allow_all: bool = False) -> None:
        self.allowed_entities = allowed_entities or set()
        self.allow_all = allow_all

    def check_entity(self, entity_id: str, policy: str) -> bool:
        return self.allow_all or entity_id in self.allowed_entities


class FakeUser:
    def __init__(
        self,
        user_id: str = "user_1",
        is_admin: bool = False,
        allowed_entities: set[str] | None = None,
    ) -> None:
        self.id = user_id
        self.is_admin = is_admin
        self.permissions = FakePermissions(allowed_entities=allowed_entities, allow_all=is_admin)


class FakeConnection:
    def __init__(self, user: FakeUser | None) -> None:
        self.user = user
        self.results: list[tuple[int, Any]] = []
        self.errors: list[tuple[int, str, str]] = []
        self.events: list[tuple[int, Any]] = []
        self.subscriptions: dict[int, Any] = {}

    def context(self, msg: dict[str, Any]) -> dict[str, Any]:
        return {"user_id": self.user.id if self.user else None, "msg_id": msg.get("id")}

    def send_result(self, msg_id: int, payload: Any = None) -> None:
        self.results.append((msg_id, payload))

    def send_error(self, msg_id: int, code: str, message: str) -> None:
        self.errors.append((msg_id, code, message))

    def send_event(self, msg_id: int, payload: Any) -> None:
        self.events.append((msg_id, payload))


class _FakeResponse:
    def __init__(self, status: int, body: Any) -> None:
        self.status = status
        if isinstance(body, (dict, list)):
            self._text = json.dumps(body)
        elif body is None:
            self._text = ""
        else:
            self._text = str(body)

    async def text(self) -> str:
        return self._text

    async def json(self, content_type: Any = None) -> Any:
        return json.loads(self._text)

    async def __aenter__(self) -> _FakeResponse:
        return self

    async def __aexit__(self, *args: Any) -> None:
        return None


class FakeDazeBackend:
    """Backend REST + Cognito Daze simulé avec injection de pannes et multi-bornes."""

    def __init__(self, email: str = "driver@daze.test", password: str = "secret123") -> None:
        self.email = email
        self.password = password
        self.identity_id = "eu-central-1:sim-user-01"
        self.access_token = "access-tok-1"
        self.id_token = "id-tok-1"
        self.refresh_token = "refresh-tok-1"
        self.token_counter = 1
        self.requests: list[dict[str, Any]] = []
        self.faults: dict[tuple[str, str], list[Any]] = defaultdict(list)

        self.networks: list[dict[str, Any]] = [
            {
                "uid": "net-home-01",
                "name": "Maison Principale",
                "priceEnergy": 0.2516,
                "energyCost": 18.4,
                "isPhotovoltaic": True,
                "currency": {"code": "EUR", "symbol": "€"},
            }
        ]
        self.evses_by_network: dict[str, list[dict[str, Any]]] = {
            "net-home-01": [
                {
                    "serialNumber": "DBH0001",
                    "evseName": "Dazebox Garage",
                    "deviceProfile": "Dazebox Home T",
                    "softwareVersion": "2.7.1",
                    "firmwareVersion": "2.0.1",
                    "wifiEnabled": True,
                    "wifiSSID": "Maison-WiFi",
                    "evseIsThreePhase": False,
                    "active": True,
                    "lastSupplyGridInstantCurrentL1": 14200,
                    "ecoModeEnabled": True,
                    "isDynamicLoadManagementOn": True,
                    "sockets": [
                        {
                            "id": "sock-01",
                            "serialNumber": "DBH0001-S1",
                            "lastPower": 0,
                            "lastEnergy": 1200,
                            "lastChargingCurrentInstantL1": 0,
                            "lastACVoltageL1": 231,
                            "lastBoardL1Temperature": 24,
                            "lastCaseTemperature": 22,
                            "lastMaxChargingCurrent": 32000,
                            "lastStatus": 1,
                        }
                    ],
                }
            ]
        }
        self.remote_info_by_socket: dict[str, dict[str, Any]] = {
            "DBH0001-S1": {
                "evseState": 1,
                "evseSystemError": 0,
                "isPaused": False,
                "isScheduledPaused": False,
                "isSmartTariffPaused": False,
                "active": True,
                "chargeSession": {
                    "sessionId": "sess-100",
                    "startTime": "2026-12-26T01:00:00Z",
                    "chargeTime": "00:30:00",
                    "deliveredEnergyAsWattHour": 1200,
                    "user": {"userName": "Conducteur", "userSurname": "Test"},
                },
            }
        }
        self.command_auth_by_evse: dict[str, dict[str, Any]] = {
            "DBH0001": {
                "socketAvailableChargeCommand": [
                    {"socketSerialNumber": "DBH0001-S1", "availableChargeCommand": 3}
                ]
            }
        }
        self.commands_executed: list[tuple[str, str]] = []

    def add_second_charger(self) -> None:
        self.evses_by_network["net-home-01"].append(
            {
                "serialNumber": "DBH0002",
                "evseName": "Dazebox Jardin",
                "deviceProfile": "Dazebox Home S",
                "softwareVersion": "2.7.2",
                "firmwareVersion": "2.0.2",
                "wifiEnabled": True,
                "wifiSSID": "Jardin-WiFi",
                "evseIsThreePhase": False,
                "active": True,
                "lastSupplyGridInstantCurrentL1": 8000,
                "sockets": [
                    {
                        "id": "sock-02",
                        "serialNumber": "DBH0002-S1",
                        "lastPower": 7200,
                        "lastEnergy": 4500,
                        "lastChargingCurrentInstantL1": 31000,
                        "lastACVoltageL1": 230,
                        "lastStatus": 3,
                    }
                ],
            }
        )
        self.remote_info_by_socket["DBH0002-S1"] = {
            "evseState": 3,
            "evseSystemError": 0,
            "isPaused": False,
            "active": True,
            "chargeSession": {"sessionId": "sess-200", "deliveredEnergyAsWattHour": 4500},
        }
        self.command_auth_by_evse["DBH0002"] = {
            "socketAvailableChargeCommand": [
                {"socketSerialNumber": "DBH0002-S1", "availableChargeCommand": 2}
            ]
        }

    def queue_fault(self, method: str, path: str, outcome: Any) -> None:
        self.faults[(method.upper(), path)].append(outcome)

    def handle_request(
        self,
        method: str,
        url: str,
        *,
        headers: dict[str, str] | None = None,
        json_body: Any = None,
    ) -> _FakeResponse:
        m = method.upper()
        headers = headers or {}
        if "cognito-idp" in url:
            self.requests.append({"method": m, "path": "cognito", "body": json_body})
            flow = (json_body or {}).get("AuthFlow")
            params = (json_body or {}).get("AuthParameters", {})
            if flow == "USER_PASSWORD_AUTH":
                if params.get("USERNAME") != self.email or params.get("PASSWORD") != self.password:
                    return _FakeResponse(
                        400,
                        {"__type": "NotAuthorizedException", "message": "Invalid credentials"},
                    )
            elif (
                flow == "REFRESH_TOKEN_AUTH"
                and params.get("REFRESH_TOKEN") != self.refresh_token
            ):
                return _FakeResponse(
                    400,
                    {"__type": "NotAuthorizedException", "message": "Invalid refresh token"},
                )
            self.token_counter += 1
            self.access_token = f"access-tok-{self.token_counter}"
            self.id_token = f"id-tok-{self.token_counter}"
            return _FakeResponse(
                200,
                {
                    "AuthenticationResult": {
                        "AccessToken": self.access_token,
                        "IdToken": self.id_token,
                        "RefreshToken": self.refresh_token,
                        "ExpiresIn": 3600,
                    }
                },
            )

        path = url.replace("https://webapi.dazeservice.com", "")
        self.requests.append({"method": m, "path": path, "headers": dict(headers)})

        queued = self.faults.get((m, path))
        if queued:
            outcome = queued.pop(0)
            if isinstance(outcome, BaseException):
                raise outcome
            status, body = outcome
            return _FakeResponse(status, body)

        auth_header = headers.get("Authorization", "")
        if auth_header != f"Bearer {self.access_token}":
            return _FakeResponse(401, {"message": "Unauthorized"})

        decoded_path = unquote(path)
        if m == "GET" and decoded_path == f"/v3/users/{self.email}/":
            return _FakeResponse(
                200, {"data": {"identityId": self.identity_id, "email": self.email}}
            )
        if m == "GET" and decoded_path == f"/v3/users/{self.email}/networks":
            return _FakeResponse(200, {"data": self.networks})
        if (
            m == "GET"
            and decoded_path.startswith("/v3/networks/")
            and decoded_path.endswith("/evses")
        ):
            net_uid = decoded_path.split("/")[3]
            return _FakeResponse(200, {"data": self.evses_by_network.get(net_uid, [])})
        if (
            m == "GET"
            and decoded_path.startswith("/v3/sockets/")
            and decoded_path.endswith("/remoteInfo")
        ):
            sock_serial = decoded_path.split("/")[3]
            info = self.remote_info_by_socket.get(sock_serial)
            if info is None:
                return _FakeResponse(404, {"message": "Not found"})
            return _FakeResponse(200, {"data": info})
        if (
            m == "GET"
            and decoded_path.startswith("/v3/evses/")
            and decoded_path.endswith("/commandAuthorizations")
        ):
            evse_serial = decoded_path.split("/")[3]
            return _FakeResponse(200, {"data": self.command_auth_by_evse.get(evse_serial, {})})
        if m == "POST" and "/commands/" in decoded_path:
            parts = decoded_path.split("/")
            sock_serial = parts[3]
            cmd = parts[5]
            self.commands_executed.append((sock_serial, cmd))
            if cmd in ("startcharge", "playcharge"):
                self.command_auth_by_evse["DBH0001"]["socketAvailableChargeCommand"][0][
                    "availableChargeCommand"
                ] = 2
            elif cmd == "stopcharge":
                self.command_auth_by_evse["DBH0001"]["socketAvailableChargeCommand"][0][
                    "availableChargeCommand"
                ] = 3
            return _FakeResponse(200, "")

        return _FakeResponse(404, {"message": "Route not found"})


class FakeClientSession:
    """Session aiohttp simulée déléguant au FakeDazeBackend."""

    def __init__(self, backend: FakeDazeBackend) -> None:
        self.backend = backend

    def request(self, method: str, url: str, **kwargs: Any) -> _FakeResponse:
        return self.backend.handle_request(
            method,
            url,
            headers=kwargs.get("headers"),
            json_body=kwargs.get("json"),
        )

    def post(self, url: str, **kwargs: Any) -> _FakeResponse:
        return self.request("POST", url, **kwargs)
