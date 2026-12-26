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
        }
      },
      "tariff_fixed": {
        "title": "Fixed manual tariff",
        "description": "Replaces the energy tariff from the Daze cloud API with a fixed manual price.",
        "data": {
          "tariff_currency": "Currency",
          "tariff_fixed_price": "Fixed price per kWh"
        }
      },
      "tariff_tou": {
        "title": "Peak / Off-Peak tariff (HP / HC)",
        "description": "Define Peak and Off-Peak rates along with daily Off-Peak time windows.",
        "data": {
          "tariff_currency": "Currency",
          "tariff_hp_price": "Peak rate (HP) per kWh",
          "tariff_hc_price": "Off-Peak rate (HC) per kWh",
          "tariff_hc_start": "Off-Peak start time",
          "tariff_hc_end": "Off-Peak end time",
          "tariff_hc2_enabled": "Enable second Off-Peak window",
          "tariff_hc2_start": "Second Off-Peak start",
          "tariff_hc2_end": "Second Off-Peak end"
        }
      },
      "tariff_tempo": {
        "title": "EDF Tempo tariff",
        "description": "Set Blue / White / Red rates for Off-Peak and Peak hours, plus an optional Home Assistant entity for today's color.",
        "data": {
          "tariff_currency": "Currency",
          "tariff_tempo_color_entity": "Tempo color entity (optional, e.g. RTE Tempo)",
          "tariff_tempo_default_color": "Fallback Tempo color",
          "tariff_hc_start": "Off-Peak start time (standard 22:00)",
          "tariff_hc_end": "Off-Peak end time (standard 06:00)",
          "tariff_tempo_blue_hc": "Blue Off-Peak rate (kWh)",
          "tariff_tempo_blue_hp": "Blue Peak rate (kWh)",
          "tariff_tempo_white_hc": "White Off-Peak rate (kWh)",
          "tariff_tempo_white_hp": "White Peak rate (kWh)",
          "tariff_tempo_red_hc": "Red Off-Peak rate (kWh)",
          "tariff_tempo_red_hp": "Red Peak rate (kWh)"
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
      "stop_charge": { "name": "Stop charging" }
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
      "status": { "name": "Status" },
      "evse_state": { "name": "EVSE state" },
      "system_error": { "name": "System error" },
      "fan_status": { "name": "Fan status" },
      "available_charge_command": { "name": "Available charge command" },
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
      "charging": { "name": "Charging" }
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
        }
      },
      "tariff_fixed": {
        "title": "Tariffa fissa manuale",
        "description": "Sostituisce la tariffa dell'API cloud Daze con un prezzo fisso manuale.",
        "data": {
          "tariff_currency": "Valuta",
          "tariff_fixed_price": "Prezzo fisso per kWh"
        }
      },
      "tariff_tou": {
        "title": "Tariffa Bioraria (HP / HC)",
        "description": "Configura i prezzi di punta e fuori punta con le relative fasce orarie.",
        "data": {
          "tariff_currency": "Valuta",
          "tariff_hp_price": "Tariffa ore di punta (HP) / kWh",
          "tariff_hc_price": "Tariffa ore fuori punta (HC) / kWh",
          "tariff_hc_start": "Inizio fascia fuori punta",
          "tariff_hc_end": "Fine fascia fuori punta",
          "tariff_hc2_enabled": "Attiva seconda fascia fuori punta",
          "tariff_hc2_start": "Inizio seconda fascia",
          "tariff_hc2_end": "Fine seconda fascia"
        }
      },
      "tariff_tempo": {
        "title": "Tariffa EDF Tempo",
        "description": "Configura i prezzi Blu / Bianco / Rosso per HP e HC e un'entità opzionale per il colore del giorno.",
        "data": {
          "tariff_currency": "Valuta",
          "tariff_tempo_color_entity": "Entità colore Tempo (opzionale)",
          "tariff_tempo_default_color": "Colore Tempo predefinito",
          "tariff_hc_start": "Inizio fascia fuori punta (22:00)",
          "tariff_hc_end": "Fine fascia fuori punta (06:00)",
          "tariff_tempo_blue_hc": "Blu fuori punta (kWh)",
          "tariff_tempo_blue_hp": "Blu ore di punta (kWh)",
          "tariff_tempo_white_hc": "Bianco fuori punta (kWh)",
          "tariff_tempo_white_hp": "Bianco ore di punta (kWh)",
          "tariff_tempo_red_hc": "Rosso fuori punta (kWh)",
          "tariff_tempo_red_hp": "Rosso ore di punta (kWh)"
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
      "stop_charge": { "name": "Ferma ricarica" }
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
      "status": { "name": "Stato" },
      "evse_state": { "name": "Stato EVSE" },
      "system_error": { "name": "Errore sistema" },
      "fan_status": { "name": "Stato ventola" },
      "available_charge_command": { "name": "Comando disponibile" },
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
      "charging": { "name": "Ricarica" }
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
        }
      },
      "tariff_fixed": {
        "title": "Tarifa fija manual",
        "description": "Sustituye la tarifa de la API de Daze por un precio fijo manual.",
        "data": {
          "tariff_currency": "Moneda",
          "tariff_fixed_price": "Precio fijo por kWh"
        }
      },
      "tariff_tou": {
        "title": "Tarifa Punta / Valle (HP / HC)",
        "description": "Configura los precios de horas punta y horas valle junto con sus franjas horarias.",
        "data": {
          "tariff_currency": "Moneda",
          "tariff_hp_price": "Precio hora punta (HP) / kWh",
          "tariff_hc_price": "Precio hora valle (HC) / kWh",
          "tariff_hc_start": "Inicio de hora valle",
          "tariff_hc_end": "Fin de hora valle",
          "tariff_hc2_enabled": "Activar segunda franja valle",
          "tariff_hc2_start": "Inicio segunda franja",
          "tariff_hc2_end": "Fin segunda franja"
        }
      },
      "tariff_tempo": {
        "title": "Tarifa EDF Tempo",
        "description": "Configura los precios Azul / Blanco / Rojo en HC y HP, además de una entidad opcional para el color del día.",
        "data": {
          "tariff_currency": "Moneda",
          "tariff_tempo_color_entity": "Entidad de color Tempo (opcional)",
          "tariff_tempo_default_color": "Color Tempo predeterminado",
          "tariff_hc_start": "Inicio hora valle (22:00)",
          "tariff_hc_end": "Fin hora valle (06:00)",
          "tariff_tempo_blue_hc": "Azul valle (kWh)",
          "tariff_tempo_blue_hp": "Azul punta (kWh)",
          "tariff_tempo_white_hc": "Blanco valle (kWh)",
          "tariff_tempo_white_hp": "Blanco punta (kWh)",
          "tariff_tempo_red_hc": "Rojo valle (kWh)",
          "tariff_tempo_red_hp": "Rojo punta (kWh)"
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
      "stop_charge": { "name": "Detener carga" }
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
      "status": { "name": "Estado" },
      "evse_state": { "name": "Estado EVSE" },
      "system_error": { "name": "Error del sistema" },
      "fan_status": { "name": "Estado del ventilador" },
      "available_charge_command": { "name": "Comando disponible" },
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
      "charging": { "name": "Carga" }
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
        }
      },
      "tariff_fixed": {
        "title": "固定手动电价",
        "description": "使用手动固定单价替代 Daze 云端 API 返回的电价。",
        "data": {
          "tariff_currency": "货币",
          "tariff_fixed_price": "固定电价（每 kWh）"
        }
      },
      "tariff_tou": {
        "title": "峰谷分时电价 (HP / HC)",
        "description": "设置高峰时段 (HP) 与低谷时段 (HC) 电价及每日低谷时间段。",
        "data": {
          "tariff_currency": "货币",
          "tariff_hp_price": "高峰电价 (HP) / kWh",
          "tariff_hc_price": "低谷电价 (HC) / kWh",
          "tariff_hc_start": "低谷开始时间",
          "tariff_hc_end": "低谷结束时间",
          "tariff_hc2_enabled": "启用第二段低谷时间",
          "tariff_hc2_start": "第二段低谷开始",
          "tariff_hc2_end": "第二段低谷结束"
        }
      },
      "tariff_tempo": {
        "title": "EDF Tempo 电价",
        "description": "设置蓝/白/红日的峰谷电价，并可关联 Home Assistant 中的当日颜色实体。",
        "data": {
          "tariff_currency": "货币",
          "tariff_tempo_color_entity": "Tempo 当日颜色实体（可选）",
          "tariff_tempo_default_color": "默认 Tempo 颜色",
          "tariff_hc_start": "低谷开始时间（标准 22:00）",
          "tariff_hc_end": "低谷结束时间（标准 06:00）",
          "tariff_tempo_blue_hc": "蓝日低谷电价 (kWh)",
          "tariff_tempo_blue_hp": "蓝日高峰电价 (kWh)",
          "tariff_tempo_white_hc": "白日低谷电价 (kWh)",
          "tariff_tempo_white_hp": "白日高峰电价 (kWh)",
          "tariff_tempo_red_hc": "红日低谷电价 (kWh)",
          "tariff_tempo_red_hp": "红日高峰电价 (kWh)"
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
      "stop_charge": { "name": "停止充电" }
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
      "status": { "name": "状态" },
      "evse_state": { "name": "EVSE 状态" },
      "system_error": { "name": "系统错误" },
      "fan_status": { "name": "风扇状态" },
      "available_charge_command": { "name": "可用充电指令" },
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
      "charging": { "name": "充电" }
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
        }
      },
      "tariff_fixed": {
        "title": "固定料金（手動入力）",
        "description": "Daze クラウド API の料金を固定の手動単価に置き換えます。",
        "data": {
          "tariff_currency": "通貨",
          "tariff_fixed_price": "固定単価（kWh あたり）"
        }
      },
      "tariff_tou": {
        "title": "ピーク / オフピーク料金 (HP / HC)",
        "description": "ピーク時間帯 (HP) とオフピーク時間帯 (HC) の単価および適用時間帯を設定します。",
        "data": {
          "tariff_currency": "通貨",
          "tariff_hp_price": "ピーク単価 (HP) / kWh",
          "tariff_hc_price": "オフピーク単価 (HC) / kWh",
          "tariff_hc_start": "オフピーク開始時刻",
          "tariff_hc_end": "オフピーク終了時刻",
          "tariff_hc2_enabled": "第 2 オフピーク時間帯を有効化",
          "tariff_hc2_start": "第 2 オフピーク開始",
          "tariff_hc2_end": "第 2 オフピーク終了"
        }
      },
      "tariff_tempo": {
        "title": "EDF Tempo 料金",
        "description": "青 / 白 / 赤の日の HP・HC 単価と、今日のカラーを取得する任意のエンティティを設定します。",
        "data": {
          "tariff_currency": "通貨",
          "tariff_tempo_color_entity": "Tempo カラーエンティティ（任意）",
          "tariff_tempo_default_color": "既定の Tempo カラー",
          "tariff_hc_start": "オフピーク開始時刻（標準 22:00）",
          "tariff_hc_end": "オフピーク終了時刻（標準 06:00）",
          "tariff_tempo_blue_hc": "青 オフピーク単価 (kWh)",
          "tariff_tempo_blue_hp": "青 ピーク単価 (kWh)",
          "tariff_tempo_white_hc": "白 オフピーク単価 (kWh)",
          "tariff_tempo_white_hp": "白 ピーク単価 (kWh)",
          "tariff_tempo_red_hc": "赤 オフピーク単価 (kWh)",
          "tariff_tempo_red_hp": "赤 ピーク単価 (kWh)"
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
      "stop_charge": { "name": "充電停止" }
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
      "status": { "name": "ステータス" },
      "evse_state": { "name": "EVSE 状態" },
      "system_error": { "name": "システムエラー" },
      "fan_status": { "name": "ファン状態" },
      "available_charge_command": { "name": "利用可能なコマンド" },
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
      "charging": { "name": "充電" }
    }
  }
}
`,
  },
];
