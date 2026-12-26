"""Constantes pour l'intégration Daze et son panneau latéral intégré."""

from __future__ import annotations

from datetime import timedelta

import aiohttp

DOMAIN = "daze_home"
VERSION = "1.2.0"

COGNITO_REGION = "eu-central-1"
COGNITO_USER_POOL_ID = "eu-central-1_vXrLKLO3t"
COGNITO_CLIENT_ID = "4m0rp7oqarbrc3hn67ivvonba8"

WEBAPI_BASE_URL = "https://webapi.dazeservice.com"
REQUEST_TIMEOUT = aiohttp.ClientTimeout(total=15, connect=10)
REQUEST_TIMEOUT_RETRIES = 1

CONF_TOKEN = "token"
CONF_SCAN_INTERVAL = "scan_interval"

DEFAULT_SCAN_INTERVAL = timedelta(seconds=60)
MIN_SCAN_INTERVAL = timedelta(seconds=30)
MAX_SCAN_INTERVAL = timedelta(seconds=300)
MAX_CONCURRENT_SOCKET_REQUESTS = 5
TOKEN_REFRESH_LEEWAY_SECONDS = 300

# --- Panneau latéral Daze Home intégré ---
PANEL_URL = "daze-home"
PANEL_TITLE = "Daze Home"
PANEL_ICON = "mdi:ev-station"
PANEL_COMPONENT = "daze-home-panel"
STATIC_URL = "/daze_home_static"
FRONTEND_FILE = "daze-home-panel.js"
CARD_FILE = "daze-home-card.js"

OPTION_SHOW_DASHBOARD = "show_dashboard"
OPTION_SHOW_CHART = "show_chart"
OPTION_SHOW_DIAGNOSTICS = "show_diagnostics"
OPTION_SHOW_SESSION_STATS = "show_session_stats"
OPTION_DASHBOARD_THEME = "dashboard_theme"
OPTION_DASHBOARD_LANGUAGE = "dashboard_language"

DEFAULT_SHOW_DASHBOARD = True
DEFAULT_SHOW_CHART = True
DEFAULT_SHOW_DIAGNOSTICS = True
DEFAULT_SHOW_SESSION_STATS = True
DEFAULT_DASHBOARD_THEME = "auto"
DEFAULT_DASHBOARD_LANGUAGE = "auto"

SUPPORTED_DASHBOARD_LANGUAGES = ("auto", "fr", "en", "it", "es", "zh", "ja")
SUPPORTED_DASHBOARD_THEMES = ("auto", "dark", "light")

EVSE_STATE_LABELS: dict[int, str] = {
    0: "unknown",
    1: "standby",
    2: "ev_connected_wait_auth",
    3: "charging",
    4: "evse_error",
    5: "ev_connected_authorized",
    6: "ev_connected_wait_power",
    7: "preparing",
    8: "unavailable",
    9: "finishing",
    10: "reserved",
    100: "scheduled_pause",
    101: "smart_tariff_pause",
}

EVSE_SYSTEM_ERROR_LABELS: dict[int, str] = {
    0: "none",
    1: "fault_rcm",
    2: "fault_rcm_test",
    3: "cp_state_e",
    4: "fault_contactor",
    5: "cp_state_invalid",
    6: "overtemperature",
    7: "overcurrent",
    8: "fault_pivot",
    9: "triggered_rcbo",
    10: "evse_not_powered",
    11: "board_l1_overtemp",
}

CHARGE_COMMAND_STOP = 2
CHARGE_COMMAND_PLAY = 3

CHARGE_COMMAND_LABELS: dict[int, str] = {
    CHARGE_COMMAND_STOP: "stop",
    CHARGE_COMMAND_PLAY: "play",
}

OPTIMISTIC_STATE_TIMEOUT_SECONDS = 45
