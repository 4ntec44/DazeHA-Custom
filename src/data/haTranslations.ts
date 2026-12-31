import type { FixedFile } from './fixedCoreFiles';

export const HA_MULTILANG_TRANSLATIONS: FixedFile[] = [
  {
    id: 'translations/en.json',
    path: 'custom_components/daze_home/translations/en.json',
    language: 'json',
    status: 'modified',
    summary: 'Traduction anglaise complète incluant les nouveaux binary_sensor et les options du tableau de bord intégré.',
    content: `{
  "config": {
    "step": {
      "user": {
        "title": "Connect to Daze",
        "description": "Enter your Daze credentials (webportal.dazeservice.com). Only session tokens are stored; your password is never persisted.",
        "data": { "email": "Email", "password": "Password" }
      },
      "reauth_confirm": {
        "title": "Re-authenticate with Daze",
        "description": "Your Daze session could not be renewed automatically. Enter your password again.",
        "data": { "password": "Password" }
      }
    },
    "error": {
      "invalid_auth": "Invalid email or password.",
      "cannot_connect": "Could not connect to the Daze backend.",
      "wrong_account": "These credentials belong to a different Daze account.",
      "unknown": "Unexpected error."
    },
    "abort": {
      "already_configured": "This Daze account is already configured.",
      "reauth_successful": "Re-authentication was successful."
    }
  },
  "options": {
    "step": {
      "init": {
        "title": "Daze, tariff & dashboard options",
        "description": "Polling interval, custom electricity tariff (Fixed, Peak/Off-Peak, EDF Tempo) and dashboard preferences.",
        "data": {
          "scan_interval": "Scan interval (seconds)",
          "tariff_mode": "Electricity tariff source",
          "show_dashboard": "Enable sidebar dashboard",
          "show_chart": "Show live power chart",
          "show_session_stats": "Show session statistics",
          "show_diagnostics": "Show diagnostics view",
          "dashboard_theme": "Dashboard theme",
          "dashboard_language": "Default dashboard language"
        },
        "data_description": {
          "scan_interval": "Delay between Daze cloud updates (30 to 300 seconds).",
          "tariff_mode": "Choose the pricing source for the tariff sensor and charging cost estimates.",
          "show_dashboard": "Displays the Daze Home entry in the Home Assistant sidebar.",
          "show_chart": "Shows the last 30 minutes live power chart.",
          "show_session_stats": "Shows current session energy, duration and estimated cost.",
          "show_diagnostics": "Shows the advanced Diagnostics tab in the panel.",
          "dashboard_theme": "Light, dark or automatic theme matching Home Assistant.",
          "dashboard_language": "Default display language for the panel and Lovelace card."
        }
      },
      "tariff_fixed": {
        "title": "Fixed manual tariff",
        "description": "Replaces the energy tariff from the Daze cloud API with a fixed manual price.",
        "data": {
          "tariff_currency": "Currency",
          "tariff_fixed_price": "Fixed price per kWh"
        },
        "data_description": {
          "tariff_currency": "Currency shown on the tariff sensor and in cost history.",
          "tariff_fixed_price": "Example: 0.2516 for a standard flat rate."
        }
      },
      "tariff_tou": {
        "title": "Peak / Off-Peak tariff (HP / HC)",
        "description": "Define Peak and Off-Peak rates along with daily Off-Peak time windows (manual time or Home Assistant helper entities).",
        "data": {
          "tariff_currency": "Currency",
          "tariff_hp_price": "Peak rate (HP)",
          "tariff_hc_price": "Off-Peak rate (HC)",
          "tariff_hc_start": "Off-Peak start time (manual)",
          "tariff_hc_start_entity": "HA entity for Off-Peak start (optional)",
          "tariff_hc_end": "Off-Peak end time (manual)",
          "tariff_hc_end_entity": "HA entity for Off-Peak end (optional)",
          "tariff_hc2_enabled": "Enable second Off-Peak window",
          "tariff_hc2_start": "Second Off-Peak start (manual)",
          "tariff_hc2_start_entity": "HA entity for 2nd Off-Peak start (optional)",
          "tariff_hc2_end": "Second Off-Peak end (manual)",
          "tariff_hc2_end_entity": "HA entity for 2nd Off-Peak end (optional)"
        },
        "data_description": {
          "tariff_currency": "Currency applied to the tariff sensor and estimated costs.",
          "tariff_hp_price": "Price per kWh outside Off-Peak windows.",
          "tariff_hc_price": "Discounted price per kWh during Off-Peak windows.",
          "tariff_hc_start": "Example: 22:00 (used when no HA entity is selected or if unavailable).",
          "tariff_hc_start_entity": "E.g. input_datetime.hc_start. Overrides the manual start time above to share schedules across HA.",
          "tariff_hc_end": "Example: 06:00 the next morning (fallback if no entity is selected).",
          "tariff_hc_end_entity": "E.g. input_datetime.hc_end. Overrides the manual end time above.",
          "tariff_hc2_enabled": "Enable if your utility contract includes a second Off-Peak window.",
          "tariff_hc2_start": "Start time of the 2nd Off-Peak window (e.g. 12:30), if enabled.",
          "tariff_hc2_start_entity": "Optional HA helper (input_datetime, time, sensor) for the 2nd window start.",
          "tariff_hc2_end": "End time of the 2nd Off-Peak window (e.g. 14:30), if enabled.",
          "tariff_hc2_end_entity": "Optional HA helper (input_datetime, time, sensor) for the 2nd window end."
        }
      },
      "tariff_tempo": {
        "title": "EDF Tempo tariff",
        "description": "Set Blue / White / Red rates for Off-Peak and Peak hours, Off-Peak windows (manual or HA entities), and an optional color entity.",
        "data": {
          "tariff_currency": "Currency",
          "tariff_tempo_color_entity": "Tempo color entity (optional)",
          "tariff_tempo_default_color": "Fallback Tempo color",
          "tariff_hc_start": "Off-Peak start time (manual)",
          "tariff_hc_start_entity": "HA entity for Off-Peak start (optional)",
          "tariff_hc_end": "Off-Peak end time (manual)",
          "tariff_hc_end_entity": "HA entity for Off-Peak end (optional)",
          "tariff_hc2_enabled": "Enable second Off-Peak window",
          "tariff_hc2_start": "Second Off-Peak start (manual)",
          "tariff_hc2_start_entity": "HA entity for 2nd Off-Peak start (optional)",
          "tariff_hc2_end": "Second Off-Peak end (manual)",
          "tariff_hc2_end_entity": "HA entity for 2nd Off-Peak end (optional)",
          "tariff_tempo_blue_hc": "Blue day — Off-Peak",
          "tariff_tempo_blue_hp": "Blue day — Peak",
          "tariff_tempo_white_hc": "White day — Off-Peak",
          "tariff_tempo_white_hp": "White day — Peak",
          "tariff_tempo_red_hc": "Red day — Off-Peak",
          "tariff_tempo_red_hp": "Red day — Peak"
        },
        "data_description": {
          "tariff_currency": "Currency applied to the tariff sensor and estimated costs.",
          "tariff_tempo_color_entity": "E.g. sensor.rte_tempo_couleur_actuelle. Leave empty to use the fallback color below.",
          "tariff_tempo_default_color": "Color used when no entity is selected or if it is unavailable.",
          "tariff_hc_start": "Standard EDF Tempo Off-Peak start: 22:00 (fallback if no entity is set).",
          "tariff_hc_start_entity": "E.g. input_datetime.hc_start to share the start time with automations and scripts.",
          "tariff_hc_end": "Standard EDF Tempo Off-Peak end: 06:00 (fallback if no entity is set).",
          "tariff_hc_end_entity": "E.g. input_datetime.hc_end to share the end time with automations and scripts.",
          "tariff_hc2_enabled": "Enable if you want an additional Off-Peak window.",
          "tariff_hc2_start": "Start time of the 2nd Off-Peak window (e.g. 12:30), if enabled.",
          "tariff_hc2_start_entity": "Optional HA helper (input_datetime, time, sensor) for the 2nd window start.",
          "tariff_hc2_end": "End time of the 2nd Off-Peak window (e.g. 14:30), if enabled.",
          "tariff_hc2_end_entity": "Optional HA helper (input_datetime, time, sensor) for the 2nd window end.",
          "tariff_tempo_blue_hc": "Price per kWh on Blue days during Off-Peak hours.",
          "tariff_tempo_blue_hp": "Price per kWh on Blue days during Peak hours.",
          "tariff_tempo_white_hc": "Price per kWh on White days during Off-Peak hours.",
          "tariff_tempo_white_hp": "Price per kWh on White days during Peak hours.",
          "tariff_tempo_red_hc": "Price per kWh on Red days during Off-Peak hours.",
          "tariff_tempo_red_hp": "Price per kWh on Red days during Peak hours."
        }
      }
    },
    "error": {
      "invalid_time_range": "Start and end times cannot be identical."
    }
  },
  "selector": {
    "tariff_mode": {
      "options": {
        "api": "Daze cloud API (default)",
        "fixed": "Fixed manual tariff",
        "tou": "Peak / Off-Peak (HP / HC)",
        "tempo": "EDF Tempo (Blue / White / Red)"
      }
    },
    "tempo_color": {
      "options": {
        "blue": "Blue",
        "white": "White",
        "red": "Red"
      }
    },
    "dashboard_theme": {
      "options": {
        "auto": "Automatic (Home Assistant)",
        "dark": "Dark",
        "light": "Light"
      }
    },
    "dashboard_language": {
      "options": {
        "auto": "Automatic (Home Assistant)",
        "fr": "Français",
        "en": "English",
        "it": "Italiano",
        "es": "Español",
        "zh": "简体中文",
        "ja": "日本語"
      }
    }
  },
  "entity": {
    "binary_sensor": {
      "charging": { "name": "Charging" },
      "paused": { "name": "Charging paused" },
      "scheduled_paused": { "name": "Scheduled pause" },
      "smart_tariff_paused": { "name": "Smart tariff pause" },
      "problem": { "name": "Problem detected" },
      "online": { "name": "Connectivity" },
      "eco_mode": { "name": "Eco / solar mode" },
      "dynamic_load_management": { "name": "Dynamic load management" },
      "photovoltaic": { "name": "Photovoltaic site" }
    },
    "button": {
      "start_charge": { "name": "Start charging" },
      "resume_charge": { "name": "Resume charging" },
      "stop_charge": { "name": "Pause charging" }
    },
    "sensor": {
      "power": { "name": "Power" },
      "session_energy": { "name": "Session energy" },
      "session_energy_remote": { "name": "Session energy (remoteInfo)" },
      "charging_current_l1": { "name": "Charging current L1" },
      "charging_current_l2": { "name": "Charging current L2" },
      "charging_current_l3": { "name": "Charging current L3" },
      "voltage_l1": { "name": "Voltage L1" },
      "voltage_l2": { "name": "Voltage L2" },
      "voltage_l3": { "name": "Voltage L3" },
      "board_temperature": { "name": "Board temperature" },
      "case_temperature": { "name": "Case temperature" },
      "max_charging_current": { "name": "Max charging current" },
      "status": {
        "name": "Status",
        "state": {
          "standby": "Standby",
          "ev_connected_wait_auth": "Vehicle connected, waiting for authorization",
          "charging": "Charging",
          "evse_error": "Error",
          "ev_connected_authorized": "Vehicle connected, authorized",
          "ev_connected_wait_power": "Vehicle connected, waiting for power",
          "preparing": "Preparing",
          "finishing": "Finishing",
          "reserved": "Reserved",
          "scheduled_pause": "Scheduled pause",
          "smart_tariff_pause": "Smart tariff pause"
        }
      },
      "evse_state": {
        "name": "EVSE state",
        "state": {
          "standby": "Standby",
          "ev_connected_wait_auth": "Vehicle connected, waiting for authorization",
          "charging": "Charging",
          "evse_error": "Error",
          "ev_connected_authorized": "Vehicle connected, authorized",
          "ev_connected_wait_power": "Vehicle connected, waiting for power",
          "preparing": "Preparing",
          "finishing": "Finishing",
          "reserved": "Reserved",
          "scheduled_pause": "Scheduled pause",
          "smart_tariff_pause": "Smart tariff pause"
        }
      },
      "system_error": {
        "name": "System error",
        "state": {
          "none": "No error",
          "fault_rcm": "RCM fault",
          "fault_rcm_test": "RCM self-test fault",
          "cp_state_e": "Control pilot error (state E)",
          "fault_contactor": "Contactor fault",
          "cp_state_invalid": "Invalid control pilot state",
          "overtemperature": "Overtemperature",
          "overcurrent": "Overcurrent",
          "fault_pivot": "Pivot fault",
          "triggered_rcbo": "RCBO tripped",
          "evse_not_powered": "Charger not powered",
          "board_l1_overtemp": "Board L1 overtemperature"
        }
      },
      "fan_status": { "name": "Fan status" },
      "available_charge_command": {
        "name": "Available charge command",
        "state": {
          "stop": "Pause",
          "play": "Resume"
        }
      },
      "session_id": { "name": "Session ID" },
      "session_start": { "name": "Session start" },
      "session_duration": { "name": "Session duration" },
      "session_user": { "name": "Session user" },
      "wifi_ssid": { "name": "Wi-Fi SSID" },
      "software_version": { "name": "Software version" },
      "firmware_version": { "name": "Firmware version" },
      "grid_current_l1": { "name": "Grid current L1" },
      "grid_current_l2": { "name": "Grid current L2" },
      "grid_current_l3": { "name": "Grid current L3" },
      "tariff": { "name": "Energy tariff" }
    },
    "switch": {
      "charging": { "name": "Charging (pause / resume)" }
    }
  }
}
`,
  },
  {
    id: 'translations/it.json',
    path: 'custom_components/daze_home/translations/it.json',
    language: 'json',
    status: 'modified',
    summary: 'Traduction italienne complétée avec les nouveaux binary_sensor et les préférences du panneau.',
    content: `{
  "config": {
    "step": {
      "user": {
        "title": "Connetti a Daze",
        "description": "Inserisci le credenziali di webportal.dazeservice.com. Vengono salvati solo i token di sessione; la password non viene mai memorizzata.",
        "data": { "email": "Email", "password": "Password" }
      },
      "reauth_confirm": {
        "title": "Nuova autenticazione Daze",
        "description": "La sessione Daze non può essere rinnovata automaticamente. Inserisci di nuovo la password.",
        "data": { "password": "Password" }
      }
    },
    "error": {
      "invalid_auth": "Email o password non validi.",
      "cannot_connect": "Impossibile connettersi al server Daze.",
      "wrong_account": "Queste credenziali appartengono a un altro account Daze.",
      "unknown": "Errore imprevisto."
    },
    "abort": {
      "already_configured": "Questo account Daze è già configurato.",
      "reauth_successful": "Nuova autenticazione completata."
    }
  },
  "options": {
    "step": {
      "init": {
        "title": "Opzioni Daze, tariffa e plancia",
        "description": "Intervallo di aggiornamento, tariffa elettrica personalizzata (Fissa, F1/F23, EDF Tempo) e preferenze della plancia.",
        "data": {
          "scan_interval": "Intervallo di scansione (secondi)",
          "tariff_mode": "Fonte della tariffa elettrica",
          "show_dashboard": "Abilita pannello laterale",
          "show_chart": "Mostra grafico potenza live",
          "show_session_stats": "Mostra statistiche sessione",
          "show_diagnostics": "Mostra vista diagnostica",
          "dashboard_theme": "Tema pannello",
          "dashboard_language": "Lingua predefinita pannello"
        },
        "data_description": {
          "scan_interval": "Intervallo tra gli aggiornamenti cloud Daze (da 30 a 300 secondi).",
          "tariff_mode": "Scegli la fonte utilizzata per il sensore tariffa e la stima dei costi.",
          "show_dashboard": "Mostra Daze Home nella barra laterale di Home Assistant.",
          "show_chart": "Mostra il grafico della potenza degli ultimi 30 minuti.",
          "show_session_stats": "Mostra energia, durata e costo stimato della sessione.",
          "show_diagnostics": "Mostra la scheda Diagnostica avanzata.",
          "dashboard_theme": "Tema chiaro, scuro o automatico di Home Assistant.",
          "dashboard_language": "Lingua predefinita del pannello e della card."
        }
      },
      "tariff_fixed": {
        "title": "Tariffa fissa manuale",
        "description": "Sostituisce la tariffa dell'API cloud Daze con un prezzo fisso manuale.",
        "data": {
          "tariff_currency": "Valuta",
          "tariff_fixed_price": "Prezzo fisso per kWh"
        },
        "data_description": {
          "tariff_currency": "Valuta mostrata sul sensore tariffa e nello storico costi.",
          "tariff_fixed_price": "Esempio: 0,2516 per una tariffa monoraria."
        }
      },
      "tariff_tou": {
        "title": "Tariffa Bioraria (HP / HC)",
        "description": "Configura i prezzi di punta e fuori punta con le relative fasce orarie (manuali o da entità Home Assistant).",
        "data": {
          "tariff_currency": "Valuta",
          "tariff_hp_price": "Tariffa ore di punta (HP)",
          "tariff_hc_price": "Tariffa ore fuori punta (HC)",
          "tariff_hc_start": "Inizio fascia fuori punta (manuale)",
          "tariff_hc_start_entity": "Entità HA inizio fascia fuori punta (opzionale)",
          "tariff_hc_end": "Fine fascia fuori punta (manuale)",
          "tariff_hc_end_entity": "Entità HA fine fascia fuori punta (opzionale)",
          "tariff_hc2_enabled": "Attiva seconda fascia fuori punta",
          "tariff_hc2_start": "Inizio seconda fascia (manuale)",
          "tariff_hc2_start_entity": "Entità HA inizio seconda fascia (opzionale)",
          "tariff_hc2_end": "Fine seconda fascia (manuale)",
          "tariff_hc2_end_entity": "Entità HA fine seconda fascia (opzionale)"
        },
        "data_description": {
          "tariff_currency": "Valuta applicata al sensore tariffa e ai costi stimati.",
          "tariff_hp_price": "Prezzo al kWh al di fuori delle fasce fuori punta.",
          "tariff_hc_price": "Prezzo ridotto al kWh nelle fasce fuori punta.",
          "tariff_hc_start": "Esempio: 22:00 (usato se nessuna entità HA è selezionata).",
          "tariff_hc_start_entity": "Es. input_datetime.hc_inizio. Sostituisce l'orario manuale sopra.",
          "tariff_hc_end": "Esempio: 06:00 del mattino successivo.",
          "tariff_hc_end_entity": "Es. input_datetime.hc_fine. Sostituisce l'orario manuale sopra.",
          "tariff_hc2_enabled": "Attiva se il contratto prevede una seconda fascia fuori punta.",
          "tariff_hc2_start": "Ora di inizio della seconda fascia (es. 12:30).",
          "tariff_hc2_start_entity": "Entità HA opzionale (input_datetime, time, sensor) per l'inizio della 2ª fascia.",
          "tariff_hc2_end": "Ora di fine della seconda fascia (es. 14:30).",
          "tariff_hc2_end_entity": "Entità HA opzionale (input_datetime, time, sensor) per la fine della 2ª fascia."
        }
      },
      "tariff_tempo": {
        "title": "Tariffa EDF Tempo",
        "description": "Configura i prezzi Blu / Bianco / Rosso per HP e HC, le fasce HC (manuali o entità HA) e un'entità opzionale per il colore del giorno.",
        "data": {
          "tariff_currency": "Valuta",
          "tariff_tempo_color_entity": "Entità colore Tempo (opzionale)",
          "tariff_tempo_default_color": "Colore Tempo predefinito",
          "tariff_hc_start": "Inizio fascia fuori punta (manuale)",
          "tariff_hc_start_entity": "Entità HA inizio fascia fuori punta (opzionale)",
          "tariff_hc_end": "Fine fascia fuori punta (manuale)",
          "tariff_hc_end_entity": "Entità HA fine fascia fuori punta (opzionale)",
          "tariff_hc2_enabled": "Attiva seconda fascia fuori punta",
          "tariff_hc2_start": "Inizio seconda fascia (manuale)",
          "tariff_hc2_start_entity": "Entità HA inizio seconda fascia (opzionale)",
          "tariff_hc2_end": "Fine seconda fascia (manuale)",
          "tariff_hc2_end_entity": "Entità HA fine seconda fascia (opzionale)",
          "tariff_tempo_blue_hc": "Giorno Blu — Fuori punta",
          "tariff_tempo_blue_hp": "Giorno Blu — Punta",
          "tariff_tempo_white_hc": "Giorno Bianco — Fuori punta",
          "tariff_tempo_white_hp": "Giorno Bianco — Punta",
          "tariff_tempo_red_hc": "Giorno Rosso — Fuori punta",
          "tariff_tempo_red_hp": "Giorno Rosso — Punta"
        },
        "data_description": {
          "tariff_currency": "Valuta applicata al sensore tariffa e ai costi stimati.",
          "tariff_tempo_color_entity": "Es. sensor.rte_tempo_couleur_actuelle. Lascia vuoto per usare il colore manuale.",
          "tariff_tempo_default_color": "Colore di riserva se nessuna entità è selezionata o disponibile.",
          "tariff_hc_start": "Orario standard EDF Tempo: 22:00 (ripristino se nessuna entità è impostata).",
          "tariff_hc_start_entity": "Es. input_datetime.hc_inizio per centralizzare l'orario con le automazioni.",
          "tariff_hc_end": "Orario standard EDF Tempo: 06:00 (ripristino se nessuna entità è impostata).",
          "tariff_hc_end_entity": "Es. input_datetime.hc_fine per centralizzare l'orario con le automazioni.",
          "tariff_hc2_enabled": "Attiva per aggiungere una seconda fascia fuori punta.",
          "tariff_hc2_start": "Ora di inizio della seconda fascia (es. 12:30).",
          "tariff_hc2_start_entity": "Entità HA opzionale (input_datetime, time, sensor) per l'inizio della 2ª fascia.",
          "tariff_hc2_end": "Ora di fine della seconda fascia (es. 14:30).",
          "tariff_hc2_end_entity": "Entità HA opzionale (input_datetime, time, sensor) per la fine della 2ª fascia.",
          "tariff_tempo_blue_hc": "Prezzo kWh giorno Blu in fascia fuori punta.",
          "tariff_tempo_blue_hp": "Prezzo kWh giorno Blu in fascia di punta.",
          "tariff_tempo_white_hc": "Prezzo kWh giorno Bianco in fascia fuori punta.",
          "tariff_tempo_white_hp": "Prezzo kWh giorno Bianco in fascia di punta.",
          "tariff_tempo_red_hc": "Prezzo kWh giorno Rosso in fascia fuori punta.",
          "tariff_tempo_red_hp": "Prezzo kWh giorno Rosso in fascia di punta."
        }
      }
    },
    "error": {
      "invalid_time_range": "L'ora di inizio e quella di fine non possono coincidere."
    }
  },
  "selector": {
    "tariff_mode": {
      "options": {
        "api": "API cloud Daze (predefinita)",
        "fixed": "Tariffa fissa manuale",
        "tou": "Ore di punta / fuori punta (HP / HC)",
        "tempo": "EDF Tempo (Blu / Bianco / Rosso)"
      }
    },
    "tempo_color": {
      "options": {
        "blue": "Blu",
        "white": "Bianco",
        "red": "Rosso"
      }
    },
    "dashboard_theme": {
      "options": {
        "auto": "Automatico (Home Assistant)",
        "dark": "Scuro",
        "light": "Chiaro"
      }
    },
    "dashboard_language": {
      "options": {
        "auto": "Automatica (Home Assistant)",
        "fr": "Français",
        "en": "English",
        "it": "Italiano",
        "es": "Español",
        "zh": "简体中文",
        "ja": "日本語"
      }
    }
  },
  "entity": {
    "binary_sensor": {
      "charging": { "name": "In carica" },
      "paused": { "name": "Ricarica in pausa" },
      "scheduled_paused": { "name": "Pausa programmata" },
      "smart_tariff_paused": { "name": "Pausa tariffa intelligente" },
      "problem": { "name": "Problema rilevato" },
      "online": { "name": "Connettività" },
      "eco_mode": { "name": "Modalità eco / solare" },
      "dynamic_load_management": { "name": "Gestione dinamica carichi" },
      "photovoltaic": { "name": "Impianto fotovoltaico" }
    },
    "button": {
      "start_charge": { "name": "Avvia ricarica" },
      "resume_charge": { "name": "Riprendi ricarica" },
      "stop_charge": { "name": "Metti in pausa la ricarica" }
    },
    "sensor": {
      "power": { "name": "Potenza" },
      "session_energy": { "name": "Energia sessione" },
      "session_energy_remote": { "name": "Energia sessione (remoteInfo)" },
      "charging_current_l1": { "name": "Corrente ricarica L1" },
      "charging_current_l2": { "name": "Corrente ricarica L2" },
      "charging_current_l3": { "name": "Corrente ricarica L3" },
      "voltage_l1": { "name": "Tensione L1" },
      "voltage_l2": { "name": "Tensione L2" },
      "voltage_l3": { "name": "Tensione L3" },
      "board_temperature": { "name": "Temperatura scheda" },
      "case_temperature": { "name": "Temperatura case" },
      "max_charging_current": { "name": "Corrente massima ricarica" },
      "status": {
        "name": "Stato",
        "state": {
          "standby": "In attesa",
          "ev_connected_wait_auth": "Veicolo collegato, in attesa di autorizzazione",
          "charging": "In carica",
          "evse_error": "Errore",
          "ev_connected_authorized": "Veicolo collegato, autorizzato",
          "ev_connected_wait_power": "Veicolo collegato, in attesa di potenza",
          "preparing": "Preparazione",
          "finishing": "Fine carica",
          "reserved": "Riservato",
          "scheduled_pause": "In pausa (programmata)",
          "smart_tariff_pause": "In pausa (tariffa smart)"
        }
      },
      "evse_state": {
        "name": "Stato EVSE",
        "state": {
          "standby": "In attesa",
          "ev_connected_wait_auth": "Veicolo collegato, in attesa di autorizzazione",
          "charging": "In carica",
          "evse_error": "Errore",
          "ev_connected_authorized": "Veicolo collegato, autorizzato",
          "ev_connected_wait_power": "Veicolo collegato, in attesa di potenza",
          "preparing": "Preparazione",
          "finishing": "Fine carica",
          "reserved": "Riservato",
          "scheduled_pause": "In pausa (programmata)",
          "smart_tariff_pause": "In pausa (tariffa smart)"
        }
      },
      "system_error": {
        "name": "Errore sistema",
        "state": {
          "none": "Nessun errore",
          "fault_rcm": "Guasto RCM",
          "fault_rcm_test": "Guasto autotest RCM",
          "cp_state_e": "Errore pilota di controllo (stato E)",
          "fault_contactor": "Guasto contattore",
          "cp_state_invalid": "Stato pilota di controllo non valido",
          "overtemperature": "Sovratemperatura",
          "overcurrent": "Sovracorrente",
          "fault_pivot": "Guasto pivot",
          "triggered_rcbo": "Interruttore differenziale scattato",
          "evse_not_powered": "Wallbox non alimentata",
          "board_l1_overtemp": "Sovratemperatura scheda L1"
        }
      },
      "fan_status": { "name": "Stato ventola" },
      "available_charge_command": {
        "name": "Comando disponibile",
        "state": {
          "stop": "Pausa",
          "play": "Riprendi"
        }
      },
      "session_id": { "name": "ID sessione" },
      "session_start": { "name": "Inizio sessione" },
      "session_duration": { "name": "Durata sessione" },
      "session_user": { "name": "Utente sessione" },
      "wifi_ssid": { "name": "SSID Wi-Fi" },
      "software_version": { "name": "Versione software" },
      "firmware_version": { "name": "Versione firmware" },
      "grid_current_l1": { "name": "Corrente rete L1" },
      "grid_current_l2": { "name": "Corrente rete L2" },
      "grid_current_l3": { "name": "Corrente rete L3" },
      "tariff": { "name": "Tariffa energetica" }
    },
    "switch": {
      "charging": { "name": "Ricarica (pausa / ripresa)" }
    }
  }
}
`,
  },
  {
    id: 'translations/es.json',
    path: 'custom_components/daze_home/translations/es.json',
    language: 'json',
    status: 'modified',
    summary: 'Traduction espagnole complétée avec les nouveaux binary_sensor et les options du tableau de bord.',
    content: `{
  "config": {
    "step": {
      "user": {
        "title": "Conectar a Daze",
        "description": "Introduce tus credenciales de webportal.dazeservice.com. Solo se guardan los tokens de sesión; la contraseña nunca se almacena.",
        "data": { "email": "Correo electrónico", "password": "Contraseña" }
      },
      "reauth_confirm": {
        "title": "Volver a autenticar con Daze",
        "description": "No se pudo renovar tu sesión de Daze automáticamente. Introduce tu contraseña de nuevo.",
        "data": { "password": "Contraseña" }
      }
    },
    "error": {
      "invalid_auth": "Correo o contraseña no válidos.",
      "cannot_connect": "No se pudo conectar con el servidor de Daze.",
      "wrong_account": "Estas credenciales pertenecen a otra cuenta de Daze.",
      "unknown": "Error inesperado."
    },
    "abort": {
      "already_configured": "Esta cuenta de Daze ya está configurada.",
      "reauth_successful": "Reautenticación completada."
    }
  },
  "options": {
    "step": {
      "init": {
        "title": "Opciones de Daze, tarifa y panel",
        "description": "Intervalo de sondeo, tarifa eléctrica personalizada (Fija, Punta/Valle, EDF Tempo) y preferencias del panel.",
        "data": {
          "scan_interval": "Intervalo de sondeo (segundos)",
          "tariff_mode": "Origen de la tarifa eléctrica",
          "show_dashboard": "Activar panel lateral",
          "show_chart": "Mostrar gráfico de potencia en vivo",
          "show_session_stats": "Mostrar estadísticas de sesión",
          "show_diagnostics": "Mostrar vista de diagnóstico",
          "dashboard_theme": "Tema del panel",
          "dashboard_language": "Idioma predeterminado del panel"
        },
        "data_description": {
          "scan_interval": "Intervalo entre consultas a la nube de Daze (30 a 300 segundos).",
          "tariff_mode": "Elige la fuente de precio para el sensor de tarifa y el cálculo de costos.",
          "show_dashboard": "Muestra Daze Home en la barra lateral de Home Assistant.",
          "show_chart": "Muestra el gráfico de potencia de los últimos 30 minutos.",
          "show_session_stats": "Muestra energía, duración y costo estimado de la sesión.",
          "show_diagnostics": "Muestra la pestaña de Diagnóstico avanzado.",
          "dashboard_theme": "Apariencia clara, oscura o automática según Home Assistant.",
          "dashboard_language": "Idioma predeterminado del panel y la tarjeta."
        }
      },
      "tariff_fixed": {
        "title": "Tarifa fija manual",
        "description": "Sustituye la tarifa de la API de Daze por un precio fijo manual.",
        "data": {
          "tariff_currency": "Moneda",
          "tariff_fixed_price": "Precio fijo por kWh"
        },
        "data_description": {
          "tariff_currency": "Moneda mostrada en el sensor de tarifa y el historial de costos.",
          "tariff_fixed_price": "Ejemplo: 0,2516 para una tarifa fija estándar."
        }
      },
      "tariff_tou": {
        "title": "Tarifa Punta / Valle (HP / HC)",
        "description": "Configura los precios de horas punta y horas valle junto con sus franjas horarias (manuales o entidades de Home Assistant).",
        "data": {
          "tariff_currency": "Moneda",
          "tariff_hp_price": "Precio hora punta (HP)",
          "tariff_hc_price": "Precio hora valle (HC)",
          "tariff_hc_start": "Inicio de hora valle (manual)",
          "tariff_hc_start_entity": "Entidad HA inicio hora valle (opcional)",
          "tariff_hc_end": "Fin de hora valle (manual)",
          "tariff_hc_end_entity": "Entidad HA fin hora valle (opcional)",
          "tariff_hc2_enabled": "Activar segunda franja valle",
          "tariff_hc2_start": "Inicio segunda franja (manual)",
          "tariff_hc2_start_entity": "Entidad HA inicio 2.ª franja (opcional)",
          "tariff_hc2_end": "Fin segunda franja (manual)",
          "tariff_hc2_end_entity": "Entidad HA fin 2.ª franja (opcional)"
        },
        "data_description": {
          "tariff_currency": "Moneda aplicada al sensor de tarifa y a los costos estimados.",
          "tariff_hp_price": "Precio por kWh fuera de las franjas de hora valle.",
          "tariff_hc_price": "Precio reducido por kWh durante las franjas de hora valle.",
          "tariff_hc_start": "Ejemplo: 22:00 (usado si no se selecciona ninguna entidad HA).",
          "tariff_hc_start_entity": "Ej. input_datetime.hc_inicio. Sustituye la hora manual anterior.",
          "tariff_hc_end": "Ejemplo: 06:00 de la mañana siguiente.",
          "tariff_hc_end_entity": "Ej. input_datetime.hc_fin. Sustituye la hora manual anterior.",
          "tariff_hc2_enabled": "Actívalo si tu tarifa incluye una segunda franja valle.",
          "tariff_hc2_start": "Hora de inicio de la 2.ª franja valle (ej. 12:30).",
          "tariff_hc2_start_entity": "Entidad HA opcional (input_datetime, time, sensor) para el inicio de la 2.ª franja.",
          "tariff_hc2_end": "Hora de fin de la 2.ª franja valle (ej. 14:30).",
          "tariff_hc2_end_entity": "Entidad HA opcional (input_datetime, time, sensor) para el fin de la 2.ª franja."
        }
      },
      "tariff_tempo": {
        "title": "Tarifa EDF Tempo",
        "description": "Configura los precios Azul / Blanco / Rojo en HC y HP, franjas HC (manuales o entidades HA) y una entidad opcional para el color del día.",
        "data": {
          "tariff_currency": "Moneda",
          "tariff_tempo_color_entity": "Entidad de color Tempo (opcional)",
          "tariff_tempo_default_color": "Color Tempo predeterminado",
          "tariff_hc_start": "Inicio hora valle (manual)",
          "tariff_hc_start_entity": "Entidad HA inicio hora valle (opcional)",
          "tariff_hc_end": "Fin hora valle (manual)",
          "tariff_hc_end_entity": "Entidad HA fin hora valle (opcional)",
          "tariff_hc2_enabled": "Activar segunda franja valle",
          "tariff_hc2_start": "Inicio segunda franja (manual)",
          "tariff_hc2_start_entity": "Entidad HA inicio 2.ª franja (opcional)",
          "tariff_hc2_end": "Fin segunda franja (manual)",
          "tariff_hc2_end_entity": "Entidad HA fin 2.ª franja (opcional)",
          "tariff_tempo_blue_hc": "Día Azul — Valle",
          "tariff_tempo_blue_hp": "Día Azul — Punta",
          "tariff_tempo_white_hc": "Día Blanco — Valle",
          "tariff_tempo_white_hp": "Día Blanco — Punta",
          "tariff_tempo_red_hc": "Día Rojo — Valle",
          "tariff_tempo_red_hp": "Día Rojo — Punta"
        },
        "data_description": {
          "tariff_currency": "Moneda aplicada al sensor de tarifa y a los costos estimados.",
          "tariff_tempo_color_entity": "Ej. sensor.rte_tempo_couleur_actuelle. Déjalo vacío para usar el color predeterminado.",
          "tariff_tempo_default_color": "Color usado si no hay entidad configurada o no está disponible.",
          "tariff_hc_start": "Horario estándar EDF Tempo: 22:00 (respaldo si no hay entidad).",
          "tariff_hc_start_entity": "Ej. input_datetime.hc_inicio para compartir el horario con automatizaciones.",
          "tariff_hc_end": "Horario estándar EDF Tempo: 06:00 (respaldo si no hay entidad).",
          "tariff_hc_end_entity": "Ej. input_datetime.hc_fin para compartir el horario con automatizaciones.",
          "tariff_hc2_enabled": "Actívalo para añadir una segunda franja valle.",
          "tariff_hc2_start": "Hora de inicio de la 2.ª franja valle (ej. 12:30).",
          "tariff_hc2_start_entity": "Entidad HA opcional (input_datetime, time, sensor) para el inicio de la 2.ª franja.",
          "tariff_hc2_end": "Hora de fin de la 2.ª franja valle (ej. 14:30).",
          "tariff_hc2_end_entity": "Entidad HA opcional (input_datetime, time, sensor) para el fin de la 2.ª franja.",
          "tariff_tempo_blue_hc": "Precio kWh en día Azul durante hora valle.",
          "tariff_tempo_blue_hp": "Precio kWh en día Azul durante hora punta.",
          "tariff_tempo_white_hc": "Precio kWh en día Blanco durante hora valle.",
          "tariff_tempo_white_hp": "Precio kWh en día Blanco durante hora punta.",
          "tariff_tempo_red_hc": "Precio kWh en día Rojo durante hora valle.",
          "tariff_tempo_red_hp": "Precio kWh en día Rojo durante hora punta."
        }
      }
    },
    "error": {
      "invalid_time_range": "La hora de inicio y la de fin no pueden ser iguales."
    }
  },
  "selector": {
    "tariff_mode": {
      "options": {
        "api": "API en la nube Daze (predeterminada)",
        "fixed": "Tarifa fija manual",
        "tou": "Horas punta / valle (HP / HC)",
        "tempo": "EDF Tempo (Azul / Blanco / Rojo)"
      }
    },
    "tempo_color": {
      "options": {
        "blue": "Azul",
        "white": "Blanco",
        "red": "Rojo"
      }
    },
    "dashboard_theme": {
      "options": {
        "auto": "Automático (Home Assistant)",
        "dark": "Oscuro",
        "light": "Claro"
      }
    },
    "dashboard_language": {
      "options": {
        "auto": "Automático (Home Assistant)",
        "fr": "Français",
        "en": "English",
        "it": "Italiano",
        "es": "Español",
        "zh": "简体中文",
        "ja": "日本語"
      }
    }
  },
  "entity": {
    "binary_sensor": {
      "charging": { "name": "Cargando" },
      "paused": { "name": "Carga en pausa" },
      "scheduled_paused": { "name": "Pausa programada" },
      "smart_tariff_paused": { "name": "Pausa por tarifa inteligente" },
      "problem": { "name": "Problema detectado" },
      "online": { "name": "Conectividad" },
      "eco_mode": { "name": "Modo eco / solar" },
      "dynamic_load_management": { "name": "Gestión dinámica de carga" },
      "photovoltaic": { "name": "Instalación fotovoltaica" }
    },
    "button": {
      "start_charge": { "name": "Iniciar carga" },
      "resume_charge": { "name": "Reanudar carga" },
      "stop_charge": { "name": "Pausar carga" }
    },
    "sensor": {
      "power": { "name": "Potencia" },
      "session_energy": { "name": "Energía de sesión" },
      "session_energy_remote": { "name": "Energía de sesión (remoteInfo)" },
      "charging_current_l1": { "name": "Corriente de carga L1" },
      "charging_current_l2": { "name": "Corriente de carga L2" },
      "charging_current_l3": { "name": "Corriente de carga L3" },
      "voltage_l1": { "name": "Tensión L1" },
      "voltage_l2": { "name": "Tensión L2" },
      "voltage_l3": { "name": "Tensión L3" },
      "board_temperature": { "name": "Temperatura placa" },
      "case_temperature": { "name": "Temperatura carcasa" },
      "max_charging_current": { "name": "Corriente máxima de carga" },
      "status": {
        "name": "Estado",
        "state": {
          "standby": "En espera",
          "ev_connected_wait_auth": "Vehículo conectado, esperando autorización",
          "charging": "Cargando",
          "evse_error": "Error",
          "ev_connected_authorized": "Vehículo conectado, autorizado",
          "ev_connected_wait_power": "Vehículo conectado, esperando potencia",
          "preparing": "Preparando",
          "finishing": "Finalizando",
          "reserved": "Reservado",
          "scheduled_pause": "En pausa (programada)",
          "smart_tariff_pause": "En pausa (tarifa inteligente)"
        }
      },
      "evse_state": {
        "name": "Estado EVSE",
        "state": {
          "standby": "En espera",
          "ev_connected_wait_auth": "Vehículo conectado, esperando autorización",
          "charging": "Cargando",
          "evse_error": "Error",
          "ev_connected_authorized": "Vehículo conectado, autorizado",
          "ev_connected_wait_power": "Vehículo conectado, esperando potencia",
          "preparing": "Preparando",
          "finishing": "Finalizando",
          "reserved": "Reservado",
          "scheduled_pause": "En pausa (programada)",
          "smart_tariff_pause": "En pausa (tarifa inteligente)"
        }
      },
      "system_error": {
        "name": "Error del sistema",
        "state": {
          "none": "Sin errores",
          "fault_rcm": "Fallo RCM",
          "fault_rcm_test": "Fallo autocomprobación RCM",
          "cp_state_e": "Error piloto de control (estado E)",
          "fault_contactor": "Fallo de contactor",
          "cp_state_invalid": "Estado piloto de control inválido",
          "overtemperature": "Sobretemperatura",
          "overcurrent": "Sobrecorriente",
          "fault_pivot": "Fallo de pivote",
          "triggered_rcbo": "Diferencial disparado",
          "evse_not_powered": "Cargador sin alimentación",
          "board_l1_overtemp": "Sobretemperatura placa L1"
        }
      },
      "fan_status": { "name": "Estado del ventilador" },
      "available_charge_command": {
        "name": "Comando disponible",
        "state": {
          "stop": "Pausar",
          "play": "Reanudar"
        }
      },
      "session_id": { "name": "ID de sesión" },
      "session_start": { "name": "Inicio de sesión" },
      "session_duration": { "name": "Duración de sesión" },
      "session_user": { "name": "Usuario de sesión" },
      "wifi_ssid": { "name": "SSID Wi-Fi" },
      "software_version": { "name": "Versión de software" },
      "firmware_version": { "name": "Versión de firmware" },
      "grid_current_l1": { "name": "Corriente de red L1" },
      "grid_current_l2": { "name": "Corriente de red L2" },
      "grid_current_l3": { "name": "Corriente de red L3" },
      "tariff": { "name": "Tarifa energética" }
    },
    "switch": {
      "charging": { "name": "Carga (pausa / reanudación)" }
    }
  }
}
`,
  },
  {
    id: 'translations/zh-Hans.json',
    path: 'custom_components/daze_home/translations/zh-Hans.json',
    language: 'json',
    status: 'added',
    summary: 'Traduction chinoise simplifiée (zh-Hans) pour la configuration, les options du panneau et toutes les entités.',
    content: `{
  "config": {
    "step": {
      "user": {
        "title": "连接到 Daze",
        "description": "输入您的 Daze 账户凭据 (webportal.dazeservice.com)。仅保存会话令牌，不会存储密码。",
        "data": { "email": "电子邮箱", "password": "密码" }
      },
      "reauth_confirm": {
        "title": "重新认证 Daze",
        "description": "无法自动续期您的 Daze 会话，请重新输入密码。",
        "data": { "password": "密码" }
      }
    },
    "error": {
      "invalid_auth": "邮箱或密码无效。",
      "cannot_connect": "无法连接到 Daze 服务器。",
      "wrong_account": "这些凭据属于另一个 Daze 账户。",
      "unknown": "发生未知错误。"
    },
    "abort": {
      "already_configured": "此 Daze 账户已配置。",
      "reauth_successful": "重新认证成功。"
    }
  },
  "options": {
    "step": {
      "init": {
        "title": "Daze、电价与面板设置",
        "description": "轮询间隔、自定义电价（固定、峰谷 HP/HC、EDF Tempo）及侧边栏面板偏好设置。",
        "data": {
          "scan_interval": "刷新间隔（秒）",
          "tariff_mode": "电价来源模式",
          "show_dashboard": "启用侧边栏仪表板",
          "show_chart": "显示实时功率图表",
          "show_session_stats": "显示充电会话统计",
          "show_diagnostics": "显示诊断视图",
          "dashboard_theme": "面板主题",
          "dashboard_language": "面板默认语言"
        },
        "data_description": {
          "scan_interval": "Daze 云端轮询周期（30 至 300 秒）。",
          "tariff_mode": "选择电价传感器与费用估算使用的电价来源。",
          "show_dashboard": "在 Home Assistant 侧边栏显示 Daze Home 面板。",
          "show_chart": "显示最近 30 分钟的实时功率曲线。",
          "show_session_stats": "显示当前会话的电量、时长和预估费用。",
          "show_diagnostics": "在面板中显示高级诊断标签页。",
          "dashboard_theme": "浅色、深色或跟随 Home Assistant 自动主题。",
          "dashboard_language": "面板和卡片的默认显示语言。"
        }
      },
      "tariff_fixed": {
        "title": "固定手动电价",
        "description": "使用手动固定单价替代 Daze 云端 API 返回的电价。",
        "data": {
          "tariff_currency": "货币",
          "tariff_fixed_price": "固定电价（每 kWh）"
        },
        "data_description": {
          "tariff_currency": "电价传感器与费用历史记录中显示的货币。",
          "tariff_fixed_price": "例如：0.2516。"
        }
      },
      "tariff_tou": {
        "title": "峰谷分时电价 (HP / HC)",
        "description": "设置高峰时段 (HP) 与低谷时段 (HC) 电价及每日低谷时间段（支持手动输入或选择 Home Assistant 辅助实体）。",
        "data": {
          "tariff_currency": "货币",
          "tariff_hp_price": "高峰电价 (HP)",
          "tariff_hc_price": "低谷电价 (HC)",
          "tariff_hc_start": "低谷开始时间（手动）",
          "tariff_hc_start_entity": "低谷开始 HA 实体（可选）",
          "tariff_hc_end": "低谷结束时间（手动）",
          "tariff_hc_end_entity": "低谷结束 HA 实体（可选）",
          "tariff_hc2_enabled": "启用第二段低谷时间",
          "tariff_hc2_start": "第二段低谷开始（手动）",
          "tariff_hc2_start_entity": "第二段开始 HA 实体（可选）",
          "tariff_hc2_end": "第二段低谷结束（手动）",
          "tariff_hc2_end_entity": "第二段结束 HA 实体（可选）"
        },
        "data_description": {
          "tariff_currency": "应用于电价传感器及预估费用的货币。",
          "tariff_hp_price": "非低谷时段的每 kWh 电价。",
          "tariff_hc_price": "低谷时段的优惠每 kWh 电价。",
          "tariff_hc_start": "例如 22:00（未绑定实体或实体不可用时生效）。",
          "tariff_hc_start_entity": "例如 input_datetime.hc_start，用于与其他自动化集中共用时间设置。",
          "tariff_hc_end": "例如次日早晨 06:00（兜底值）。",
          "tariff_hc_end_entity": "例如 input_datetime.hc_end，将覆盖上方手动结束时间。",
          "tariff_hc2_enabled": "若套餐包含第二段低谷时间请勾选。",
          "tariff_hc2_start": "第二段低谷开始时间（如 12:30）。",
          "tariff_hc2_start_entity": "可选 HA 实体（input_datetime、time、sensor）指定第二段开始时间。",
          "tariff_hc2_end": "第二段低谷结束时间（如 14:30）。",
          "tariff_hc2_end_entity": "可选 HA 实体（input_datetime、time、sensor）指定第二段结束时间。"
        }
      },
      "tariff_tempo": {
        "title": "EDF Tempo 电价",
        "description": "设置蓝/白/红日的峰谷电价、低谷时段（手动或 HA 实体），并可关联当日颜色实体。",
        "data": {
          "tariff_currency": "货币",
          "tariff_tempo_color_entity": "Tempo 当日颜色实体（可选）",
          "tariff_tempo_default_color": "默认 Tempo 颜色",
          "tariff_hc_start": "低谷开始时间（手动）",
          "tariff_hc_start_entity": "低谷开始 HA 实体（可选）",
          "tariff_hc_end": "低谷结束时间（手动）",
          "tariff_hc_end_entity": "低谷结束 HA 实体（可选）",
          "tariff_hc2_enabled": "启用第二段低谷时间",
          "tariff_hc2_start": "第二段低谷开始（手动）",
          "tariff_hc2_start_entity": "第二段开始 HA 实体（可选）",
          "tariff_hc2_end": "第二段低谷结束（手动）",
          "tariff_hc2_end_entity": "第二段结束 HA 实体（可选）",
          "tariff_tempo_blue_hc": "蓝日 — 低谷电价",
          "tariff_tempo_blue_hp": "蓝日 — 高峰电价",
          "tariff_tempo_white_hc": "白日 — 低谷电价",
          "tariff_tempo_white_hp": "白日 — 高峰电价",
          "tariff_tempo_red_hc": "红日 — 低谷电价",
          "tariff_tempo_red_hp": "红日 — 高峰电价"
        },
        "data_description": {
          "tariff_currency": "应用于电价传感器及预估费用的货币。",
          "tariff_tempo_color_entity": "例如 sensor.rte_tempo_couleur_actuelle，留空则使用下方默认颜色。",
          "tariff_tempo_default_color": "未绑定实体或实体不可用时使用的兜底颜色。",
          "tariff_hc_start": "EDF Tempo 标准低谷开始时间：22:00（兜底值）。",
          "tariff_hc_start_entity": "例如 input_datetime.hc_start，与自动化和脚本共享时间设置。",
          "tariff_hc_end": "EDF Tempo 标准低谷结束时间：06:00（兜底值）。",
          "tariff_hc_end_entity": "例如 input_datetime.hc_end，与自动化和脚本共享时间设置。",
          "tariff_hc2_enabled": "如需设置第二段低谷时间请勾选。",
          "tariff_hc2_start": "第二段低谷开始时间（如 12:30）。",
          "tariff_hc2_start_entity": "可选 HA 实体（input_datetime、time、sensor）指定第二段开始时间。",
          "tariff_hc2_end": "第二段低谷结束时间（如 14:30）。",
          "tariff_hc2_end_entity": "可选 HA 实体（input_datetime、time、sensor）指定第二段结束时间。",
          "tariff_tempo_blue_hc": "蓝日低谷时段每 kWh 单价。",
          "tariff_tempo_blue_hp": "蓝日高峰时段每 kWh 单价。",
          "tariff_tempo_white_hc": "白日低谷时段每 kWh 单价。",
          "tariff_tempo_white_hp": "白日高峰时段每 kWh 单价。",
          "tariff_tempo_red_hc": "红日低谷时段每 kWh 单价。",
          "tariff_tempo_red_hp": "红日高峰时段每 kWh 单价。"
        }
      }
    },
    "error": {
      "invalid_time_range": "开始时间与结束时间不能相同。"
    }
  },
  "selector": {
    "tariff_mode": {
      "options": {
        "api": "Daze 云端 API（默认）",
        "fixed": "固定手动电价",
        "tou": "峰谷分时电价 (HP / HC)",
        "tempo": "EDF Tempo（蓝 / 白 / 红）"
      }
    },
    "tempo_color": {
      "options": {
        "blue": "蓝色",
        "white": "白色",
        "red": "红色"
      }
    },
    "dashboard_theme": {
      "options": {
        "auto": "自动（Home Assistant）",
        "dark": "深色",
        "light": "浅色"
      }
    },
    "dashboard_language": {
      "options": {
        "auto": "自动（Home Assistant）",
        "fr": "Français",
        "en": "English",
        "it": "Italiano",
        "es": "Español",
        "zh": "简体中文",
        "ja": "日本語"
      }
    }
  },
  "entity": {
    "binary_sensor": {
      "charging": { "name": "正在充电" },
      "paused": { "name": "充电已暂停" },
      "scheduled_paused": { "name": "定时暂停" },
      "smart_tariff_paused": { "name": "智能电价暂停" },
      "problem": { "name": "检测到故障" },
      "online": { "name": "在线状态" },
      "eco_mode": { "name": "环保 / 光伏模式" },
      "dynamic_load_management": { "name": "动态负载均衡" },
      "photovoltaic": { "name": "光伏站点" }
    },
    "button": {
      "start_charge": { "name": "开始充电" },
      "resume_charge": { "name": "恢复充电" },
      "stop_charge": { "name": "暂停充电" }
    },
    "sensor": {
      "power": { "name": "功率" },
      "session_energy": { "name": "本次充电电量" },
      "session_energy_remote": { "name": "本次充电电量 (remoteInfo)" },
      "charging_current_l1": { "name": "充电电流 L1" },
      "charging_current_l2": { "name": "充电电流 L2" },
      "charging_current_l3": { "name": "充电电流 L3" },
      "voltage_l1": { "name": "电压 L1" },
      "voltage_l2": { "name": "电压 L2" },
      "voltage_l3": { "name": "电压 L3" },
      "board_temperature": { "name": "主板温度" },
      "case_temperature": { "name": "外壳温度" },
      "max_charging_current": { "name": "最大充电电流" },
      "status": {
        "name": "状态",
        "state": {
          "standby": "待机中",
          "ev_connected_wait_auth": "车辆已连接，等待授权",
          "charging": "充电中",
          "evse_error": "错误",
          "ev_connected_authorized": "车辆已连接，已授权",
          "ev_connected_wait_power": "车辆已连接，等待供电",
          "preparing": "准备中",
          "finishing": "充电即将完成",
          "reserved": "已预约",
          "scheduled_pause": "定时暂停",
          "smart_tariff_pause": "智能电价暂停"
        }
      },
      "evse_state": {
        "name": "EVSE 状态",
        "state": {
          "standby": "待机中",
          "ev_connected_wait_auth": "车辆已连接，等待授权",
          "charging": "充电中",
          "evse_error": "错误",
          "ev_connected_authorized": "车辆已连接，已授权",
          "ev_connected_wait_power": "车辆已连接，等待供电",
          "preparing": "准备中",
          "finishing": "充电即将完成",
          "reserved": "已预约",
          "scheduled_pause": "定时暂停",
          "smart_tariff_pause": "智能电价暂停"
        }
      },
      "system_error": {
        "name": "系统错误",
        "state": {
          "none": "无故障",
          "fault_rcm": "RCM 故障",
          "fault_rcm_test": "RCM 自检故障",
          "cp_state_e": "控制导引错误（状态 E）",
          "fault_contactor": "接触器故障",
          "cp_state_invalid": "控制导引状态无效",
          "overtemperature": "过温",
          "overcurrent": "过流",
          "fault_pivot": "枢轴故障",
          "triggered_rcbo": "漏电断路器跳闸",
          "evse_not_powered": "充电桩未通电",
          "board_l1_overtemp": "主板 L1 过温"
        }
      },
      "fan_status": { "name": "风扇状态" },
      "available_charge_command": {
        "name": "可用充电指令",
        "state": {
          "stop": "暂停",
          "play": "继续"
        }
      },
      "session_id": { "name": "会话 ID" },
      "session_start": { "name": "开始时间" },
      "session_duration": { "name": "会话时长" },
      "session_user": { "name": "会话用户" },
      "wifi_ssid": { "name": "Wi-Fi 名称" },
      "software_version": { "name": "软件版本" },
      "firmware_version": { "name": "固件版本" },
      "grid_current_l1": { "name": "电网电流 L1" },
      "grid_current_l2": { "name": "电网电流 L2" },
      "grid_current_l3": { "name": "电网电流 L3" },
      "tariff": { "name": "电价" }
    },
    "switch": {
      "charging": { "name": "充电（暂停 / 恢复）" }
    }
  }
}
`,
  },
  {
    id: 'translations/ja.json',
    path: 'custom_components/daze_home/translations/ja.json',
    language: 'json',
    status: 'added',
    summary: 'Traduction japonaise (ja) pour la configuration, les options du panneau et toutes les entités.',
    content: `{
  "config": {
    "step": {
      "user": {
        "title": "Daze に接続",
        "description": "webportal.dazeservice.com の認証情報を入力してください。保存されるのはセッショントークンのみで、パスワードは保存されません。",
        "data": { "email": "メールアドレス", "password": "パスワード" }
      },
      "reauth_confirm": {
        "title": "Daze 再認証",
        "description": "Daze セッションを自動更新できませんでした。パスワードを再入力してください。",
        "data": { "password": "パスワード" }
      }
    },
    "error": {
      "invalid_auth": "メールアドレスまたはパスワードが無効です。",
      "cannot_connect": "Daze サーバーに接続できませんでした。",
      "wrong_account": "別の Daze アカウントの認証情報です。",
      "unknown": "予期しないエラーが発生しました。"
    },
    "abort": {
      "already_configured": "この Daze アカウントは既に設定されています。",
      "reauth_successful": "再認証が完了しました。"
    }
  },
  "options": {
    "step": {
      "init": {
        "title": "Daze・電気料金・パネル設定",
        "description": "更新間隔、カスタム電気料金（固定・ピーク/オフピーク・EDF Tempo）およびダッシュボード設定。",
        "data": {
          "scan_interval": "更新間隔（秒）",
          "tariff_mode": "電気料金の取得元",
          "show_dashboard": "サイドバーパネルを有効化",
          "show_chart": "ライブ電力グラフを表示",
          "show_session_stats": "セッション統計を表示",
          "show_diagnostics": "診断ビューを表示",
          "dashboard_theme": "パネルテーマ",
          "dashboard_language": "デフォルト表示言語"
        },
        "data_description": {
          "scan_interval": "Daze クラウドへの問い合わせ間隔（30〜300秒）。",
          "tariff_mode": "電気料金センサーとコスト試算に使用する料金ソースを選択します。",
          "show_dashboard": "Home Assistant サイドバーに Daze Home を表示します。",
          "show_chart": "直近30分間のリアルタイム電力チャートを表示します。",
          "show_session_stats": "現在のセッション電力量・時間・推定コストを表示します。",
          "show_diagnostics": "パネルに詳細診断タブを表示します。",
          "dashboard_theme": "ライト・ダーク・Home Assistant 自動切替。",
          "dashboard_language": "パネルとカードのデフォルト言語。"
        }
      },
      "tariff_fixed": {
        "title": "固定料金（手動入力）",
        "description": "Daze クラウド API の料金を固定の手動単価に置き換えます。",
        "data": {
          "tariff_currency": "通貨",
          "tariff_fixed_price": "固定単価（kWh あたり）"
        },
        "data_description": {
          "tariff_currency": "料金センサーと履歴コストに表示する通貨。",
          "tariff_fixed_price": "例：一律単価の場合 0.2516。"
        }
      },
      "tariff_tou": {
        "title": "ピーク / オフピーク料金 (HP / HC)",
        "description": "ピーク時間帯 (HP) とオフピーク時間帯 (HC) の単価および適用時間帯（手動入力または Home Assistant ヘルパーエンティティ）を設定します。",
        "data": {
          "tariff_currency": "通貨",
          "tariff_hp_price": "ピーク単価 (HP)",
          "tariff_hc_price": "オフピーク単価 (HC)",
          "tariff_hc_start": "オフピーク開始時刻（手動）",
          "tariff_hc_start_entity": "オフピーク開始 HA エンティティ（任意）",
          "tariff_hc_end": "オフピーク終了時刻（手動）",
          "tariff_hc_end_entity": "オフピーク終了 HA エンティティ（任意）",
          "tariff_hc2_enabled": "第 2 オフピーク時間帯を有効化",
          "tariff_hc2_start": "第 2 オフピーク開始（手動）",
          "tariff_hc2_start_entity": "第 2 開始 HA エンティティ（任意）",
          "tariff_hc2_end": "第 2 オフピーク終了（手動）",
          "tariff_hc2_end_entity": "第 2 終了 HA エンティティ（任意）"
        },
        "data_description": {
          "tariff_currency": "料金センサーと推定コストに使用する通貨。",
          "tariff_hp_price": "オフピーク時間帯以外の 1 kWh あたり単価。",
          "tariff_hc_price": "オフピーク時間帯の割引 1 kWh あたり単価。",
          "tariff_hc_start": "例：22:00（HA エンティティ未設定または利用不可時に使用）。",
          "tariff_hc_start_entity": "例：input_datetime.hc_start。上の手動時刻を上書きして自動化と共有できます。",
          "tariff_hc_end": "例：翌朝 06:00（予備値）。",
          "tariff_hc_end_entity": "例：input_datetime.hc_end。上の手動時刻を上書きします。",
          "tariff_hc2_enabled": "第 2 のオフピーク時間帯がある場合のみ有効化。",
          "tariff_hc2_start": "第 2 時間帯の開始時刻（例：12:30）。",
          "tariff_hc2_start_entity": "第 2 時間帯開始用の任意 HA エンティティ（input_datetime、time、sensor）。",
          "tariff_hc2_end": "第 2 時間帯の終了時刻（例：14:30）。",
          "tariff_hc2_end_entity": "第 2 時間帯終了用の任意 HA エンティティ（input_datetime、time、sensor）。"
        }
      },
      "tariff_tempo": {
        "title": "EDF Tempo 料金",
        "description": "青 / 白 / 赤の日の HP・HC 単価、オフピーク時間帯（手動または HA エンティティ）、およびカラーエンティティを設定します。",
        "data": {
          "tariff_currency": "通貨",
          "tariff_tempo_color_entity": "Tempo カラーエンティティ（任意）",
          "tariff_tempo_default_color": "既定の Tempo カラー",
          "tariff_hc_start": "オフピーク開始時刻（手動）",
          "tariff_hc_start_entity": "オフピーク開始 HA エンティティ（任意）",
          "tariff_hc_end": "オフピーク終了時刻（手動）",
          "tariff_hc_end_entity": "オフピーク終了 HA エンティティ（任意）",
          "tariff_hc2_enabled": "第 2 オフピーク時間帯を有効化",
          "tariff_hc2_start": "第 2 オフピーク開始（手動）",
          "tariff_hc2_start_entity": "第 2 開始 HA エンティティ（任意）",
          "tariff_hc2_end": "第 2 オフピーク終了（手動）",
          "tariff_hc2_end_entity": "第 2 終了 HA エンティティ（任意）",
          "tariff_tempo_blue_hc": "青の日 — オフピーク",
          "tariff_tempo_blue_hp": "青の日 — ピーク",
          "tariff_tempo_white_hc": "白の日 — オフピーク",
          "tariff_tempo_white_hp": "白の日 — ピーク",
          "tariff_tempo_red_hc": "赤の日 — オフピーク",
          "tariff_tempo_red_hp": "赤の日 — ピーク"
        },
        "data_description": {
          "tariff_currency": "料金センサーと推定コストに使用する通貨。",
          "tariff_tempo_color_entity": "例：sensor.rte_tempo_couleur_actuelle（空欄の場合は下の既定色を使用）。",
          "tariff_tempo_default_color": "エンティティ未指定または利用不可時に使用する予備カラー。",
          "tariff_hc_start": "EDF Tempo 標準オフピーク開始：22:00（予備値）。",
          "tariff_hc_start_entity": "例：input_datetime.hc_start（自動化・スクリプトと時刻を共有）。",
          "tariff_hc_end": "EDF Tempo 標準オフピーク終了：06:00（予備値）。",
          "tariff_hc_end_entity": "例：input_datetime.hc_end（自動化・スクリプトと時刻を共有）。",
          "tariff_hc2_enabled": "第 2 オフピーク時間帯を追加する場合に有効化。",
          "tariff_hc2_start": "第 2 時間帯の開始時刻（例：12:30）。",
          "tariff_hc2_start_entity": "第 2 時間帯開始用の任意 HA エンティティ（input_datetime、time、sensor）。",
          "tariff_hc2_end": "第 2 時間帯の終了時刻（例：14:30）。",
          "tariff_hc2_end_entity": "第 2 時間帯終了用の任意 HA エンティティ（input_datetime、time、sensor）。",
          "tariff_tempo_blue_hc": "青の日・オフピーク時の kWh 単価。",
          "tariff_tempo_blue_hp": "青の日・ピーク時の kWh 単価。",
          "tariff_tempo_white_hc": "白の日・オフピーク時の kWh 単価。",
          "tariff_tempo_white_hp": "白の日・ピーク時の kWh 単価。",
          "tariff_tempo_red_hc": "赤の日・オフピーク時の kWh 単価。",
          "tariff_tempo_red_hp": "赤の日・ピーク時の kWh 単価。"
        }
      }
    },
    "error": {
      "invalid_time_range": "開始時刻と終了時刻を同じにすることはできません。"
    }
  },
  "selector": {
    "tariff_mode": {
      "options": {
        "api": "Daze クラウド API（既定）",
        "fixed": "固定料金（手動）",
        "tou": "ピーク / オフピーク (HP / HC)",
        "tempo": "EDF Tempo（青 / 白 / 赤）"
      }
    },
    "tempo_color": {
      "options": {
        "blue": "青",
        "white": "白",
        "red": "赤"
      }
    },
    "dashboard_theme": {
      "options": {
        "auto": "自動（Home Assistant）",
        "dark": "ダーク",
        "light": "ライト"
      }
    },
    "dashboard_language": {
      "options": {
        "auto": "自動（Home Assistant）",
        "fr": "Français",
        "en": "English",
        "it": "Italiano",
        "es": "Español",
        "zh": "简体中文",
        "ja": "日本語"
      }
    }
  },
  "entity": {
    "binary_sensor": {
      "charging": { "name": "充電中" },
      "paused": { "name": "充電一時停止中" },
      "scheduled_paused": { "name": "スケジュール一時停止" },
      "smart_tariff_paused": { "name": "スマート料金一時停止" },
      "problem": { "name": "異常検出" },
      "online": { "name": "接続状態" },
      "eco_mode": { "name": "エコ / 太陽光モード" },
      "dynamic_load_management": { "name": "動的負荷制御" },
      "photovoltaic": { "name": "太陽光発電サイト" }
    },
    "button": {
      "start_charge": { "name": "充電開始" },
      "resume_charge": { "name": "充電再開" },
      "stop_charge": { "name": "充電を一時停止" }
    },
    "sensor": {
      "power": { "name": "電力" },
      "session_energy": { "name": "セッション電力量" },
      "session_energy_remote": { "name": "セッション電力量 (remoteInfo)" },
      "charging_current_l1": { "name": "充電電流 L1" },
      "charging_current_l2": { "name": "充電電流 L2" },
      "charging_current_l3": { "name": "充電電流 L3" },
      "voltage_l1": { "name": "電圧 L1" },
      "voltage_l2": { "name": "電圧 L2" },
      "voltage_l3": { "name": "電圧 L3" },
      "board_temperature": { "name": "基板温度" },
      "case_temperature": { "name": "筐体温度" },
      "max_charging_current": { "name": "最大充電電流" },
      "status": {
        "name": "ステータス",
        "state": {
          "standby": "待機中",
          "ev_connected_wait_auth": "車両接続済み（認証待ち）",
          "charging": "充電中",
          "evse_error": "エラー",
          "ev_connected_authorized": "車両接続済み（認証済み）",
          "ev_connected_wait_power": "車両接続済み（電力待ち）",
          "preparing": "準備中",
          "finishing": "充電終了処理中",
          "reserved": "予約済み",
          "scheduled_pause": "スケジュール一時停止",
          "smart_tariff_pause": "スマート料金一時停止"
        }
      },
      "evse_state": {
        "name": "EVSE 状態",
        "state": {
          "standby": "待機中",
          "ev_connected_wait_auth": "車両接続済み（認証待ち）",
          "charging": "充電中",
          "evse_error": "エラー",
          "ev_connected_authorized": "車両接続済み（認証済み）",
          "ev_connected_wait_power": "車両接続済み（電力待ち）",
          "preparing": "準備中",
          "finishing": "充電終了処理中",
          "reserved": "予約済み",
          "scheduled_pause": "スケジュール一時停止",
          "smart_tariff_pause": "スマート料金一時停止"
        }
      },
      "system_error": {
        "name": "システムエラー",
        "state": {
          "none": "エラーなし",
          "fault_rcm": "RCM 異常",
          "fault_rcm_test": "RCM セルフテスト異常",
          "cp_state_e": "コントロールパイロット異常（状態 E）",
          "fault_contactor": "コンタクタ異常",
          "cp_state_invalid": "コントロールパイロット状態無効",
          "overtemperature": "過熱",
          "overcurrent": "過電流",
          "fault_pivot": "ピボット異常",
          "triggered_rcbo": "漏電ブレーカー作動",
          "evse_not_powered": "充電器に電源なし",
          "board_l1_overtemp": "基板 L1 過熱"
        }
      },
      "fan_status": { "name": "ファン状態" },
      "available_charge_command": {
        "name": "利用可能なコマンド",
        "state": {
          "stop": "一時停止",
          "play": "再開"
        }
      },
      "session_id": { "name": "セッション ID" },
      "session_start": { "name": "開始時刻" },
      "session_duration": { "name": "経過時間" },
      "session_user": { "name": "ユーザー" },
      "wifi_ssid": { "name": "Wi-Fi SSID" },
      "software_version": { "name": "ソフトウェアバージョン" },
      "firmware_version": { "name": "ファームウェアバージョン" },
      "grid_current_l1": { "name": "系統電流 L1" },
      "grid_current_l2": { "name": "系統電流 L2" },
      "grid_current_l3": { "name": "系統電流 L3" },
      "tariff": { "name": "電気料金単価" }
    },
    "switch": {
      "charging": { "name": "充電（一時停止 / 再開）" }
    }
  }
}
`,
  },
];
