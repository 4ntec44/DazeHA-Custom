"""Découverte dynamique multi-bornes des entités Daze Home."""

from __future__ import annotations

from dataclasses import dataclass

from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er

from .const import DOMAIN

SOCKET_KEYS = (
    "power",
    "session_energy",
    "session_energy_remote",
    "charging_current_l1",
    "charging_current_l2",
    "charging_current_l3",
    "voltage_l1",
    "voltage_l2",
    "voltage_l3",
    "board_temperature",
    "case_temperature",
    "max_charging_current",
    "status",
    "evse_state",
    "system_error",
    "fan_status",
    "available_charge_command",
    "session_id",
    "session_start",
    "session_duration",
    "session_user",
    "start_charge",
    "resume_charge",
    "stop_charge",
    "charging",
    "paused",
    "scheduled_paused",
    "smart_tariff_paused",
    "problem",
)

EVSE_KEYS = (
    "wifi_ssid",
    "software_version",
    "firmware_version",
    "grid_current_l1",
    "grid_current_l2",
    "grid_current_l3",
    "online",
    "eco_mode",
    "dynamic_load_management",
)

NETWORK_KEYS = ("tariff", "photovoltaic")
ALL_KEYS = SOCKET_KEYS + EVSE_KEYS + NETWORK_KEYS
GLOBAL_KEYS = EVSE_KEYS + NETWORK_KEYS


@dataclass(slots=True)
class DazeChargerMap:
    """Représentation d'une borne/prise Daze Home et de ses entités HA."""

    charger_id: str
    name: str
    model: str
    sw_version: str | None
    entities: dict[str, str]

    @property
    def entity_ids(self) -> list[str]:
        return list(dict.fromkeys(self.entities.values()))


# Alias de compatibilité interne
DazeEntityMap = DazeChargerMap


def _key_from_unique_id(unique_id: str) -> str | None:
    for key in sorted(ALL_KEYS, key=len, reverse=True):
        if unique_id == key or unique_id.endswith(f"_{key}"):
            return key
    return None


def _socket_base(unique_id: str, key: str) -> str:
    suffix = f"_{key}"
    return unique_id[: -len(suffix)] if unique_id.endswith(suffix) else unique_id


def _has_socket_identity(mapping: dict[str, str]) -> bool:
    return any(
        k in mapping for k in ("power", "evse_state", "status", "start_charge", "stop_charge")
    )


def discover_daze_chargers(hass: HomeAssistant) -> list[DazeChargerMap]:
    """Découvre toutes les bornes/prises Daze Home configurées dans Home Assistant."""
    entity_reg = er.async_get(hass)
    device_reg = dr.async_get(hass)
    daze_entries = [
        entry for entry in entity_reg.entities.values() if entry.platform == DOMAIN
    ]
    if not daze_entries:
        return []

    by_device: dict[str, dict[str, str]] = {}
    device_meta: dict[str, tuple[str, str, str | None, str | None]] = {}
    global_by_entry: dict[str | None, dict[str, str]] = {}
    global_fallback: dict[str, list[str]] = {key: [] for key in GLOBAL_KEYS}

    for entry in daze_entries:
        key = _key_from_unique_id(entry.unique_id)
        if key is None:
            continue

        group_key = entry.device_id or _socket_base(entry.unique_id, key)
        by_device.setdefault(group_key, {})[key] = entry.entity_id

        if group_key not in device_meta:
            device = device_reg.async_get(entry.device_id) if entry.device_id else None
            friendly = (
                (device.name_by_user or device.name)
                if device and (device.name_by_user or device.name)
                else f"Dazebox {len(device_meta) + 1}"
            )
            model = (device.model if device and device.model else "Dazebox Home")
            sw_version = device.sw_version if device else None
            device_meta[group_key] = (friendly, model, sw_version, entry.config_entry_id)

        if key in GLOBAL_KEYS:
            global_by_entry.setdefault(entry.config_entry_id, {})[key] = entry.entity_id
            global_fallback[key].append(entry.entity_id)

    chargers: list[DazeChargerMap] = []
    for group_key, mapping in by_device.items():
        if not _has_socket_identity(mapping):
            continue
        name, model, sw_version, config_entry_id = device_meta[group_key]
        merged = dict(mapping)
        entry_globals = global_by_entry.get(config_entry_id, {})
        for gkey in GLOBAL_KEYS:
            if gkey in merged:
                continue
            if gkey in entry_globals:
                merged[gkey] = entry_globals[gkey]
            elif len(global_fallback[gkey]) == 1:
                merged[gkey] = global_fallback[gkey][0]

        chargers.append(
            DazeChargerMap(
                charger_id=group_key,
                name=name,
                model=model,
                sw_version=sw_version,
                entities=merged,
            )
        )

    # Fallback si aucune borne n'avait d'entité de prise explicite
    if not chargers:
        best_key, best_mapping = max(by_device.items(), key=lambda item: len(item[1]))
        name, model, sw_version, _ = device_meta[best_key]
        chargers.append(
            DazeChargerMap(
                charger_id=best_key,
                name=name,
                model=model,
                sw_version=sw_version,
                entities=dict(best_mapping),
            )
        )

    chargers.sort(key=lambda item: item.name.lower())
    return chargers


def discover_daze_entities(hass: HomeAssistant) -> DazeChargerMap:
    """Retourne la borne principale (compatibilité)."""
    chargers = discover_daze_chargers(hass)
    if not chargers:
        return DazeChargerMap(
            charger_id="default",
            name="Dazebox Home",
            model="Dazebox Home",
            sw_version=None,
            entities={},
        )
    return chargers[0]
