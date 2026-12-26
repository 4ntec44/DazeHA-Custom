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
      'Active la prise dès que l’export réseau dépasse 1,6 kW pendant 2 minutes et met en pause si l’import redevient trop élevé.',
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
          - condition: state
            entity_id: binary_sensor.dazebox_test0000001_charging
            state: "on"
        sequence:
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
compact: false`,
  },
];
