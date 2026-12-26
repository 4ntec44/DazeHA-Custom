"""Enregistrement du panneau latéral DAZE Dashboard et API WebSocket."""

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
