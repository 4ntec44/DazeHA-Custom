"""Constantes pour l'intégration Daze et son panneau latéral intégré."""

from __future__ import annotations

from datetime import timedelta

import aiohttp

DOMAIN = "daze_home"
VERSION = "1.3.14"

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

# --- Tarification personnalisée (Fixe, HP/HC, EDF Tempo) ---
TARIFF_MODE_API = "api"
TARIFF_MODE_FIXED = "fixed"
TARIFF_MODE_TOU = "tou"
TARIFF_MODE_TEMPO = "tempo"
TARIFF_MODES = (
    TARIFF_MODE_API,
    TARIFF_MODE_FIXED,
    TARIFF_MODE_TOU,
    TARIFF_MODE_TEMPO,
)

OPTION_TARIFF_MODE = "tariff_mode"
OPTION_TARIFF_CURRENCY = "tariff_currency"
OPTION_TARIFF_FIXED_PRICE = "tariff_fixed_price"
OPTION_TARIFF_HP_PRICE = "tariff_hp_price"
OPTION_TARIFF_HC_PRICE = "tariff_hc_price"
OPTION_TARIFF_HC_START = "tariff_hc_start"
OPTION_TARIFF_HC_START_ENTITY = "tariff_hc_start_entity"
OPTION_TARIFF_HC_END = "tariff_hc_end"
OPTION_TARIFF_HC_END_ENTITY = "tariff_hc_end_entity"
OPTION_TARIFF_HC2_ENABLED = "tariff_hc2_enabled"
OPTION_TARIFF_HC2_START = "tariff_hc2_start"
OPTION_TARIFF_HC2_START_ENTITY = "tariff_hc2_start_entity"
OPTION_TARIFF_HC2_END = "tariff_hc2_end"
OPTION_TARIFF_HC2_END_ENTITY = "tariff_hc2_end_entity"
OPTION_TARIFF_TEMPO_COLOR_ENTITY = "tariff_tempo_color_entity"
OPTION_TARIFF_TEMPO_DEFAULT_COLOR = "tariff_tempo_default_color"
OPTION_TARIFF_TEMPO_BLUE_HC = "tariff_tempo_blue_hc"
OPTION_TARIFF_TEMPO_BLUE_HP = "tariff_tempo_blue_hp"
OPTION_TARIFF_TEMPO_WHITE_HC = "tariff_tempo_white_hc"
OPTION_TARIFF_TEMPO_WHITE_HP = "tariff_tempo_white_hp"
OPTION_TARIFF_TEMPO_RED_HC = "tariff_tempo_red_hc"
OPTION_TARIFF_TEMPO_RED_HP = "tariff_tempo_red_hp"

DEFAULT_TARIFF_MODE = TARIFF_MODE_API
DEFAULT_TARIFF_CURRENCY = "EUR"
DEFAULT_TARIFF_FIXED_PRICE = 0.2516
DEFAULT_TARIFF_HP_PRICE = 0.2700
DEFAULT_TARIFF_HC_PRICE = 0.2068
DEFAULT_TARIFF_HC_START = "22:00:00"
DEFAULT_TARIFF_HC_END = "06:00:00"
DEFAULT_TARIFF_HC2_ENABLED = False
DEFAULT_TARIFF_HC2_START = "12:30:00"
DEFAULT_TARIFF_HC2_END = "14:30:00"
DEFAULT_TARIFF_TEMPO_DEFAULT_COLOR = "blue"
DEFAULT_TARIFF_TEMPO_BLUE_HC = 0.1296
DEFAULT_TARIFF_TEMPO_BLUE_HP = 0.1609
DEFAULT_TARIFF_TEMPO_WHITE_HC = 0.1486
DEFAULT_TARIFF_TEMPO_WHITE_HP = 0.1894
DEFAULT_TARIFF_TEMPO_RED_HC = 0.1568
DEFAULT_TARIFF_TEMPO_RED_HP = 0.7562

CURRENCY_SYMBOLS: dict[str, str] = {
    "EUR": "€",
    "CHF": "CHF",
    "GBP": "£",
    "USD": "$",
    "JPY": "¥",
    "CNY": "¥",
}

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
