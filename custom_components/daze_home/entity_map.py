"""Découverte dynamique des entités Daze pour le panneau latéral."""

from __future__ import annotations

from dataclasses import dataclass

from homeassistant.core import HomeAssistant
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
class DazeEntityMap:
    """Correspondance clés logiques -> entity_id Home Assistant."""

    entities: dict[str, str]

    @property
    def entity_ids(self) -> list[str]:
        return list(dict.fromkeys(self.entities.values()))


def _key_from_unique_id(unique_id: str) -> str | None:
    for key in sorted(ALL_KEYS, key=len, reverse=True):
        if unique_id == key or unique_id.endswith(f"_{key}"):
            return key
    return None


def _socket_base(unique_id: str, key: str) -> str:
    suffix = f"_{key}"
    return unique_id[: -len(suffix)] if unique_id.endswith(suffix) else unique_id


def _group_score(item: tuple[str, dict[str, str]]) -> tuple[int, int]:
    _, mapping = item
    preferred = int("evse_state" in mapping) + int("power" in mapping)
    return preferred, len(mapping)


def discover_daze_entities(hass: HomeAssistant) -> DazeEntityMap:
    """Associe les entités de l'intégration Daze sans dépendre des noms personnalisés."""
    registry = er.async_get(hass)
    daze_entries = [
        entry for entry in registry.entities.values() if entry.platform == DOMAIN
    ]

    grouped: dict[str, dict[str, str]] = {}
    global_matches: dict[str, list[str]] = {key: [] for key in GLOBAL_KEYS}

    for entry in daze_entries:
        key = _key_from_unique_id(entry.unique_id)
        if key is None:
            continue
        base = _socket_base(entry.unique_id, key)
        grouped.setdefault(base, {})[key] = entry.entity_id
        if key in global_matches:
            global_matches[key].append(entry.entity_id)

    if not grouped:
        return DazeEntityMap({})

    primary = max(grouped.items(), key=_group_score)[1]
    result = dict(primary)
    for key, matches in global_matches.items():
        if len(matches) == 1:
            result[key] = matches[0]

    return DazeEntityMap(result)
