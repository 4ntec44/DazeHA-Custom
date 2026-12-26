import type { FixedFile } from './fixedCoreFiles';

export const DASHBOARD_BACKEND_FILES: FixedFile[] = [
  {
    id: 'panel.py',
    path: 'custom_components/daze_home/panel.py',
    language: 'python',
    status: 'added',
    summary: 'Enregistrement du panneau latéral DAZE et de l’API WebSocket (daze_home/dashboard_subscribe et daze_home/dashboard_action) directement dans l’intégration principale.',
    content: `"""Enregistrement du panneau latéral DAZE Dashboard et API WebSocket."""

from __future__ import annotations

from pathlib import Path
from typing import Any

import voluptuous as vol
from homeassistant.components import frontend, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.components.panel_custom import async_register_panel
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.event import async_track_state_change_event

from .const import (
    DEFAULT_DASHBOARD_LANGUAGE,
    DEFAULT_DASHBOARD_THEME,
    DEFAULT_SHOW_CHART,
    DEFAULT_SHOW_DIAGNOSTICS,
    DEFAULT_SHOW_SESSION_STATS,
    DOMAIN,
    FRONTEND_FILE,
    OPTION_DASHBOARD_LANGUAGE,
    OPTION_DASHBOARD_THEME,
    OPTION_SHOW_CHART,
    OPTION_SHOW_DIAGNOSTICS,
    OPTION_SHOW_SESSION_STATS,
    PANEL_COMPONENT,
    PANEL_ICON,
    PANEL_TITLE,
    PANEL_URL,
    STATIC_URL,
    VERSION,
)
from .entity_map import DazeEntityMap, discover_daze_entities

_DATA_WS = f"{DOMAIN}_dashboard_ws_registered"
_DATA_STATIC = f"{DOMAIN}_dashboard_static_registered"
_DATA_PANEL = f"{DOMAIN}_dashboard_panel_registered"

ACTION_TO_ENTITY_KEY = {
    "start": "start_charge",
    "resume": "resume_charge",
    "stop": "stop_charge",
}


def _dashboard_options(hass: HomeAssistant) -> dict[str, Any]:
    entries = hass.config_entries.async_entries(DOMAIN)
    options = entries[0].options if entries else {}
    return {
        "show_chart": options.get(OPTION_SHOW_CHART, DEFAULT_SHOW_CHART),
        "show_diagnostics": options.get(OPTION_SHOW_DIAGNOSTICS, DEFAULT_SHOW_DIAGNOSTICS),
        "show_session_stats": options.get(
            OPTION_SHOW_SESSION_STATS, DEFAULT_SHOW_SESSION_STATS
        ),
        "theme": options.get(OPTION_DASHBOARD_THEME, DEFAULT_DASHBOARD_THEME),
        "language": options.get(OPTION_DASHBOARD_LANGUAGE, DEFAULT_DASHBOARD_LANGUAGE),
    }


def _state_payload(hass: HomeAssistant, entity_map: DazeEntityMap) -> dict[str, Any]:
    values: dict[str, Any] = {}
    for logical_key, entity_id in entity_map.entities.items():
        state = hass.states.get(entity_id)
        if state is None:
            values[logical_key] = None
            continue

        values[logical_key] = {
            "state": state.state,
            "unit": state.attributes.get("unit_of_measurement"),
            "available": state.state not in ("unknown", "unavailable"),
        }
        if logical_key == "tariff":
            values[logical_key]["currency_symbol"] = state.attributes.get("currency_symbol")
            values[logical_key]["currency_code"] = state.attributes.get("currency_code")

    return {
        "available": bool(entity_map.entities),
        "integration": "daze_home",
        "values": values,
        "options": _dashboard_options(hass),
    }


@websocket_api.websocket_command({vol.Required("type"): "daze_home/dashboard_subscribe"})
@websocket_api.async_response
async def websocket_subscribe(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Abonne le panneau Web aux mises à jour temps réel des entités Daze."""
    entity_map = discover_daze_entities(hass)

    @callback
    def send_update(*_: Any) -> None:
        connection.send_event(msg["id"], _state_payload(hass, entity_map))

    connection.send_result(msg["id"])

    if entity_map.entity_ids:
        connection.subscriptions[msg["id"]] = async_track_state_change_event(
            hass,
            entity_map.entity_ids,
            send_update,
        )

    send_update()


@websocket_api.websocket_command(
    {
        vol.Required("type"): "daze_home/dashboard_action",
        vol.Required("action"): vol.In(ACTION_TO_ENTITY_KEY),
    }
)
@websocket_api.async_response
async def websocket_action(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Exécute start/resume/stop via les boutons natifs de l'intégration."""
    entity_map = discover_daze_entities(hass)
    entity_id = entity_map.entities.get(ACTION_TO_ENTITY_KEY[msg["action"]])

    if entity_id is None:
        connection.send_error(
            msg["id"],
            "entity_not_found",
            "La commande de charge demandée est introuvable.",
        )
        return

    await hass.services.async_call(
        "button",
        "press",
        {"entity_id": entity_id},
        blocking=True,
    )
    connection.send_result(msg["id"], {"success": True})


async def async_register_dashboard(hass: HomeAssistant) -> None:
    """Enregistre WebSocket, ressources statiques et panneau latéral."""
    if not hass.data.get(_DATA_WS):
        websocket_api.async_register_command(hass, websocket_subscribe)
        websocket_api.async_register_command(hass, websocket_action)
        hass.data[_DATA_WS] = True

    if not hass.data.get(_DATA_STATIC):
        frontend_dir = Path(__file__).parent / "frontend"
        await hass.http.async_register_static_paths(
            [StaticPathConfig(STATIC_URL, str(frontend_dir), False)]
        )
        hass.data[_DATA_STATIC] = True

    if not hass.data.get(_DATA_PANEL):
        await async_register_panel(
            hass,
            frontend_url_path=PANEL_URL,
            webcomponent_name=PANEL_COMPONENT,
            sidebar_title=PANEL_TITLE,
            sidebar_icon=PANEL_ICON,
            module_url=f"{STATIC_URL}/{FRONTEND_FILE}?v={VERSION}",
            require_admin=False,
            config={"version": VERSION},
        )
        hass.data[_DATA_PANEL] = True


@callback
def async_unregister_dashboard(hass: HomeAssistant) -> None:
    """Retire proprement le panneau latéral si plus aucune entrée Daze n'est active."""
    if hass.data.get(_DATA_PANEL):
        frontend.async_remove_panel(hass, PANEL_URL, warn_if_unknown=False)
        hass.data[_DATA_PANEL] = False
`,
  },
  {
    id: 'entity_map.py',
    path: 'custom_components/daze_home/entity_map.py',
    language: 'python',
    status: 'added',
    summary: 'Découverte automatique des entités de l’intégration Daze (capteurs, boutons, interrupteur et nouveaux binary_sensor).',
    content: `"""Découverte dynamique des entités Daze pour le panneau latéral."""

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
`,
  },
];
