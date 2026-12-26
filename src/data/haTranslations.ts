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
        "title": "Daze & dashboard options",
        "description": "Polling interval and sidebar dashboard preferences (no YAML required).",
        "data": {
          "scan_interval": "Scan interval (seconds)",
          "show_dashboard": "Enable sidebar dashboard",
          "show_chart": "Show live power chart",
          "show_session_stats": "Show session statistics",
          "show_diagnostics": "Show diagnostics view",
          "dashboard_theme": "Dashboard theme",
          "dashboard_language": "Default dashboard language"
        }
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
        "title": "Opzioni Daze e plancia",
        "description": "Intervallo di aggiornamento e preferenze del pannello laterale (nessun YAML richiesto).",
        "data": {
          "scan_interval": "Intervallo di scansione (secondi)",
          "show_dashboard": "Abilita pannello laterale",
          "show_chart": "Mostra grafico potenza live",
          "show_session_stats": "Mostra statistiche sessione",
          "show_diagnostics": "Mostra vista diagnostica",
          "dashboard_theme": "Tema pannello",
          "dashboard_language": "Lingua predefinita pannello"
        }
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
        "title": "Opciones de Daze y panel",
        "description": "Intervalo de actualización y preferencias del panel lateral (sin YAML).",
        "data": {
          "scan_interval": "Intervalo de sondeo (segundos)",
          "show_dashboard": "Activar panel lateral",
          "show_chart": "Mostrar gráfico de potencia en vivo",
          "show_session_stats": "Mostrar estadísticas de sesión",
          "show_diagnostics": "Mostrar vista de diagnóstico",
          "dashboard_theme": "Tema del panel",
          "dashboard_language": "Idioma predeterminado del panel"
        }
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
        "title": "Daze 与面板设置",
        "description": "轮询间隔与侧边栏仪表板偏好设置（无需 YAML）。",
        "data": {
          "scan_interval": "刷新间隔（秒）",
          "show_dashboard": "启用侧边栏仪表板",
          "show_chart": "显示实时功率图表",
          "show_session_stats": "显示充电会话统计",
          "show_diagnostics": "显示诊断视图",
          "dashboard_theme": "面板主题",
          "dashboard_language": "面板默认语言"
        }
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
        "title": "Daze とダッシュボードの設定",
        "description": "ポーリング間隔とサイドバーダッシュボードの設定（YAML 不要）。",
        "data": {
          "scan_interval": "更新間隔（秒）",
          "show_dashboard": "サイドバーパネルを有効化",
          "show_chart": "ライブ電力グラフを表示",
          "show_session_stats": "セッション統計を表示",
          "show_diagnostics": "診断ビューを表示",
          "dashboard_theme": "パネルテーマ",
          "dashboard_language": "デフォルト表示言語"
        }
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
