import { DASHBOARD_BACKEND_FILES } from './dashboardBackendFiles';
import { CORE_FIXED_FILES, type FixedFile } from './fixedCoreFiles';
import { PLATFORM_FIXED_FILES } from './fixedPlatformFiles';
import { HA_MULTILANG_TRANSLATIONS } from './haTranslations';
import { REPO_META_FILES } from './repoMetaFiles';

export type { FixedFile };

export const CONST_UNCHANGED_FILES: FixedFile[] = [
  {
    id: 'const.py',
    path: 'custom_components/daze_home/const.py',
    language: 'python',
    status: 'modified',
    summary: 'Constantes de l’API Daze Home + constantes et options par défaut du panneau latéral intégré (6 langues, multi-bornes, historique).',
    content: `"""Constantes pour l'intégration Daze et son panneau latéral intégré."""

from __future__ import annotations

from datetime import timedelta

import aiohttp

DOMAIN = "daze_home"
VERSION = "1.3.17"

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
`,
  },
  {
    id: 'exceptions.py',
    path: 'custom_components/daze_home/exceptions.py',
    language: 'python',
    status: 'modified',
    summary: 'Hiérarchie d’exceptions partagée entre auth.py et api.py.',
    content: `"""Hiérarchie d'exceptions partagée pour l'intégration Daze."""

from __future__ import annotations


class DazeError(Exception):
    """Erreur de base pour l'intégration Daze."""


class DazeAuthError(DazeError):
    """Erreur d'authentification Cognito."""


class DazeInvalidAuthError(DazeAuthError):
    """Identifiants rejetés ou compte introuvable."""


class DazeCannotConnectError(DazeError):
    """Erreur réseau, timeout ou réponse invalide du serveur."""
`,
  },
];

export const ALL_FIXED_FILES: FixedFile[] = [
  ...CORE_FIXED_FILES,
  ...DASHBOARD_BACKEND_FILES,
  ...PLATFORM_FIXED_FILES,
  ...HA_MULTILANG_TRANSLATIONS,
  ...REPO_META_FILES,
  ...CONST_UNCHANGED_FILES,
];

export const AUTOMATION_EXAMPLES = [
  {
    id: 'solar-charge',
    title: 'Recharge sur surplus photovoltaïque',
    description:
      'Active la prise dès que l’export réseau dépasse 1,6 kW pendant 2 minutes et met en pause si l’import redevient trop élevé (met aussi la charge en pause si l’état est inconnu).',
    yaml: `alias: "Dazebox — Charge sur surplus solaire"
mode: single
triggers:
  - trigger: numeric_state
    entity_id: sensor.export_reseau_w
    above: 1600
    for: "00:02:00"
    id: start
  - trigger: numeric_state
    entity_id: sensor.import_reseau_w
    above: 800
    for: "00:03:00"
    id: stop
actions:
  - choose:
      - conditions:
          - condition: trigger
            id: start
          - condition: state
            entity_id: switch.dazebox_test0000001_charging
            state: "off"
        sequence:
          - action: switch.turn_on
            target:
              entity_id: switch.dazebox_test0000001_charging
      - conditions:
          - condition: trigger
            id: stop
          - condition: not
            conditions:
              - condition: state
                entity_id: switch.dazebox_test0000001_charging
                state: "off"
        sequence:
          - action: switch.turn_off
            target:
              entity_id: switch.dazebox_test0000001_charging`,
  },
  {
    id: 'stop-0630-hc',
    title: 'Mise en pause automatique à 06h30 (fin des Heures Creuses)',
    description:
      'Met la charge en pause à 06h30 dès que l’interrupteur n’est pas explicitement sur « off » (couvre « on », « unknown » et « unavailable »).',
    yaml: `alias: "Dazebox — Arrêt 06h30 fin Heures Creuses"
mode: single
triggers:
  - trigger: time
    at: "06:30:00"
conditions:
  - condition: not
    conditions:
      - condition: state
        entity_id: switch.dazebox_test0000001_charging
        state: "off"
actions:
  - action: switch.turn_off
    target:
      entity_id: switch.dazebox_test0000001_charging`,
  },
  {
    id: 'notify-error-or-done',
    title: 'Alerte erreur borne ou fin de session',
    description:
      'Envoie une notification immédiate dès que le nouveau capteur binaire problem s’active ou qu’une session se termine.',
    yaml: `alias: "Dazebox — Alerte erreur et fin de charge"
triggers:
  - trigger: state
    entity_id: binary_sensor.dazebox_test0000001_problem
    to: "on"
    id: problem
  - trigger: state
    entity_id: binary_sensor.dazebox_test0000001_charging
    from: "on"
    to: "off"
    id: stopped
actions:
  - choose:
      - conditions:
          - condition: trigger
            id: problem
        sequence:
          - action: notify.notify
            data:
              title: "Dazebox : erreur détectée"
              message: "Code : {{ states('sensor.dazebox_test0000001_system_error') }}"
      - conditions:
          - condition: trigger
            id: stopped
        sequence:
          - action: notify.notify
            data:
              title: "Dazebox : charge interrompue"
              message: "Énergie de session : {{ states('sensor.dazebox_test0000001_session_energy') }} kWh"`,
  },
  {
    id: 'lovelace-card-yaml',
    title: 'Carte Lovelace native (custom:daze-home-card)',
    description:
      'Ajoutez directement la carte dans n’importe quelle vue Lovelace (chargée automatiquement par l’intégration, sans ressource manuelle).',
    yaml: `type: custom:daze-home-card
charger_id: auto
show_controls: true
show_phases: true
show_history: true
compact: false`,
  },
];
