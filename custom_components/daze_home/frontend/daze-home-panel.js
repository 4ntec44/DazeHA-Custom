const POWER_WINDOW_MS = 30 * 60 * 1000;
const POWER_MIN_INTERVAL_MS = 5000;
const POWER_MAX_SAMPLES = 2000;

const DAZE_HOME_I18N = {
  "fr": {
    "overview": "Aperçu",
    "history": "Historique",
    "simulator": "Simulateur",
    "sim_title": "Simulateur de recharge",
    "sim_subtitle": "Estimez la durée et le coût de recharge sur une ou plusieurs bornes selon vos tarifs.",
    "sim_energy_grid": "Énergie à prélever",
    "sim_battery_delta": "batterie",
    "sim_duration": "Durée estimée",
    "sim_planned_cost": "Coût estimé planifié",
    "sim_vs_hp": "vs HP immédiate",
    "sim_savings": "Économie estimée",
    "sim_rate_gap": "d’écart tarifaire",
    "sim_fleet_title": "Simulation multi-bornes",
    "sim_select_all": "Tout le parc",
    "sim_select_active": "Borne active",
    "sim_included": "Incluse",
    "sim_timeline_title": "Frise interactive 24 h (cliquer-glisser pour les HC)",
    "sim_hc_hours": "en Heures Creuses",
    "sim_no_hc": "Aucun créneau HC",
    "sim_preset_ha": "Config actuelle HA",
    "sim_preset_nuit": "EDF HC Nuit (22h–06h)",
    "sim_preset_meridienne": "HC Méridiennes + Nuit",
    "sim_preset_tempo": "EDF Tempo (22h–06h)",
    "sim_preset_fixed": "Tarif fixe",
    "sim_tariff_row": "Tarif (cliquer ou glisser : vert = HC, gris = HP)",
    "sim_plan_row": "Plan de charge simulé",
    "sim_presence": "présence",
    "sim_mode_hc_only": "HC uniquement",
    "sim_mode_hc_only_desc": "Charge uniquement en Heures Creuses",
    "sim_mode_hc_deadline": "HC + départ assuré",
    "sim_mode_hc_deadline_desc": "HC prioritaires, secours HP si besoin",
    "sim_mode_immediate": "Immédiat",
    "sim_mode_immediate_desc": "Charge dès le branchement",
    "sim_mode_paused": "En pause (0 A)",
    "sim_mode_paused_desc": "Charge suspendue (0 A)",
    "sim_tempo_day": "Jour Tempo (06h → 06h)",
    "sim_tempo_blue": "Bleu",
    "sim_tempo_white": "Blanc",
    "sim_tempo_red": "Rouge",
    "sim_allow_red_hp": "Autoriser HP les jours Rouges",
    "sim_vehicle_title": "Véhicule & borne",
    "sim_tariff_title": "Tarifs simulés (TTC/kWh)",
    "sim_battery_cap": "Capacité batterie",
    "sim_soc_now": "Batterie actuelle",
    "sim_soc_target": "Batterie cible",
    "sim_efficiency": "Rendement charge",
    "sim_efficiency_none": "Aucune session enregistrée — valeur initiale",
    "sim_efficiency_based": "Estimé sur",
    "sim_session_sg": "session",
    "sim_session_pl": "sessions",
    "sim_efficiency_avg": "moy.",
    "sim_achieved": "Niveau atteint",
    "sim_end_est": "Fin estimée",
    "sim_dep_optional": "non contraignant",
    "sim_dep_required": "échéance assurée",
    "sim_hint_hc_only": "HC uniquement — secours HP désactivé",
    "sim_hint_hc_deadline": "HC prioritaires — secours HP prêt avant le départ",
    "sim_hint_immediate": "Charge immédiate dès le branchement",
    "sim_hint_paused": "En pause (0 A) — réglages de charge figés",
    "sim_plugin": "Branchement",
    "sim_departure": "Départ",
    "sim_phases": "Installation",
    "sim_mono": "Monophasé",
    "sim_tri": "Triphasé",
    "sim_voltage": "Tension",
    "sim_mode_tariff": "Mode tarifaire",
    "sim_mode_tou": "HP / HC",
    "sim_mode_fixed": "Fixe",
    "sim_mode_tempo": "EDF Tempo",
    "sim_price_fixed": "Prix fixe",
    "sim_price_hc": "Prix HC",
    "sim_price_hp": "Prix HP",
    "sim_hc_slot": "Créneau HC",
    "sim_charge_hc": "Charge HC",
    "sim_charge_hp": "Secours HP",
    "sim_red_blocked": "HP Rouge bloquées",
    "sim_waiting": "Attente / HP",
    "sim_target_ok": "Cible atteinte",
    "sim_shortfall": "Manque",
    "sim_before": "avant",
    "sim_no_charge": "Aucune charge nécessaire",
    "sim_paused_note": "Charge en pause (0 A) · Aucune énergie délivrée",
    "sim_red_blocked_note": "HP Rouge bloquées",
    "sim_col_charger": "Borne",
    "sim_col_power": "Puissance",
    "sim_col_soc": "Batterie",
    "sim_col_window": "Présence",
    "sim_col_duration": "Durée",
    "sim_col_energy": "HC / HP",
    "sim_col_cost": "Coût",
    "sim_col_status": "Statut",
    "sim_fleet_total": "Total du parc simulé",
    "diagnostics": "Diagnostics",
    "info": "Informations",
    "subtitle": "Centre de recharge",
    "live_power": "Puissance en direct",
    "live_power_desc": "Données en temps réel depuis Home Assistant",
    "status_charging": "Charge en cours",
    "status_paused": "Véhicule en pause",
    "status_connected": "Véhicule connecté",
    "status_standby": "En veille",
    "status_error": "Erreur",
    "status_unavailable": "Indisponible",
    "status_completed": "Terminée",
    "status_active": "En cours",
    "fleet_overview": "Parc de bornes",
    "chargers": "Bornes",
    "all_chargers": "Toutes les bornes",
    "total_power": "Puissance totale",
    "active_chargers": "Bornes actives",
    "session_total": "Énergie en cours",
    "tariff": "Tarif énergie",
    "tariff_fixed": "Fixe",
    "tempo_blue": "Bleu",
    "tempo_white": "Blanc",
    "tempo_red": "Rouge",
    "select_charger": "Borne sélectionnée",
    "show_fleet": "Afficher le parc",
    "power": "Puissance",
    "of_limit": "de la limite",
    "session_energy": "Énergie de session",
    "duration": "Durée",
    "estimated_cost": "Coût estimé",
    "charge_power": "Puissance de charge",
    "grid_load": "Charge compteur",
    "charge_limit": "Limite de charge",
    "system_error": "Erreur système",
    "no_error": "Aucune erreur",
    "phases": "Phases",
    "current": "Courant",
    "voltage": "Tension",
    "grid_current": "Courant réseau",
    "last_5m": "30 dernières minutes",
    "charge_control": "Pilotage de la charge",
    "start_charge": "Démarrer",
    "resume_charge": "Reprendre",
    "stop_charge": "Mettre en pause",
    "command_sent": "Commande envoyée",
    "command_unavailable": "Commande indisponible",
    "sending": "Envoi…",
    "socket_status": "État opérationnel de la prise",
    "history_title": "Historique des sessions",
    "history_subtitle": "Relevé automatique depuis le Recorder Home Assistant",
    "history_live_only": "Session active uniquement (Recorder inactif)",
    "history_search": "Rechercher un utilisateur ou un ID…",
    "history_empty": "Aucune session enregistrée sur cette période.",
    "history_loading": "Chargement de l’historique…",
    "days_7": "7 jours",
    "days_30": "30 jours",
    "days_90": "90 jours",
    "sessions_count": "Sessions",
    "total_energy": "Énergie totale",
    "total_cost": "Coût total",
    "avg_duration": "Durée moyenne",
    "col_date": "Date",
    "col_charger": "Borne",
    "col_user": "Utilisateur",
    "col_duration": "Durée",
    "col_energy": "Énergie",
    "col_cost": "Coût estimé",
    "col_status": "Statut",
    "refresh": "Actualiser",
    "unknown_user": "Local / non identifié",
    "diagnostics_title": "Diagnostics avancés",
    "case_temp": "Température boîtier",
    "board_temp": "Température carte",
    "fan": "Ventilateur",
    "wifi": "Wi-Fi",
    "system": "Système",
    "session_id": "ID de session",
    "session_start": "Début de session",
    "session_user": "Utilisateur de session",
    "connected": "Connecté",
    "available": "Disponible",
    "ok": "OK",
    "warning": "Attention",
    "critical": "Critique",
    "eco_mode": "Mode éco",
    "dlm": "Gestion dynamique",
    "solar": "Photovoltaïque",
    "enabled": "Activé",
    "disabled": "Désactivé",
    "info_title": "Informations Daze Home",
    "firmware": "Firmware",
    "software": "Logiciel",
    "integration": "Intégration",
    "preferences_title": "Préférences du panneau",
    "live_chart": "Graphique en direct",
    "session_stats": "Statistiques de session",
    "theme": "Thème",
    "preferences_note": "Modifiez ces préférences dans Paramètres → Appareils et services → Daze Home → Configurer. Aucun YAML requis.",
    "no_entities": "Aucune borne Daze Home détectée. Configurez d’abord votre compte dans Paramètres → Appareils et services.",
    "connecting": "Connexion à Daze Home…",
    "menu": "Menu"
  },
  "en": {
    "overview": "Overview",
    "history": "History",
    "simulator": "Simulator",
    "sim_title": "Charging simulator",
    "sim_subtitle": "Estimate charging time and cost across one or more chargers based on your tariffs.",
    "sim_energy_grid": "Grid energy",
    "sim_battery_delta": "battery",
    "sim_duration": "Estimated duration",
    "sim_planned_cost": "Planned cost",
    "sim_vs_hp": "vs immediate peak",
    "sim_savings": "Estimated savings",
    "sim_rate_gap": "tariff gap",
    "sim_fleet_title": "Multi-charger simulation",
    "sim_select_all": "All chargers",
    "sim_select_active": "Active charger",
    "sim_included": "Included",
    "sim_timeline_title": "Interactive 24h timeline (click-drag for off-peak)",
    "sim_hc_hours": "off-peak",
    "sim_no_hc": "No off-peak slots",
    "sim_preset_ha": "Current HA config",
    "sim_preset_nuit": "Night off-peak (22:00–06:00)",
    "sim_preset_meridienne": "Midday + Night off-peak",
    "sim_preset_tempo": "EDF Tempo (22:00–06:00)",
    "sim_preset_fixed": "Fixed tariff",
    "sim_tariff_row": "Tariff (click or drag: green = off-peak, gray = peak)",
    "sim_plan_row": "Simulated charging plan",
    "sim_presence": "window",
    "sim_mode_hc_only": "Off-peak only",
    "sim_mode_hc_only_desc": "Charge only during off-peak slots",
    "sim_mode_hc_deadline": "Off-peak + deadline",
    "sim_mode_hc_deadline_desc": "Off-peak first, peak fallback if needed",
    "sim_mode_immediate": "Immediate",
    "sim_mode_immediate_desc": "Start charging right away",
    "sim_mode_paused": "Paused (0 A)",
    "sim_mode_paused_desc": "Charging suspended (0 A)",
    "sim_tempo_day": "Tempo day (06:00 → 06:00)",
    "sim_tempo_blue": "Blue",
    "sim_tempo_white": "White",
    "sim_tempo_red": "Red",
    "sim_allow_red_hp": "Allow peak on Red days",
    "sim_vehicle_title": "Vehicle & charger",
    "sim_tariff_title": "Simulated tariffs (incl. tax/kWh)",
    "sim_battery_cap": "Battery capacity",
    "sim_soc_now": "Current battery",
    "sim_soc_target": "Target battery",
    "sim_efficiency": "Charging efficiency",
    "sim_efficiency_none": "No recorded sessions — initial value",
    "sim_efficiency_based": "Estimated from",
    "sim_session_sg": "session",
    "sim_session_pl": "sessions",
    "sim_efficiency_avg": "avg.",
    "sim_achieved": "Achieved level",
    "sim_end_est": "Estimated end",
    "sim_dep_optional": "not constraining",
    "sim_dep_required": "guaranteed deadline",
    "sim_hint_hc_only": "Off-peak only — peak fallback disabled",
    "sim_hint_hc_deadline": "Off-peak first — peak fallback ready before departure",
    "sim_hint_immediate": "Immediate charge upon plug-in",
    "sim_hint_paused": "Paused (0 A) — charging controls suspended",
    "sim_plugin": "Plug-in",
    "sim_departure": "Departure",
    "sim_phases": "Supply",
    "sim_mono": "Single-phase",
    "sim_tri": "Three-phase",
    "sim_voltage": "Voltage",
    "sim_mode_tariff": "Tariff mode",
    "sim_mode_tou": "Off-peak / Peak",
    "sim_mode_fixed": "Fixed",
    "sim_mode_tempo": "EDF Tempo",
    "sim_price_fixed": "Fixed price",
    "sim_price_hc": "Off-peak price",
    "sim_price_hp": "Peak price",
    "sim_hc_slot": "Off-peak slot",
    "sim_charge_hc": "Off-peak charge",
    "sim_charge_hp": "Peak fallback",
    "sim_red_blocked": "Red peak blocked",
    "sim_waiting": "Waiting / Peak",
    "sim_target_ok": "Target reached",
    "sim_shortfall": "Shortfall",
    "sim_before": "before",
    "sim_no_charge": "No charging needed",
    "sim_paused_note": "Charging paused (0 A) · No energy delivered",
    "sim_red_blocked_note": "Red peak blocked",
    "sim_col_charger": "Charger",
    "sim_col_power": "Power",
    "sim_col_soc": "Battery",
    "sim_col_window": "Window",
    "sim_col_duration": "Duration",
    "sim_col_energy": "Off-peak / Peak",
    "sim_col_cost": "Cost",
    "sim_col_status": "Status",
    "sim_fleet_total": "Simulated fleet total",
    "diagnostics": "Diagnostics",
    "info": "Information",
    "subtitle": "Charging Center",
    "live_power": "Live power",
    "live_power_desc": "Real-time telemetry from Home Assistant",
    "status_charging": "Charging active",
    "status_paused": "Paused",
    "status_connected": "Vehicle connected",
    "status_standby": "Standby",
    "status_error": "Error",
    "status_unavailable": "Unavailable",
    "status_completed": "Completed",
    "status_active": "Active",
    "fleet_overview": "Charger fleet",
    "chargers": "Chargers",
    "all_chargers": "All chargers",
    "total_power": "Total power",
    "active_chargers": "Active chargers",
    "session_total": "Active energy",
    "tariff": "Energy tariff",
    "tariff_fixed": "Fixed",
    "tempo_blue": "Blue",
    "tempo_white": "White",
    "tempo_red": "Red",
    "select_charger": "Selected charger",
    "show_fleet": "Show fleet",
    "power": "Power",
    "of_limit": "of limit",
    "session_energy": "Session energy",
    "duration": "Duration",
    "estimated_cost": "Estimated cost",
    "charge_power": "Charging power",
    "grid_load": "Grid load",
    "charge_limit": "Charge limit",
    "system_error": "System error",
    "no_error": "No error",
    "phases": "Phases",
    "current": "Current",
    "voltage": "Voltage",
    "grid_current": "Grid current",
    "last_5m": "Last 30 minutes",
    "charge_control": "Charge control",
    "start_charge": "Start",
    "resume_charge": "Resume",
    "stop_charge": "Pause",
    "command_sent": "Command sent",
    "command_unavailable": "Command unavailable",
    "sending": "Sending…",
    "socket_status": "Socket operating state",
    "history_title": "Charging history",
    "history_subtitle": "Loaded automatically from Home Assistant Recorder",
    "history_live_only": "Active session only (Recorder unavailable)",
    "history_search": "Search user or session ID…",
    "history_empty": "No sessions recorded in this period.",
    "history_loading": "Loading history…",
    "days_7": "7 days",
    "days_30": "30 days",
    "days_90": "90 days",
    "sessions_count": "Sessions",
    "total_energy": "Total energy",
    "total_cost": "Total cost",
    "avg_duration": "Avg. duration",
    "col_date": "Date",
    "col_charger": "Charger",
    "col_user": "User",
    "col_duration": "Duration",
    "col_energy": "Energy",
    "col_cost": "Est. cost",
    "col_status": "Status",
    "refresh": "Refresh",
    "unknown_user": "Local / unidentified",
    "diagnostics_title": "Smart diagnostics",
    "case_temp": "Case temperature",
    "board_temp": "Board temperature",
    "fan": "Fan",
    "wifi": "Wi-Fi",
    "system": "System",
    "session_id": "Session ID",
    "session_start": "Session start",
    "session_user": "Session user",
    "connected": "Connected",
    "available": "Available",
    "ok": "OK",
    "warning": "Warning",
    "critical": "Critical",
    "eco_mode": "Eco mode",
    "dlm": "Load management",
    "solar": "Solar",
    "enabled": "Enabled",
    "disabled": "Disabled",
    "info_title": "Daze Home information",
    "firmware": "Firmware",
    "software": "Software",
    "integration": "Integration",
    "preferences_title": "Panel preferences",
    "live_chart": "Live chart",
    "session_stats": "Session statistics",
    "theme": "Theme",
    "preferences_note": "Change these preferences in Settings → Devices & services → Daze Home → Configure. No YAML required.",
    "no_entities": "No Daze Home chargers detected. Configure your account first in Settings → Devices & services.",
    "connecting": "Connecting to Daze Home…",
    "menu": "Menu"
  },
  "it": {
    "overview": "Panoramica",
    "history": "Cronologia",
    "simulator": "Simulatore",
    "diagnostics": "Diagnostica",
    "info": "Informazioni",
    "subtitle": "Centro di ricarica",
    "live_power": "Potenza in tempo reale",
    "live_power_desc": "Dati live da Home Assistant",
    "status_charging": "Ricarica attiva",
    "status_paused": "In pausa",
    "status_connected": "Auto collegata",
    "status_standby": "In attesa",
    "status_error": "Errore",
    "status_unavailable": "Non disponibile",
    "status_completed": "Completata",
    "status_active": "In corso",
    "fleet_overview": "Parco wallbox",
    "chargers": "Colonnine",
    "all_chargers": "Tutte le wallbox",
    "total_power": "Potenza totale",
    "active_chargers": "Wallbox attive",
    "session_total": "Energia in corso",
    "tariff": "Tariffa energia",
    "tariff_fixed": "Fissa",
    "tempo_blue": "Blu",
    "tempo_white": "Bianco",
    "tempo_red": "Rosso",
    "select_charger": "Wallbox selezionata",
    "show_fleet": "Mostra parco",
    "power": "Potenza",
    "of_limit": "del limite",
    "session_energy": "Energia sessione",
    "duration": "Durata",
    "estimated_cost": "Costo stimato",
    "charge_power": "Potenza ricarica",
    "grid_load": "Carico contatore",
    "charge_limit": "Limite ricarica",
    "system_error": "Errore sistema",
    "no_error": "Nessun errore",
    "phases": "Fasi",
    "current": "Corrente",
    "voltage": "Tensione",
    "grid_current": "Corrente rete",
    "last_5m": "Ultimi 30 minuti",
    "charge_control": "Controllo ricarica",
    "start_charge": "Avvia",
    "resume_charge": "Riprendi",
    "stop_charge": "Pausa",
    "command_sent": "Comando inviato",
    "command_unavailable": "Comando non disponibile",
    "sending": "Invio…",
    "socket_status": "Stato operativo della presa",
    "history_title": "Cronologia sessioni",
    "history_subtitle": "Dati recuperati automaticamente dal Recorder di Home Assistant",
    "history_live_only": "Solo sessione attiva (Recorder non attivo)",
    "history_search": "Cerca utente o ID sessione…",
    "history_empty": "Nessuna sessione registrata in questo periodo.",
    "history_loading": "Caricamento cronologia…",
    "days_7": "7 giorni",
    "days_30": "30 giorni",
    "days_90": "90 giorni",
    "sessions_count": "Sessioni",
    "total_energy": "Energia totale",
    "total_cost": "Costo totale",
    "avg_duration": "Durata media",
    "col_date": "Data",
    "col_charger": "Wallbox",
    "col_user": "Utente",
    "col_duration": "Durata",
    "col_energy": "Energia",
    "col_cost": "Costo stim.",
    "col_status": "Stato",
    "refresh": "Aggiorna",
    "unknown_user": "Locale / non identificato",
    "diagnostics_title": "Diagnostica intelligente",
    "case_temp": "Temperatura case",
    "board_temp": "Temperatura scheda",
    "fan": "Ventola",
    "wifi": "Wi-Fi",
    "system": "Sistema",
    "session_id": "ID sessione",
    "session_start": "Inizio sessione",
    "session_user": "Utente sessione",
    "connected": "Connesso",
    "available": "Disponibile",
    "ok": "OK",
    "warning": "Attenzione",
    "critical": "Critica",
    "eco_mode": "Modalità eco",
    "dlm": "Gestione carichi",
    "solar": "Fotovoltaico",
    "enabled": "Attivo",
    "disabled": "Disattivato",
    "info_title": "Informazioni Daze Home",
    "firmware": "Firmware",
    "software": "Software",
    "integration": "Integrazione",
    "preferences_title": "Preferenze pannello",
    "live_chart": "Grafico live",
    "session_stats": "Statistiche sessione",
    "theme": "Tema",
    "preferences_note": "Modifica queste preferenze in Impostazioni → Dispositivi e servizi → Daze Home → Configura. Nessun YAML richiesto.",
    "no_entities": "Nessuna wallbox Daze Home rilevata. Configura prima il tuo account in Impostazioni → Dispositivi e servizi.",
    "connecting": "Connessione a Daze Home…",
    "menu": "Menu"
  },
  "es": {
    "overview": "Resumen",
    "history": "Historial",
    "simulator": "Simulador",
    "diagnostics": "Diagnósticos",
    "info": "Información",
    "subtitle": "Centro de carga",
    "live_power": "Potencia en tiempo real",
    "live_power_desc": "Datos en directo desde Home Assistant",
    "status_charging": "Carga activa",
    "status_paused": "En pausa",
    "status_connected": "Vehículo conectado",
    "status_standby": "En espera",
    "status_error": "Error",
    "status_unavailable": "No disponible",
    "status_completed": "Completada",
    "status_active": "En curso",
    "fleet_overview": "Flota de cargadores",
    "chargers": "Cargadores",
    "all_chargers": "Todos los cargadores",
    "total_power": "Potencia total",
    "active_chargers": "Cargadores activos",
    "session_total": "Energía en curso",
    "tariff": "Tarifa eléctrica",
    "tariff_fixed": "Fija",
    "tempo_blue": "Azul",
    "tempo_white": "Blanco",
    "tempo_red": "Rojo",
    "select_charger": "Cargador seleccionado",
    "show_fleet": "Ver flota",
    "power": "Potencia",
    "of_limit": "del límite",
    "session_energy": "Energía de sesión",
    "duration": "Duración",
    "estimated_cost": "Costo estimado",
    "charge_power": "Potencia de carga",
    "grid_load": "Carga del contador",
    "charge_limit": "Límite de carga",
    "system_error": "Error del sistema",
    "no_error": "Sin errores",
    "phases": "Fases",
    "current": "Corriente",
    "voltage": "Voltaje",
    "grid_current": "Corriente de red",
    "last_5m": "Últimos 30 minutos",
    "charge_control": "Control de carga",
    "start_charge": "Iniciar",
    "resume_charge": "Reanudar",
    "stop_charge": "Pausar",
    "command_sent": "Comando enviado",
    "command_unavailable": "Comando no disponible",
    "sending": "Enviando…",
    "socket_status": "Estado operativo de la toma",
    "history_title": "Historial de sesiones",
    "history_subtitle": "Obtenido automáticamente del Recorder de Home Assistant",
    "history_live_only": "Solo sesión activa (Recorder inactivo)",
    "history_search": "Buscar usuario o ID de sesión…",
    "history_empty": "No hay sesiones registradas en este periodo.",
    "history_loading": "Cargando historial…",
    "days_7": "7 días",
    "days_30": "30 días",
    "days_90": "90 días",
    "sessions_count": "Sesiones",
    "total_energy": "Energía total",
    "total_cost": "Costo total",
    "avg_duration": "Duración media",
    "col_date": "Fecha",
    "col_charger": "Cargador",
    "col_user": "Usuario",
    "col_duration": "Duración",
    "col_energy": "Energía",
    "col_cost": "Costo est.",
    "col_status": "Estado",
    "refresh": "Actualizar",
    "unknown_user": "Local / sin identificar",
    "diagnostics_title": "Diagnósticos avanzados",
    "case_temp": "Temperatura carcasa",
    "board_temp": "Temperatura placa",
    "fan": "Ventilador",
    "wifi": "Wi-Fi",
    "system": "Sistema",
    "session_id": "ID de sesión",
    "session_start": "Inicio de sesión",
    "session_user": "Usuario de sesión",
    "connected": "Conectado",
    "available": "Disponible",
    "ok": "OK",
    "warning": "Atención",
    "critical": "Crítica",
    "eco_mode": "Modo eco",
    "dlm": "Gestión dinámica",
    "solar": "Fotovoltaica",
    "enabled": "Activado",
    "disabled": "Desactivado",
    "info_title": "Información Daze Home",
    "firmware": "Firmware",
    "software": "Software",
    "integration": "Integración",
    "preferences_title": "Preferencias del panel",
    "live_chart": "Gráfico en vivo",
    "session_stats": "Estadísticas de sesión",
    "theme": "Tema",
    "preferences_note": "Cambia estas preferencias en Ajustes → Dispositivos y servicios → Daze Home → Configurar. No requiere YAML.",
    "no_entities": "No se detectaron cargadores Daze Home. Configura primero tu cuenta en Ajustes → Dispositivos y servicios.",
    "connecting": "Conectando a Daze Home…",
    "menu": "Menú"
  },
  "zh": {
    "overview": "概览",
    "history": "历史记录",
    "simulator": "模拟器",
    "diagnostics": "诊断",
    "info": "信息",
    "subtitle": "充电中心",
    "live_power": "实时功率",
    "live_power_desc": "来自 Home Assistant 的实时数据",
    "status_charging": "充电中",
    "status_paused": "已暂停",
    "status_connected": "车辆已连接",
    "status_standby": "待机中",
    "status_error": "故障",
    "status_unavailable": "不可用",
    "status_completed": "已完成",
    "status_active": "进行中",
    "fleet_overview": "充电桩总览",
    "chargers": "充电桩",
    "all_chargers": "全部充电桩",
    "total_power": "总功率",
    "active_chargers": "运行中",
    "session_total": "当前电量",
    "tariff": "电价",
    "tariff_fixed": "固定",
    "tempo_blue": "蓝",
    "tempo_white": "白",
    "tempo_red": "红",
    "select_charger": "当前选择",
    "show_fleet": "显示全部",
    "power": "功率",
    "of_limit": "上限占比",
    "session_energy": "本次电量",
    "duration": "时长",
    "estimated_cost": "预估费用",
    "charge_power": "充电功率",
    "grid_load": "电表负载",
    "charge_limit": "充电上限",
    "system_error": "系统故障",
    "no_error": "无故障",
    "phases": "相位",
    "current": "电流",
    "voltage": "电压",
    "grid_current": "电网电流",
    "last_5m": "最近 30 分钟",
    "charge_control": "充电控制",
    "start_charge": "开始",
    "resume_charge": "继续",
    "stop_charge": "暂停",
    "command_sent": "指令已发送",
    "command_unavailable": "指令不可用",
    "sending": "发送中…",
    "socket_status": "插座运行状态",
    "history_title": "充电历史",
    "history_subtitle": "自动读取自 Home Assistant Recorder",
    "history_live_only": "仅显示当前会话（Recorder 未启用）",
    "history_search": "搜索用户或会话 ID…",
    "history_empty": "该时间段内无充电记录。",
    "history_loading": "正在加载历史…",
    "days_7": "7 天",
    "days_30": "30 天",
    "days_90": "90 天",
    "sessions_count": "次数",
    "total_energy": "总电量",
    "total_cost": "总费用",
    "avg_duration": "平均时长",
    "col_date": "日期",
    "col_charger": "充电桩",
    "col_user": "用户",
    "col_duration": "时长",
    "col_energy": "电量",
    "col_cost": "预估费用",
    "col_status": "状态",
    "refresh": "刷新",
    "unknown_user": "本地 / 未识别",
    "diagnostics_title": "智能诊断",
    "case_temp": "外壳温度",
    "board_temp": "主板温度",
    "fan": "风扇",
    "wifi": "Wi-Fi",
    "system": "系统",
    "session_id": "会话 ID",
    "session_start": "开始时间",
    "session_user": "会话用户",
    "connected": "已连接",
    "available": "可用",
    "ok": "正常",
    "warning": "警告",
    "critical": "严重",
    "eco_mode": "节能模式",
    "dlm": "动态负载均衡",
    "solar": "光伏协同",
    "enabled": "已启用",
    "disabled": "已禁用",
    "info_title": "Daze Home 信息",
    "firmware": "固件版本",
    "software": "软件版本",
    "integration": "集成标识",
    "preferences_title": "面板偏好",
    "live_chart": "实时图表",
    "session_stats": "会话统计",
    "theme": "主题",
    "preferences_note": "可在 设置 → 设备与服务 → Daze Home → 配置 中修改这些偏好，无需 YAML。",
    "no_entities": "未检测到 Daze Home 充电桩，请先在 设置 → 设备与服务 中配置账户。",
    "connecting": "正在连接 Daze Home…",
    "menu": "菜单"
  },
  "ja": {
    "overview": "概要",
    "history": "履歴",
    "simulator": "シミュレーター",
    "diagnostics": "診断",
    "info": "情報",
    "subtitle": "充電センター",
    "live_power": "リアルタイム電力",
    "live_power_desc": "Home Assistant からのライブデータ",
    "status_charging": "充電中",
    "status_paused": "一時停止",
    "status_connected": "車両接続済み",
    "status_standby": "待機中",
    "status_error": "エラー",
    "status_unavailable": "利用不可",
    "status_completed": "完了",
    "status_active": "進行中",
    "fleet_overview": "充電器一覧",
    "chargers": "充電器",
    "all_chargers": "すべての充電器",
    "total_power": "合計電力",
    "active_chargers": "稼働中",
    "session_total": "現在の電力量",
    "tariff": "電気料金単価",
    "tariff_fixed": "固定",
    "tempo_blue": "青",
    "tempo_white": "白",
    "tempo_red": "赤",
    "select_charger": "選択中の充電器",
    "show_fleet": "一覧を表示",
    "power": "電力",
    "of_limit": "上限比",
    "session_energy": "セッション電力量",
    "duration": "時間",
    "estimated_cost": "推定コスト",
    "charge_power": "充電電力",
    "grid_load": "分電盤負荷",
    "charge_limit": "充電上限",
    "system_error": "システムエラー",
    "no_error": "エラーなし",
    "phases": "相",
    "current": "電流",
    "voltage": "電圧",
    "grid_current": "系統電流",
    "last_5m": "直近 30 分間",
    "charge_control": "充電コントロール",
    "start_charge": "開始",
    "resume_charge": "再開",
    "stop_charge": "一時停止",
    "command_sent": "コマンドを送信しました",
    "command_unavailable": "コマンドを利用できません",
    "sending": "送信中…",
    "socket_status": "ソケット稼働状態",
    "history_title": "充電履歴",
    "history_subtitle": "Home Assistant Recorder から自動取得",
    "history_live_only": "現在のセッションのみ表示（Recorder 無効）",
    "history_search": "ユーザーまたはセッション ID を検索…",
    "history_empty": "この期間のセッション履歴はありません。",
    "history_loading": "履歴を読み込み中…",
    "days_7": "7 日",
    "days_30": "30 日",
    "days_90": "90 日",
    "sessions_count": "回数",
    "total_energy": "合計電力量",
    "total_cost": "合計コスト",
    "avg_duration": "平均時間",
    "col_date": "日時",
    "col_charger": "充電器",
    "col_user": "ユーザー",
    "col_duration": "時間",
    "col_energy": "電力量",
    "col_cost": "推定コスト",
    "col_status": "状態",
    "refresh": "更新",
    "unknown_user": "ローカル / 未識別",
    "diagnostics_title": "スマート診断",
    "case_temp": "筐体温度",
    "board_temp": "基板温度",
    "fan": "ファン",
    "wifi": "Wi-Fi",
    "system": "システム",
    "session_id": "セッション ID",
    "session_start": "開始時刻",
    "session_user": "ユーザー",
    "connected": "接続済み",
    "available": "利用可能",
    "ok": "正常",
    "warning": "注意",
    "critical": "重大",
    "eco_mode": "エコモード",
    "dlm": "動的負荷制御",
    "solar": "太陽光連携",
    "enabled": "有効",
    "disabled": "無効",
    "info_title": "Daze Home 情報",
    "firmware": "ファームウェア",
    "software": "ソフトウェア",
    "integration": "インテグレーション",
    "preferences_title": "パネル設定",
    "live_chart": "ライブグラフ",
    "session_stats": "セッション統計",
    "theme": "テーマ",
    "preferences_note": "これらの設定は「設定 → デバイスとサービス → Daze Home → 設定」から YAML なしで変更できます。",
    "no_entities": "Daze Home の充電器が検出されませんでした。先に「設定 → デバイスとサービス」で設定してください。",
    "connecting": "Daze Home に接続中…",
    "menu": "メニュー"
  }
};
const DAZE_HOME_LANG_KEY = "daze-home-language";
const DAZE_HOME_LANGS = [
  { code: "fr", short: "FR", locale: "fr-FR" },
  { code: "en", short: "EN", locale: "en-GB" },
  { code: "it", short: "IT", locale: "it-IT" },
  { code: "es", short: "ES", locale: "es-ES" },
  { code: "zh", short: "中文", locale: "zh-CN" },
  { code: "ja", short: "日本語", locale: "ja-JP" },
];

const DAZE_HOME_SVG_FALLBACK =
  "<svg viewBox='0 0 64 64' fill='none' xmlns='http://www.w3.org/2000/svg' aria-hidden='true'>" +
  "<rect width='64' height='64' rx='14' fill='#1A3DA8'/>" +
  "<path d='M16 14h19c11 0 17 7 17 18s-6 18-17 18H16v-8h18c6 0 10-4 10-10s-4-10-10-10H16v-8zm0 14h14c2.2 0 4 1.8 4 4s-1.8 4-4 4H16v-8z' fill='#fff'/>" +
  "</svg>";

class DazeHomePanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._hass = null;
    this._panel = null;
    this._unsub = null;
    this._subscribing = false;
    this._data = null;
    this._tab = "overview";
    this._selectedChargerId = null;
    this._historyDays = 30;
    this._historyFilter = "all";
    this._historySearch = "";
    this._historySessions = [];
    this._historySource = "recorder";
    this._historyLoading = false;
    this._historyLoadedOnce = false;
    this._samples = new Map();
    this._powerHistoryLoaded = new Set();
    this._simInitialized = false;
    this._simLoadedFromStore = false;
    this._simSaveTimer = null;
    this._simTariff = null;
    this._simTariffDirty = false;
    this._simByCharger = new Map();
    this._simSelectedIds = new Set();
    this._simDragVal = null;
    this._simPointerUpBound = () => {
      if (this._simDragVal !== null) {
        this._simDragVal = null;
        this._scheduleSaveSimConfig();
        this._render();
      }
    };
    this._busyAction = null;
    this._toast = null;
    this._toastTimer = null;
    this._sampleTimer = null;
    this._langOverride = this._readSavedLang();
    this._themeOverride = null;
    this._narrow = false;
  }

  connectedCallback() {
    this._startSampling();
    this._ensureSubscribed();
    window.addEventListener("pointerup", this._simPointerUpBound);
    this._render();
  }

  disconnectedCallback() {
    window.removeEventListener("pointerup", this._simPointerUpBound);
    if (typeof this._unsub === "function") {
      this._unsub();
      this._unsub = null;
    }
    if (this._sampleTimer) {
      clearInterval(this._sampleTimer);
      this._sampleTimer = null;
    }
    if (this._toastTimer) {
      clearTimeout(this._toastTimer);
      this._toastTimer = null;
    }
    if (this._simSaveTimer) {
      clearTimeout(this._simSaveTimer);
      this._simSaveTimer = null;
    }
  }

  set hass(hass) {
    const prevConn = this._hass?.connection;
    const prevDocked = this._hass?.dockedSidebar;
    this._hass = hass;
    if (prevConn !== hass?.connection) {
      if (typeof this._unsub === "function") {
        this._unsub();
        this._unsub = null;
      }
      this._ensureSubscribed();
    } else if (this.isConnected && (!this._data || prevDocked !== hass?.dockedSidebar)) {
      this._render();
    }
  }

  set narrow(value) {
    const next = Boolean(value);
    if (this._narrow !== next) {
      this._narrow = next;
      if (this.isConnected) {
        this._render();
      }
    }
  }

  set panel(panel) {
    this._panel = panel;
    if (this.isConnected) {
      this._render();
    }
  }

  _readSavedLang() {
    try {
      const saved = localStorage.getItem(DAZE_HOME_LANG_KEY);
      return saved && DAZE_HOME_I18N[saved] ? saved : null;
    } catch {
      return null;
    }
  }

  _saveLang(code) {
    this._langOverride = code;
    try {
      localStorage.setItem(DAZE_HOME_LANG_KEY, code);
    } catch {
      // ignore storage restrictions
    }
    this._render();
  }

  _currentLang() {
    if (this._langOverride && DAZE_HOME_I18N[this._langOverride]) {
      return this._langOverride;
    }
    const optLang = this._data?.options?.language;
    if (optLang && optLang !== "auto" && DAZE_HOME_I18N[optLang]) {
      return optLang;
    }
    const haLang = String(this._hass?.locale?.language || this._hass?.language || "fr")
      .toLowerCase()
      .slice(0, 2);
    return DAZE_HOME_I18N[haLang] ? haLang : "en";
  }

  _locale() {
    const lang = this._currentLang();
    return DAZE_HOME_LANGS.find((l) => l.code === lang)?.locale || "fr-FR";
  }

  _tr(key) {
    const lang = this._currentLang();
    return DAZE_HOME_I18N[lang]?.[key] || DAZE_HOME_I18N.en?.[key] || key;
  }

  _isDark() {
    if (this._themeOverride === "dark") return true;
    if (this._themeOverride === "light") return false;
    const optTheme = this._data?.options?.theme;
    if (optTheme === "dark") return true;
    if (optTheme === "light") return false;
    return Boolean(this._hass?.themes?.darkMode);
  }

  _esc(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  _num(raw) {
    if (raw === null || raw === undefined || raw === "") return null;
    const val = Number(raw);
    return Number.isFinite(val) ? val : null;
  }

  _val(charger, key) {
    return charger?.values?.[key]?.state ?? null;
  }

  _isOn(charger, key) {
    const v = String(this._val(charger, key) ?? "").toLowerCase();
    return v === "on" || v === "true" || v === "1";
  }

  _powerKw(charger) {
    const entry = charger?.values?.power;
    const v = this._num(entry?.state);
    if (v === null) return 0;
    const unit = String(entry?.unit || "kW").toLowerCase();
    return unit === "w" ? v / 1000 : v;
  }

  _limitKw(charger) {
    const amp = this._num(this._val(charger, "max_charging_current"));
    const v1 = this._num(this._val(charger, "voltage_l1")) || 230;
    const v2 = this._num(this._val(charger, "voltage_l2")) || 0;
    const v3 = this._num(this._val(charger, "voltage_l3")) || 0;
    const phases = (v2 > 50 ? 1 : 0) + (v3 > 50 ? 1 : 0) + 1;
    if (amp !== null && amp > 0) {
      return (amp * v1 * phases) / 1000;
    }
    return 7.4;
  }

  _gridKw(charger) {
    const v1 = this._num(this._val(charger, "voltage_l1")) || 230;
    const c1 = this._num(this._val(charger, "grid_current_l1")) || 0;
    const c2 = this._num(this._val(charger, "grid_current_l2")) || 0;
    const c3 = this._num(this._val(charger, "grid_current_l3")) || 0;
    return ((c1 + c2 + c3) * v1) / 1000;
  }

  _sessionKwh(charger) {
    const entry = charger?.values?.session_energy || charger?.values?.session_energy_remote;
    const v = this._num(entry?.state);
    if (v === null) return 0;
    const unit = String(entry?.unit || "kWh").toLowerCase();
    return unit === "wh" ? v / 1000 : v;
  }

  _tariff(charger) {
    const entry = charger?.values?.tariff;
    return {
      price: this._num(entry?.state),
      symbol: entry?.currency_symbol || "€",
      mode: entry?.tariff_mode || null,
      period: entry?.tariff_period || null,
      tempoColor: entry?.tempo_color || null,
      source: entry?.tariff_source || null,
    };
  }

  _tariffTag(tariff) {
    if (!tariff) return "";
    if (!tariff.mode || tariff.mode === "api") {
      return tariff.source === "api" || tariff.mode === "api" ? "API" : "";
    }
    const parts = [];
    if (tariff.mode === "fixed") parts.push(this._tr("tariff_fixed"));
    if (tariff.mode === "tempo" && tariff.tempoColor) {
      const colorMap = {
        blue: this._tr("tempo_blue"),
        white: this._tr("tempo_white"),
        red: this._tr("tempo_red"),
      };
      parts.push(colorMap[tariff.tempoColor] || tariff.tempoColor);
    }
    if (tariff.period === "hc" || tariff.period === "hp") {
      parts.push(tariff.period.toUpperCase());
    }
    return parts.join(" · ");
  }

  _fmt(val, decimals = 2) {
    if (val === null || val === undefined || !Number.isFinite(val)) return "—";
    return val.toLocaleString(this._locale(), {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  _fmtDuration(minutes) {
    const total = this._num(minutes);
    if (total === null || total <= 0) return "—";
    const rounded = Math.round(total);
    const h = Math.floor(rounded / 60);
    const m = rounded % 60;
    return h > 0 ? `${h} h ${String(m).padStart(2, "0")} min` : `${m} min`;
  }

  _statusInfo(charger) {
    const raw = String(this._val(charger, "evse_state") || this._val(charger, "status") || "").toLowerCase();
    const errCode = String(this._val(charger, "system_error") || "none").toLowerCase();
    const hasErr =
      errCode !== "none" &&
      errCode !== "0" &&
      errCode !== "unknown" &&
      errCode !== "unavailable" &&
      errCode !== "";
    if (hasErr || raw.includes("error")) {
      return { key: "error", label: this._tr("status_error"), tone: "danger" };
    }
    if (raw === "charging" || this._isOn(charger, "charging") || this._powerKw(charger) > 0.2) {
      return { key: "charging", label: this._tr("status_charging"), tone: "accent" };
    }
    if (raw.includes("pause") || this._isOn(charger, "paused")) {
      return { key: "paused", label: this._tr("status_paused"), tone: "warn" };
    }
    if (raw.includes("connected") || raw.includes("preparing") || raw.includes("authorized") || raw.includes("wait")) {
      return { key: "connected", label: this._tr("status_connected"), tone: "info" };
    }
    if (raw === "unavailable" || raw === "unknown" || raw === "") {
      return { key: "unavailable", label: this._tr("status_unavailable"), tone: "muted" };
    }
    return { key: "standby", label: this._tr("status_standby"), tone: "muted" };
  }

  _chargers() {
    const list = this._data?.chargers;
    if (Array.isArray(list) && list.length > 0) return list;
    if (this._data?.values && Object.keys(this._data.values).length > 0) {
      return [
        {
          id: "primary",
          name: "Dazebox Home",
          model: "Dazebox Home",
          values: this._data.values,
        },
      ];
    }
    return [];
  }

  _activeCharger(chargers) {
    if (!chargers.length) return null;
    const found = chargers.find((c) => c.id === this._selectedChargerId);
    if (found) return found;
    this._selectedChargerId = chargers[0].id;
    return chargers[0];
  }

  _startSampling() {
    if (this._sampleTimer) return;
    this._sampleTimer = setInterval(() => {
      this._recordSamples();
      if (this._tab === "overview" && this._data) {
        this._render();
      }
    }, 5000);
  }

  _recordSamples() {
    const now = Date.now();
    const cutoff = now - POWER_WINDOW_MS;
    for (const c of this._chargers()) {
      const kw = this._powerKw(c);
      const list = this._samples.get(c.id) || [];
      const last = list[list.length - 1];
      const shouldPush =
        !last ||
        now - last.ts >= POWER_MIN_INTERVAL_MS ||
        (Math.abs(last.kw - kw) >= 0.01 && now - last.ts >= 1000);
      if (shouldPush) {
        list.push({ ts: now, kw });
      }
      const trimmed = list.filter((p) => p.ts >= cutoff).slice(-POWER_MAX_SAMPLES);
      this._samples.set(c.id, trimmed);
    }
  }

  async _loadPowerHistory() {
    if (!this._hass?.callWS) return;
    const now = Date.now();
    const startMs = now - POWER_WINDOW_MS;
    for (const charger of this._chargers()) {
      if (this._powerHistoryLoaded.has(charger.id)) continue;
      const entry = charger?.values?.power;
      const entityId = entry?.entity_id;
      if (!entityId) continue;
      this._powerHistoryLoaded.add(charger.id);
      const unit = String(entry?.unit || "kW").toLowerCase();
      try {
        const res = await this._hass.callWS({
          type: "history/history_during_period",
          start_time: new Date(startMs).toISOString(),
          end_time: new Date(now).toISOString(),
          entity_ids: [entityId],
          minimal_response: true,
          no_attributes: true,
          significant_changes_only: false,
        });
        const items = Array.isArray(res?.[entityId]) ? res[entityId] : [];
        if (!items.length) continue;
        const parsed = [];
        let preWindowLast = null;
        for (const row of items) {
          const rawState = row?.s ?? row?.state;
          const num = this._num(rawState);
          if (num === null) continue;
          const rawTs = row?.lu ?? row?.lc ?? row?.last_updated ?? row?.last_changed;
          const ts = typeof rawTs === "number" ? rawTs * 1000 : Date.parse(rawTs);
          if (!Number.isFinite(ts)) continue;
          const kw = unit === "w" ? num / 1000 : num;
          if (ts < startMs) {
            preWindowLast = { ts: startMs, kw };
          } else {
            parsed.push({ ts, kw });
          }
        }
        const hist = [];
        if (preWindowLast) hist.push(preWindowLast);
        hist.push(...parsed);
        if (!hist.length) continue;
        hist.sort((a, b) => a.ts - b.ts);
        const lastHistTs = hist[hist.length - 1].ts;
        const live = (this._samples.get(charger.id) || []).filter((p) => p.ts > lastHistTs);
        const merged = [...hist, ...live]
          .filter((p) => p.ts >= Date.now() - POWER_WINDOW_MS)
          .slice(-POWER_MAX_SAMPLES);
        this._samples.set(charger.id, merged);
        if (this._tab === "overview") {
          this._render();
        }
      } catch (err) {
        console.debug("Daze Home power history unavailable", err);
      }
    }
  }

  async _ensureSubscribed() {
    if (!this._hass?.connection || this._subscribing || this._unsub) return;
    this._subscribing = true;
    try {
      this._unsub = await this._hass.connection.subscribeMessage(
        (payload) => {
          this._data = payload;
          this._recordSamples();
          this._loadPowerHistory();
          const wasSimInit = this._simInitialized;
          this._ensureSimState();
          if (this._tab !== "simulator" || !wasSimInit) {
            this._render();
          }
          if ((this._tab === "history" || this._tab === "simulator") && !this._historyLoadedOnce) {
            this._loadHistory();
          }
        },
        { type: "daze_home/dashboard_subscribe" }
      );
    } catch (err) {
      console.error("Daze Home subscription failed", err);
    } finally {
      this._subscribing = false;
    }
  }

  async _sendAction(chargerId, action) {
    if (!this._hass?.callWS || this._busyAction) return;
    this._busyAction = `${chargerId}:${action}`;
    this._render();
    try {
      await this._hass.callWS({
        type: "daze_home/dashboard_action",
        charger_id: chargerId,
        action,
      });
      this._showToast(this._tr("command_sent"), "ok");
    } catch (err) {
      console.error("Daze Home charge action failed", err);
      this._showToast(this._tr("command_unavailable"), "danger");
    } finally {
      this._busyAction = null;
      this._render();
    }
  }

  async _loadHistory() {
    if (!this._hass?.callWS) return;
    this._historyLoading = true;
    this._render();
    try {
      const res = await this._hass.callWS({
        type: "daze_home/dashboard_history",
        charger_id: this._historyFilter,
        days: this._historyDays,
      });
      this._historySessions = Array.isArray(res?.sessions) ? res.sessions : [];
      this._historySource = res?.source || "recorder";
      this._historyLoadedOnce = true;
    } catch (err) {
      console.error("Daze Home history load failed", err);
      this._historySessions = [];
    } finally {
      this._historyLoading = false;
      this._render();
    }
  }

  _showToast(msg, tone) {
    this._toast = { msg, tone };
    if (this._toastTimer) clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this._toast = null;
      this._render();
    }, 2600);
  }

  _version() {
    return this._panel?.config?.version || this._data?.version || "1.3.17";
  }

  _renderSparkline(charger) {
    const now = Date.now();
    const windowStart = now - POWER_WINDOW_MS;
    const raw = (this._samples.get(charger.id) || []).filter((p) => p.ts >= windowStart);
    const curKw = this._powerKw(charger);
    const maxKw = Math.max(this._limitKw(charger), 3.7, curKw, ...raw.map((p) => p.kw));
    const width = 460;
    const height = 108;
    const pad = 10;
    const basePts = raw.length ? raw.slice() : [{ ts: now, kw: curKw }];
    if (now - basePts[basePts.length - 1].ts > 500) {
      basePts.push({ ts: now, kw: basePts[basePts.length - 1].kw });
    }
    if (basePts.length === 1) {
      basePts.unshift({ ts: Math.max(windowStart, now - 5000), kw: basePts[0].kw });
    }
    const pts = [];
    for (let i = 0; i < basePts.length; i++) {
      const p = basePts[i];
      if (i > 0 && p.ts - basePts[i - 1].ts > 15000 && Math.abs(p.kw - basePts[i - 1].kw) > 0.005) {
        pts.push({ ts: p.ts, kw: basePts[i - 1].kw });
      }
      pts.push(p);
    }
    const spanX = width - pad * 2;
    const xOf = (ts) =>
      pad + Math.max(0, Math.min(1, (ts - windowStart) / POWER_WINDOW_MS)) * spanX;
    const coords = pts.map((p) => {
      const x = xOf(p.ts);
      const y = height - pad - (Math.min(p.kw, maxKw) / maxKw) * (height - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const firstX = xOf(pts[0].ts).toFixed(1);
    const lastX = xOf(pts[pts.length - 1].ts).toFixed(1);
    const areaCoords = `${firstX},${height - pad} ${coords.join(" ")} ${lastX},${height - pad}`;
    return `
      <svg class="sparkline" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="dzGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        <line x1="${pad}" y1="${height - pad}" x2="${width - pad}" y2="${height - pad}" stroke="var(--border)" stroke-width="1"/>
        <polygon points="${areaCoords}" fill="url(#dzGrad)"/>
        <polyline points="${coords.join(" ")}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `;
  }

  _renderGauge(powerKw, limitKw, tone = "accent", size = "md") {
    const ratio = limitKw > 0 ? Math.max(0, Math.min(1, powerKw / limitKw)) : 0;
    const r = 56;
    const circ = 2 * Math.PI * r;
    const arc = circ * 0.7;
    const dash = arc * ratio;
    const pct = Math.round(ratio * 100);
    const strokeCls = `tone-stroke-${tone || "accent"}`;
    const isFleet = size === "fleet";
    const strokeW = isFleet ? 10 : 12;
    const vb = isFleet ? "10 10 130 108" : "0 0 150 134";
    return `
      <div class="gauge-wrap ${isFleet ? "gauge-fleet" : ""}">
        <svg viewBox="${vb}" class="gauge-svg" aria-hidden="true">
          <circle cx="75" cy="75" r="${r}" fill="none" stroke="var(--track)" stroke-width="${strokeW}"
            stroke-linecap="round" stroke-dasharray="${arc.toFixed(2)} ${circ.toFixed(2)}" transform="rotate(144 75 75)"/>
          ${
            ratio > 0.005
              ? `<circle cx="75" cy="75" r="${r}" fill="none" class="${strokeCls}" stroke-width="${strokeW}"
                  stroke-linecap="round" stroke-dasharray="${dash.toFixed(2)} ${circ.toFixed(2)}" transform="rotate(144 75 75)"/>`
              : ""
          }
        </svg>
        <div class="gauge-center">
          <div class="gauge-val">${this._fmt(powerKw, 2)}</div>
          <div class="gauge-unit">${isFleet ? "kW" : `kW · ${pct}%`}</div>
        </div>
      </div>
    `;
  }

  _renderFleetCards(chargers, activeId) {
    const totalPower = chargers.reduce((acc, c) => acc + this._powerKw(c), 0);
    const activeCount = chargers.filter((c) => this._statusInfo(c).key === "charging").length;
    const totalEnergy = chargers.reduce((acc, c) => acc + this._sessionKwh(c), 0);
    const refTariff = this._tariff(chargers[0]);

    const summaryBar =
      chargers.length > 1
        ? `
      <div class="fleet-summary">
        <div class="kpi"><span class="kpi-lbl">${this._esc(this._tr("total_power"))}</span><span class="kpi-val">${this._fmt(totalPower, 2)} <small>kW</small></span></div>
        <div class="kpi"><span class="kpi-lbl">${this._esc(this._tr("active_chargers"))}</span><span class="kpi-val">${activeCount} <small>/ ${chargers.length}</small></span></div>
        <div class="kpi"><span class="kpi-lbl">${this._esc(this._tr("session_total"))}</span><span class="kpi-val">${this._fmt(totalEnergy, 2)} <small>kWh</small></span></div>
        <div class="kpi"><span class="kpi-lbl">${this._esc(this._tr("tariff"))}${this._tariffTag(refTariff) ? ` (${this._esc(this._tariffTag(refTariff))})` : ""}</span><span class="kpi-val">${refTariff.price !== null ? this._fmt(refTariff.price, 4) : "—"} <small>${this._esc(refTariff.symbol)}/kWh</small></span></div>
      </div>`
        : "";

    const cards = chargers
      .map((c) => {
        const st = this._statusInfo(c);
        const kw = this._powerKw(c);
        const lim = this._limitKw(c);
        const pct = lim > 0 ? Math.min(100, Math.round((kw / lim) * 100)) : 0;
        const kwh = this._sessionKwh(c);
        const selected = c.id === activeId;
        const availCmd = String(this._val(c, "available_charge_command") ?? "");
        const canResume = st.key === "paused" || availCmd === "3";
        const busyPrefix = `${c.id}:`;
        const isBusy = Boolean(this._busyAction && this._busyAction.startsWith(busyPrefix));
        return `
        <div class="charger-card-wrap">
          <article class="charger-card ${selected ? "selected" : ""}" data-select-charger="${this._esc(c.id)}">
            <div class="cc-head">
              <div class="cc-name">${this._esc(c.name)}</div>
              <div class="cc-meta">${this._esc(c.model || "Dazebox Home")}</div>
            </div>
            <span class="cc-badge tone-${st.tone}">${this._esc(st.label)}</span>
            <div class="cc-gauge">${this._renderGauge(kw, lim, st.tone, "fleet")}</div>
            <span class="cc-stat">${this._fmt(kwh, 2)} kWh · ${pct}%</span>
            <div class="cc-actions">
              <button type="button" class="btn btn-primary btn-xs" data-action="${canResume ? "resume" : "start"}" data-charger="${this._esc(c.id)}" ${isBusy ? "disabled" : ""}>
                ${this._esc(canResume ? this._tr("resume_charge") : this._tr("start_charge"))}
              </button>
              <button type="button" class="btn btn-ghost btn-xs" data-action="stop" data-charger="${this._esc(c.id)}" ${isBusy ? "disabled" : ""}>
                ${this._esc(this._tr("stop_charge"))}
              </button>
            </div>
          </article>
        </div>`;
      })
      .join("");

    return `
      <section class="section-block">
        <div class="section-head">
          <h2>${this._esc(this._tr("fleet_overview"))}</h2>
          <span class="muted-sm">${chargers.length} ${this._esc(this._tr("chargers").toLowerCase())}</span>
        </div>
        ${summaryBar}
        <div class="fleet-grid">${cards}</div>
      </section>
    `;
  }

  _renderOverviewTab(charger) {
    const st = this._statusInfo(charger);
    const kw = this._powerKw(charger);
    const lim = this._limitKw(charger);
    const kwh = this._sessionKwh(charger);
    const grid = this._gridKw(charger);
    const dur = this._val(charger, "session_duration");
    const tariff = this._tariff(charger);
    const cost = tariff.price !== null ? kwh * tariff.price : null;
    const errRaw = this._val(charger, "system_error");
    const errText =
      !errRaw || errRaw === "none" || errRaw === "0" || errRaw === "unknown"
        ? this._tr("no_error")
        : String(errRaw);
    const availCmd = String(this._val(charger, "available_charge_command") ?? "");
    const canResume = st.key === "paused" || availCmd === "3";
    const showChart = this._data?.options?.show_chart !== false;
    const showStats = this._data?.options?.show_session_stats !== false;

    const c1 = this._num(this._val(charger, "charging_current_l1"));
    const c2 = this._num(this._val(charger, "charging_current_l2"));
    const c3 = this._num(this._val(charger, "charging_current_l3"));
    const gc1 = this._num(this._val(charger, "grid_current_l1"));
    const gc2 = this._num(this._val(charger, "grid_current_l2"));
    const gc3 = this._num(this._val(charger, "grid_current_l3"));
    const v1 = this._num(this._val(charger, "voltage_l1"));
    const v2 = this._num(this._val(charger, "voltage_l2"));
    const v3 = this._num(this._val(charger, "voltage_l3"));

    const tariffTag = this._tariffTag(tariff);

    return `
      <section class="hero-card">
        <div class="hero-main">
          <div class="hero-kicker tone-${st.tone}">${this._esc(charger.name)} · ${this._esc(st.label)}</div>
          <h2 class="hero-title">${this._esc(this._tr("live_power"))}</h2>
          <p class="hero-sub">${this._esc(this._tr("live_power_desc"))}</p>
          <div class="hero-metrics">
            ${
              showStats
                ? `
            <div><span class="lbl">${this._esc(this._tr("session_energy"))}</span><span class="num">${this._fmt(kwh, 2)} <small>kWh</small></span></div>
            <div><span class="lbl">${this._esc(this._tr("duration"))}</span><span class="num">${this._esc(this._fmtDuration(dur))}</span></div>
            <div><span class="lbl">${this._esc(this._tr("estimated_cost"))}</span><span class="num">${cost !== null ? this._fmt(cost, 2) : "—"} <small>${this._esc(tariff.symbol)}</small></span></div>`
                : ""
            }
            <div><span class="lbl">${this._esc(this._tr("tariff"))}${tariffTag ? ` (${this._esc(tariffTag)})` : ""}</span><span class="num">${tariff.price !== null ? this._fmt(tariff.price, 4) : "—"} <small>${this._esc(tariff.symbol)}/kWh</small></span></div>
          </div>
          <div class="hero-actions">
            <button type="button" class="btn btn-primary" data-action="${canResume ? "resume" : "start"}" data-charger="${this._esc(charger.id)}" ${this._busyAction ? "disabled" : ""}>
              ${this._esc(canResume ? this._tr("resume_charge") : this._tr("start_charge"))}
            </button>
            <button type="button" class="btn btn-ghost" data-action="stop" data-charger="${this._esc(charger.id)}" ${this._busyAction ? "disabled" : ""}>
              ${this._esc(this._tr("stop_charge"))}
            </button>
          </div>
        </div>
        <div class="hero-gauge">${this._renderGauge(kw, lim, st.tone, "md")}</div>
      </section>

      <div class="kpi-grid">
        <div class="stat-card"><span class="lbl">${this._esc(this._tr("charge_power"))}</span><span class="stat-val">${this._fmt(kw, 2)} <small>kW</small></span></div>
        <div class="stat-card"><span class="lbl">${this._esc(this._tr("grid_load"))}</span><span class="stat-val">${this._fmt(grid, 2)} <small>kW</small></span></div>
        <div class="stat-card"><span class="lbl">${this._esc(this._tr("charge_limit"))}</span><span class="stat-val">${this._fmt(lim, 2)} <small>kW</small></span></div>
        <div class="stat-card"><span class="lbl">${this._esc(this._tr("system_error"))}</span><span class="stat-val text-sm">${this._esc(errText)}</span></div>
      </div>

      <div class="split-grid">
        ${
          showChart
            ? `
        <section class="panel-card">
          <div class="section-head">
            <h3>${this._esc(this._tr("live_power"))}</h3>
            <span class="muted-sm">${this._esc(this._tr("last_5m"))}</span>
          </div>
          ${this._renderSparkline(charger)}
        </section>`
            : ""
        }
        <section class="panel-card">
          <div class="section-head">
            <h3>${this._esc(this._tr("phases"))}</h3>
            <span class="muted-sm">${this._esc(this._tr("current"))} / ${this._esc(this._tr("voltage"))}</span>
          </div>
          <div class="kv-list">
            <div class="kv-row"><span>L1</span><span class="mono">${this._fmt(c1, 1)} A · ${this._fmt(v1, 0)} V</span></div>
            <div class="kv-row"><span>L2</span><span class="mono">${this._fmt(c2, 1)} A · ${this._fmt(v2, 0)} V</span></div>
            <div class="kv-row"><span>L3</span><span class="mono">${this._fmt(c3, 1)} A · ${this._fmt(v3, 0)} V</span></div>
            <div class="kv-row"><span>${this._esc(this._tr("grid_current"))}</span><span class="mono">${this._fmt(gc1, 1)} / ${this._fmt(gc2, 1)} / ${this._fmt(gc3, 1)} A</span></div>
          </div>
        </section>
      </div>
    `;
  }

  _renderHistoryTab(chargers) {
    const query = this._historySearch.trim().toLowerCase();
    const filtered = this._historySessions.filter((s) => {
      if (this._historyFilter !== "all" && s.charger_id !== this._historyFilter) return false;
      if (!query) return true;
      return (
        String(s.user || "").toLowerCase().includes(query) ||
        String(s.session_id || "").toLowerCase().includes(query) ||
        String(s.charger_name || "").toLowerCase().includes(query)
      );
    });

    const totalEnergy = filtered.reduce((acc, s) => acc + (Number(s.energy_kwh) || 0), 0);
    const totalCost = filtered.reduce((acc, s) => acc + (Number(s.estimated_cost) || 0), 0);
    const avgDur =
      filtered.length > 0
        ? filtered.reduce((acc, s) => acc + (Number(s.duration_min) || 0), 0) / filtered.length
        : 0;
    const currency = filtered[0]?.currency_symbol || "€";

    const rows = filtered
      .map((s) => {
        const dt = s.start_time ? new Date(s.start_time) : null;
        const dateStr =
          dt && !Number.isNaN(dt.getTime())
            ? dt.toLocaleString(this._locale(), { dateStyle: "short", timeStyle: "short" })
            : "—";
        const isActive = s.status === "active";
        return `
        <tr>
          <td class="mono">${this._esc(dateStr)}</td>
          <td>${this._esc(s.charger_name || "Dazebox")}</td>
          <td class="muted">${this._esc(s.user || this._tr("unknown_user"))}</td>
          <td class="mono right">${this._esc(this._fmtDuration(s.duration_min))}</td>
          <td class="mono right">${this._fmt(Number(s.energy_kwh) || 0, 2)} kWh</td>
          <td class="mono right">${
            s.estimated_cost !== null && s.estimated_cost !== undefined
              ? `${this._fmt(Number(s.estimated_cost), 2)} ${this._esc(s.currency_symbol || currency)}`
              : "—"
          }</td>
          <td class="right ${isActive ? "tone-accent" : "muted"}">${this._esc(
            isActive ? this._tr("status_active") : this._tr("status_completed")
          )}</td>
        </tr>`;
      })
      .join("");

    const chargerOptions = [
      `<option value="all" ${this._historyFilter === "all" ? "selected" : ""}>${this._esc(
        this._tr("all_chargers")
      )}</option>`,
      ...chargers.map(
        (c) =>
          `<option value="${this._esc(c.id)}" ${
            this._historyFilter === c.id ? "selected" : ""
          }>${this._esc(c.name)}</option>`
      ),
    ].join("");

    return `
      <section class="panel-card">
        <div class="section-head wrap">
          <div>
            <h3>${this._esc(this._tr("history_title"))}</h3>
            <div class="muted-sm">${this._esc(
              this._historySource === "live_only"
                ? this._tr("history_live_only")
                : this._tr("history_subtitle")
            )}</div>
          </div>
          <div class="toolbar">
            <div class="seg">
              ${[7, 30, 90]
                .map(
                  (d) =>
                    `<button type="button" class="seg-btn ${
                      this._historyDays === d ? "active" : ""
                    }" data-days="${d}">${this._esc(this._tr(`days_${d}`))}</button>`
                )
                .join("")}
            </div>
            ${
              chargers.length > 1
                ? `<select class="select" id="history-charger-filter">${chargerOptions}</select>`
                : ""
            }
            <button type="button" class="btn btn-ghost btn-xs" id="refresh-history">${this._esc(
              this._tr("refresh")
            )}</button>
          </div>
        </div>

        <div class="kpi-grid compact">
          <div class="stat-card"><span class="lbl">${this._esc(this._tr("sessions_count"))}</span><span class="stat-val">${filtered.length}</span></div>
          <div class="stat-card"><span class="lbl">${this._esc(this._tr("total_energy"))}</span><span class="stat-val">${this._fmt(totalEnergy, 2)} <small>kWh</small></span></div>
          <div class="stat-card"><span class="lbl">${this._esc(this._tr("total_cost"))}</span><span class="stat-val">${this._fmt(totalCost, 2)} <small>${this._esc(currency)}</small></span></div>
          <div class="stat-card"><span class="lbl">${this._esc(this._tr("avg_duration"))}</span><span class="stat-val">${this._esc(this._fmtDuration(avgDur))}</span></div>
        </div>

        <input type="search" class="search" id="history-search" placeholder="${this._esc(
          this._tr("history_search")
        )}" value="${this._esc(this._historySearch)}" />

        ${
          this._historyLoading
            ? `<div class="empty">${this._esc(this._tr("history_loading"))}</div>`
            : filtered.length === 0
              ? `<div class="empty">${this._esc(this._tr("history_empty"))}</div>`
              : `
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>${this._esc(this._tr("col_date"))}</th>
                  <th>${this._esc(this._tr("col_charger"))}</th>
                  <th>${this._esc(this._tr("col_user"))}</th>
                  <th class="right">${this._esc(this._tr("col_duration"))}</th>
                  <th class="right">${this._esc(this._tr("col_energy"))}</th>
                  <th class="right">${this._esc(this._tr("col_cost"))}</th>
                  <th class="right">${this._esc(this._tr("col_status"))}</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>`
        }
      </section>
    `;
  }

  _renderDiagnosticsTab(charger) {
    const rows = [
      [
        this._tr("case_temp"),
        this._val(charger, "case_temperature") !== null
          ? `${this._fmt(this._num(this._val(charger, "case_temperature")), 1)} °C`
          : "—",
      ],
      [
        this._tr("board_temp"),
        this._val(charger, "board_temperature") !== null
          ? `${this._fmt(this._num(this._val(charger, "board_temperature")), 1)} °C`
          : "—",
      ],
      [this._tr("fan"), this._val(charger, "fan_status") || "—"],
      [
        this._tr("wifi"),
        this._val(charger, "wifi_ssid") || (this._isOn(charger, "online") ? this._tr("connected") : "—"),
      ],
      [
        this._tr("system"),
        !this._val(charger, "system_error") || this._val(charger, "system_error") === "none"
          ? this._tr("no_error")
          : this._val(charger, "system_error"),
      ],
      [
        this._tr("grid_current"),
        `${this._fmt(this._num(this._val(charger, "grid_current_l1")), 1)} / ${this._fmt(
          this._num(this._val(charger, "grid_current_l2")),
          1
        )} / ${this._fmt(this._num(this._val(charger, "grid_current_l3")), 1)} A`,
      ],
      [this._tr("session_id"), this._val(charger, "session_id") || "—"],
      [this._tr("session_user"), this._val(charger, "session_user") || "—"],
    ];
    return `
      <section class="panel-card">
        <div class="section-head">
          <h3>${this._esc(this._tr("diagnostics_title"))}</h3>
          <span class="muted-sm">${this._esc(charger.name)}</span>
        </div>
        <div class="kv-list">
          ${rows
            .map(
              ([k, v]) =>
                `<div class="kv-row"><span>${this._esc(k)}</span><span class="mono">${this._esc(v)}</span></div>`
            )
            .join("")}
        </div>
      </section>
    `;
  }

  _renderInfoTab(charger) {
    const tariff = this._tariff(charger);
    const opts = this._data?.options || {};
    return `
      <div class="split-grid">
        <section class="panel-card">
          <div class="section-head"><h3>${this._esc(this._tr("info_title"))}</h3></div>
          <div class="kv-list">
            <div class="kv-row"><span>${this._esc(this._tr("tariff"))}</span><span class="mono">${
              tariff.price !== null
                ? `${this._fmt(tariff.price, 4)} ${this._esc(tariff.symbol)}/kWh${this._tariffTag(tariff) ? ` (${this._esc(this._tariffTag(tariff))})` : ""}`
                : "—"
            }</span></div>
            <div class="kv-row"><span>${this._esc(this._tr("firmware"))}</span><span class="mono">${this._esc(
              this._val(charger, "firmware_version") || "—"
            )}</span></div>
            <div class="kv-row"><span>${this._esc(this._tr("software"))}</span><span class="mono">${this._esc(
              this._val(charger, "software_version") || charger.sw_version || "—"
            )}</span></div>
            <div class="kv-row"><span>${this._esc(this._tr("eco_mode"))}</span><span>${this._esc(
              this._isOn(charger, "eco_mode") ? this._tr("enabled") : this._tr("disabled")
            )}</span></div>
            <div class="kv-row"><span>${this._esc(this._tr("dlm"))}</span><span>${this._esc(
              this._isOn(charger, "dynamic_load_management")
                ? this._tr("enabled")
                : this._tr("disabled")
            )}</span></div>
            <div class="kv-row"><span>${this._esc(this._tr("solar"))}</span><span>${this._esc(
              this._isOn(charger, "photovoltaic") ? this._tr("enabled") : this._tr("disabled")
            )}</span></div>
            <div class="kv-row"><span>${this._esc(this._tr("integration"))}</span><span class="mono">daze_home · v${this._esc(
              this._version()
            )}</span></div>
          </div>
        </section>
        <section class="panel-card">
          <div class="section-head"><h3>${this._esc(this._tr("preferences_title"))}</h3></div>
          <div class="kv-list">
            <div class="kv-row"><span>${this._esc(this._tr("live_chart"))}</span><span>${this._esc(
              opts.show_chart !== false ? this._tr("enabled") : this._tr("disabled")
            )}</span></div>
            <div class="kv-row"><span>${this._esc(this._tr("session_stats"))}</span><span>${this._esc(
              opts.show_session_stats !== false ? this._tr("enabled") : this._tr("disabled")
            )}</span></div>
            <div class="kv-row"><span>${this._esc(this._tr("theme"))}</span><span class="mono">${this._esc(
              opts.theme || "auto"
            )}</span></div>
          </div>
          <p class="note">${this._esc(this._tr("preferences_note"))}</p>
        </section>
      </div>
    `;
  }

  _timeToSlot(hhmm) {
    const parts = String(hhmm || "00:00").split(":");
    const h = Math.max(0, Math.min(23, Number(parts[0]) || 0));
    const m = Math.max(0, Math.min(59, Number(parts[1]) || 0));
    return (h * 2 + (m >= 30 ? 1 : 0)) % 48;
  }

  _slotToTime(slotIdx) {
    const idx = ((slotIdx % 48) + 48) % 48;
    const h = Math.floor(idx / 2);
    const m = idx % 2 === 0 ? "00" : "30";
    return `${String(h).padStart(2, "0")}:${m}`;
  }

  _makeHcSlots(ranges) {
    const slots = new Array(48).fill(false);
    for (const [start, end] of ranges) {
      if (start === end) continue;
      if (start < end) {
        for (let i = start; i < end; i++) slots[i % 48] = true;
      } else {
        for (let i = start; i < 48; i++) slots[i] = true;
        for (let i = 0; i < end; i++) slots[i] = true;
      }
    }
    return slots;
  }

  _hcSlotsFromConfig(tc) {
    const ranges = [[this._timeToSlot(tc.hc_start || "22:00"), this._timeToSlot(tc.hc_end || "06:00")]];
    if (tc.hc2_enabled) {
      ranges.push([this._timeToSlot(tc.hc2_start || "12:30"), this._timeToSlot(tc.hc2_end || "14:30")]);
    }
    return this._makeHcSlots(ranges);
  }

  _deriveHcWindows(slots) {
    const res = [];
    let i = 0;
    while (i < 48) {
      if (!slots[i]) {
        i++;
        continue;
      }
      const start = i;
      while (i < 48 && slots[i]) i++;
      res.push({ start, end: i % 48 });
    }
    if (res.length > 1 && res[0].start === 0 && res[res.length - 1].end === 0) {
      res[res.length - 1].end = res[0].end;
      res.shift();
    }
    return res.map((w) => `${this._slotToTime(w.start)}–${this._slotToTime(w.end)}`);
  }

  _buildSimTariffFromHA() {
    const chargers = this._chargers();
    const tc = this._data?.tariff_config;
    const activeTariff = chargers[0]
      ? this._tariff(chargers[0])
      : { price: 0.2016, symbol: "€", mode: "tou", tempoColor: "blue" };
    const cfg = tc || {};
    const rawMode = cfg.mode || activeTariff.mode || "tou";
    const mode =
      rawMode === "fixed" || rawMode === "tempo" || rawMode === "tou"
        ? rawMode
        : rawMode === "api"
          ? "fixed"
          : "tou";
    const livePrice = activeTariff.price !== null && activeTariff.price !== undefined ? activeTariff.price : null;
    return {
      preset: "ha",
      mode,
      symbol: cfg.symbol || activeTariff.symbol || "€",
      fixedPrice:
        rawMode === "api" && livePrice !== null
          ? livePrice
          : cfg.fixed_price ?? livePrice ?? 0.2016,
      hcPrice: cfg.hc_price ?? 0.1696,
      hpPrice: cfg.hp_price ?? 0.2146,
      tempoColor: cfg.tempo_default_color || activeTariff.tempoColor || "blue",
      tempoAllowRedHp: false,
      tempoBlueHc: cfg.tempo_blue_hc ?? 0.1296,
      tempoBlueHp: cfg.tempo_blue_hp ?? 0.1609,
      tempoWhiteHc: cfg.tempo_white_hc ?? 0.1486,
      tempoWhiteHp: cfg.tempo_white_hp ?? 0.1894,
      tempoRedHc: cfg.tempo_red_hc ?? 0.1568,
      tempoRedHp: cfg.tempo_red_hp ?? 0.7562,
      hcSlots: this._hcSlotsFromConfig(cfg),
    };
  }

  _serializeSimConfig() {
    const byCharger = {};
    for (const [cid, cfg] of this._simByCharger.entries()) {
      byCharger[cid] = {
        batteryKwh: cfg.batteryKwh,
        currentSoc: cfg.currentSoc,
        targetSoc: cfg.targetSoc,
        plugIn: cfg.plugIn,
        departure: cfg.departure,
        phases: cfg.phases,
        voltage: cfg.voltage,
        mode: cfg.mode,
        hcAmps: cfg.hcAmps,
        hpAmps: cfg.hpAmps,
      };
    }
    return {
      tariff: this._simTariff ? { ...this._simTariff, hcSlots: [...(this._simTariff.hcSlots || [])] } : null,
      by_charger: byCharger,
      selected_ids: Array.from(this._simSelectedIds),
    };
  }

  _scheduleSaveSimConfig() {
    if (!this._hass?.callWS) return;
    if (this._simSaveTimer) {
      clearTimeout(this._simSaveTimer);
    }
    this._simSaveTimer = setTimeout(() => {
      this._simSaveTimer = null;
      const payload = this._serializeSimConfig();
      this._hass
        .callWS({
          type: "daze_home/dashboard_save_simulator",
          config: payload,
        })
        .catch(() => {
          // Ignore transient WS errors while saving simulator preferences
        });
    }, 400);
  }

  _ensureSimState() {
    const chargers = this._chargers();
    const saved = !this._simLoadedFromStore ? this._data?.simulator_config : null;
    if (saved && typeof saved === "object") {
      this._simLoadedFromStore = true;
      if (saved.tariff && typeof saved.tariff === "object") {
        const base = this._buildSimTariffFromHA();
        const st = saved.tariff;
        this._simTariff = {
          ...base,
          ...st,
          hcSlots:
            Array.isArray(st.hcSlots) && st.hcSlots.length === 48
              ? st.hcSlots.map(Boolean)
              : base.hcSlots,
        };
        this._simTariffDirty = st.preset !== "ha";
        this._simTariffLoadedFromHA = Boolean(this._data?.tariff_config);
      }
      if (saved.by_charger && typeof saved.by_charger === "object") {
        for (const c of chargers) {
          const sc = saved.by_charger[c.id];
          if (sc && typeof sc === "object") {
            const v1 = Math.round(this._num(this._val(c, "voltage_l1")) || 230);
            const v2 = this._num(this._val(c, "voltage_l2")) || 0;
            const v3 = this._num(this._val(c, "voltage_l3")) || 0;
            const isTri = v2 > 50 && v3 > 50;
            const rawMaxA = Math.round(this._num(this._val(c, "max_charging_current")) || (isTri ? 16 : 32));
            const maxA = Math.max(6, Math.min(32, rawMaxA));
            this._simByCharger.set(c.id, {
              batteryKwh: Number(sc.batteryKwh) || 60,
              currentSoc: Math.max(0, Math.min(100, Number(sc.currentSoc ?? 25))),
              targetSoc: Math.max(0, Math.min(100, Number(sc.targetSoc ?? 80))),
              efficiency: 90,
              plugIn: typeof sc.plugIn === "string" ? sc.plugIn : "19:00",
              departure: typeof sc.departure === "string" ? sc.departure : "07:30",
              phases: sc.phases === "tri" ? "tri" : "mono",
              voltage: Math.max(110, Math.min(260, Number(sc.voltage) || v1)),
              hcAmps: Number(sc.hcAmps) || maxA,
              hpAmps: Number(sc.hpAmps) || Math.max(6, Math.min(maxA, 16)),
              mode:
                sc.mode === "hc_only" ||
                sc.mode === "hc_deadline" ||
                sc.mode === "immediate" ||
                sc.mode === "paused"
                  ? sc.mode
                  : "hc_deadline",
            });
          }
        }
      }
      if (Array.isArray(saved.selected_ids) && saved.selected_ids.length) {
        const validIds = new Set(chargers.map((c) => c.id));
        const kept = saved.selected_ids.filter((id) => validIds.has(id));
        if (kept.length) {
          this._simSelectedIds = new Set(kept);
        }
      }
    }
    const hasHaTariff = Boolean(this._data?.tariff_config);
    if (!this._simTariff || (!this._simTariffDirty && hasHaTariff && !this._simTariffLoadedFromHA)) {
      this._simTariff = this._buildSimTariffFromHA();
      if (hasHaTariff) {
        this._simTariffLoadedFromHA = true;
      }
    }
    const hadAnySelection = this._simSelectedIds.size > 0;
    for (const c of chargers) {
      if (!this._simByCharger.has(c.id)) {
        const v1 = Math.round(this._num(this._val(c, "voltage_l1")) || 230);
        const v2 = this._num(this._val(c, "voltage_l2")) || 0;
        const v3 = this._num(this._val(c, "voltage_l3")) || 0;
        const isTri = v2 > 50 && v3 > 50;
        const rawMaxA = Math.round(this._num(this._val(c, "max_charging_current")) || (isTri ? 16 : 32));
        const maxA = Math.max(6, Math.min(32, rawMaxA));
        this._simByCharger.set(c.id, {
          batteryKwh: 60,
          currentSoc: 25,
          targetSoc: 80,
          efficiency: 90,
          plugIn: "19:00",
          departure: "07:30",
          phases: isTri ? "tri" : "mono",
          voltage: Math.max(110, Math.min(260, v1)),
          hcAmps: maxA,
          hpAmps: Math.max(6, Math.min(maxA, 16)),
          mode: "hc_deadline",
        });
        if (!hadAnySelection) {
          this._simSelectedIds.add(c.id);
        }
      }
    }
    if (!this._simSelectedIds.size && chargers.length) {
      this._simSelectedIds.add(chargers[0].id);
    }
    if (chargers.length && !this._simInitialized) {
      this._simInitialized = true;
    }
  }

  _estimateEfficiency(chargerId) {
    const all = Array.isArray(this._historySessions) ? this._historySessions : [];
    const mine = chargerId ? all.filter((s) => s && s.charger_id === chargerId) : all;
    const completed = mine.filter(
      (s) =>
        s.status !== "active" &&
        Number(s.energy_kwh) > 0.2 &&
        Number(s.duration_min) >= 5
    );
    const valid = completed.length
      ? completed
      : mine.filter((s) => Number(s.energy_kwh) >= 0.5 && Number(s.duration_min) >= 10);
    if (!valid.length) {
      return { efficiency: 100, count: 0, avgPowerKw: 0 };
    }
    let totalEnergy = 0;
    let totalHours = 0;
    for (const s of valid) {
      const e = Number(s.energy_kwh) || 0;
      const h = (Number(s.duration_min) || 0) / 60;
      if (e > 0 && h > 0) {
        totalEnergy += e;
        totalHours += h;
      }
    }
    if (totalHours <= 0 || totalEnergy <= 0) {
      return { efficiency: 100, count: 0, avgPowerKw: 0 };
    }
    const avgPowerKw = totalEnergy / totalHours;
    // AC onboard charger empirical model: ~4% conversion loss + ~0.25 kW fixed auxiliary load
    const rawEff = ((avgPowerKw * 0.96 - 0.25) / avgPowerKw) * 100;
    const efficiency = Math.max(75, Math.min(100, Math.round(rawEff)));
    return { efficiency, count: valid.length, avgPowerKw };
  }

  _simActivePrices() {
    const t = this._simTariff;
    if (t.mode === "fixed") return { hc: t.fixedPrice, hp: t.fixedPrice };
    if (t.mode === "tempo") {
      if (t.tempoColor === "red") return { hc: t.tempoRedHc, hp: t.tempoRedHp };
      if (t.tempoColor === "white") return { hc: t.tempoWhiteHc, hp: t.tempoWhiteHp };
      return { hc: t.tempoBlueHc, hp: t.tempoBlueHp };
    }
    return { hc: t.hcPrice, hp: t.hpPrice };
  }

  _simFormatDuration(minutes) {
    if (minutes <= 0) return "0 min";
    const h = Math.floor(minutes / 60);
    const m = Math.round(minutes % 60);
    if (h === 0) return `${m} min`;
    if (m === 0) return `${h} h`;
    return `${h} h ${String(m).padStart(2, "0")}`;
  }

  _simulateCharger(cfg, chargerId) {
    const t = this._simTariff;
    const prices = this._simActivePrices();
    const redHpBlocked = t.mode === "tempo" && t.tempoColor === "red" && !t.tempoAllowRedHp;
    const effInfo = this._estimateEfficiency(chargerId);
    const eff = Math.max(0.5, Math.min(1, effInfo.efficiency / 100));
    const socDelta = Math.max(0, cfg.targetSoc - cfg.currentSoc);
    const batteryKwh = (cfg.batteryKwh * socDelta) / 100;
    const gridKwh = batteryKwh / eff;
    const mult = cfg.phases === "tri" ? 3 : 1;
    const nominalKw = (cfg.hcAmps * cfg.voltage * mult) / 1000;
    const plugInSlot = this._timeToSlot(cfg.plugIn);
    const depSlot = this._timeToSlot(cfg.departure);

    const windowSlots = [];
    if (cfg.mode === "immediate" || plugInSlot === depSlot) {
      for (let i = 0; i < 48; i++) windowSlots.push((plugInSlot + i) % 48);
    } else {
      let cur = plugInSlot;
      while (cur !== depSlot && windowSlots.length < 48) {
        windowSlots.push(cur);
        cur = (cur + 1) % 48;
      }
    }
    const inWindow = new Set(windowSlots);
    const allocs = Array.from({ length: 48 }, (_, i) => ({
      idx: i,
      isHc: Boolean(t.hcSlots[i]),
      inWindow: cfg.mode !== "paused" && inWindow.has(i),
      charging: false,
      usedHp: false,
      kwh: 0,
      amps: 0,
    }));

    let rem = gridKwh;
    let hcKwh = 0;
    let hpKwh = 0;

    if (cfg.mode !== "paused" && rem > 0.001) {
      if (cfg.mode === "immediate") {
        for (const s of windowSlots) {
          if (rem <= 0.001) break;
          const a = allocs[s];
          if (redHpBlocked && !a.isHc) continue;
          const used = Math.min(rem, nominalKw * 0.5);
          a.charging = true;
          a.usedHp = !a.isHc;
          a.kwh = used;
          a.amps = cfg.hcAmps;
          rem -= used;
          if (a.isHc) hcKwh += used;
          else hpKwh += used;
        }
      } else {
        for (const s of windowSlots) {
          if (rem <= 0.001) break;
          const a = allocs[s];
          if (!a.isHc) continue;
          const used = Math.min(rem, nominalKw * 0.5);
          a.charging = true;
          a.kwh = used;
          a.amps = cfg.hcAmps;
          rem -= used;
          hcKwh += used;
        }
        if (cfg.mode === "hc_deadline" && !redHpBlocked && rem > 0.001) {
          let firstHcPos = -1;
          let lastHcPos = -1;
          for (let p = 0; p < windowSlots.length; p++) {
            if (allocs[windowSlots[p]].isHc) {
              if (firstHcPos === -1) firstHcPos = p;
              lastHcPos = p;
            }
          }
          const hpOrder = [];
          if (lastHcPos !== -1) {
            for (let p = lastHcPos + 1; p < windowSlots.length; p++) {
              if (!allocs[windowSlots[p]].isHc) hpOrder.push(windowSlots[p]);
            }
            for (let p = firstHcPos - 1; p >= 0; p--) {
              if (!allocs[windowSlots[p]].isHc) hpOrder.push(windowSlots[p]);
            }
            for (let p = firstHcPos + 1; p < lastHcPos; p++) {
              if (!allocs[windowSlots[p]].isHc) hpOrder.push(windowSlots[p]);
            }
          } else {
            for (const s of windowSlots) {
              if (!allocs[s].isHc) hpOrder.push(s);
            }
          }
          for (const s of hpOrder) {
            if (rem <= 0.001) break;
            const a = allocs[s];
            const used = Math.min(rem, nominalKw * 0.5);
            a.charging = true;
            a.usedHp = true;
            a.kwh = used;
            a.amps = cfg.hcAmps;
            rem -= used;
            hpKwh += used;
          }
        }
      }
    }

    const delivered = cfg.mode === "paused" ? 0 : hcKwh + hpKwh;
    const shortfallKwh = Math.max(0, gridKwh - delivered);
    let firstSlot = null;
    let lastSlot = null;
    for (const s of windowSlots) {
      if (allocs[s].charging) {
        if (firstSlot === null) firstSlot = this._slotToTime(s);
        lastSlot = this._slotToTime((s + 1) % 48);
      }
    }
    const effectiveKw = cfg.mode === "paused" ? 0 : nominalKw;
    const effectiveAmps = cfg.mode === "paused" ? 0 : cfg.hcAmps;
    const durationMin = effectiveKw > 0 ? (delivered / effectiveKw) * 60 : 0;
    const costPlanned = hcKwh * prices.hc + hpKwh * prices.hp;
    const costImmediateHp = delivered * prices.hp;
    const savings = delivered > 0 ? Math.max(0, costImmediateHp - costPlanned) : 0;
    const savingsPct = costImmediateHp > 0 ? (savings / costImmediateHp) * 100 : 0;
    const addedSoc = cfg.batteryKwh > 0 ? (delivered * eff / cfg.batteryKwh) * 100 : 0;
    const achievedSoc =
      cfg.mode === "paused"
        ? cfg.currentSoc
        : Math.min(cfg.targetSoc, Math.round(cfg.currentSoc + addedSoc));

    return {
      batteryKwh,
      gridKwh: cfg.mode === "paused" ? 0 : gridKwh,
      plannedGridKwh: gridKwh,
      deliveredKwh: delivered,
      hcKw: effectiveKw,
      hpKw: effectiveKw,
      nominalKw,
      effectiveAmps,
      hcKwh,
      hpKwh,
      shortfallKwh,
      redHpBlocked,
      durationMin: Math.round(durationMin),
      costPlanned,
      costImmediateHp,
      savings,
      savingsPct,
      allocs,
      firstSlot,
      lastSlot,
      achievedSoc,
      effInfo,
    };
  }

  _applySimPreset(presetId) {
    if (presetId === "ha") {
      this._simTariff = this._buildSimTariffFromHA();
      this._simTariffDirty = false;
      this._simTariffLoadedFromHA = Boolean(this._data?.tariff_config);
      this._scheduleSaveSimConfig();
      this._render();
      return;
    }
    const t = this._simTariff;
    this._simTariffDirty = true;
    t.preset = presetId;
    if (presetId === "nuit") {
      t.mode = "tou";
      t.hcSlots = this._makeHcSlots([[44, 12]]);
      t.hcPrice = 0.1696;
      t.hpPrice = 0.2146;
    } else if (presetId === "meridienne") {
      t.mode = "tou";
      t.hcSlots = this._makeHcSlots([
        [25, 29],
        [3, 15],
      ]);
      t.hcPrice = 0.1696;
      t.hpPrice = 0.2146;
    } else if (presetId === "tempo") {
      t.mode = "tempo";
      t.hcSlots = this._makeHcSlots([[44, 12]]);
    } else if (presetId === "fixed") {
      t.mode = "fixed";
    }
    this._scheduleSaveSimConfig();
    this._render();
  }

  _renderSimulatorTab(chargers, activeCharger) {
    this._ensureSimState();
    const t = this._simTariff;
    const cfg = this._simByCharger.get(activeCharger.id);
    const sim = this._simulateCharger(cfg, activeCharger.id);
    const prices = this._simActivePrices();
    const hcCount = t.hcSlots.filter(Boolean).length * 0.5;
    const windows = this._deriveHcWindows(t.hcSlots);
    const includedChargers = chargers.filter((c) => this._simSelectedIds.has(c.id));
    if (!includedChargers.length && activeCharger) {
      includedChargers.push(activeCharger);
      this._simSelectedIds.add(activeCharger.id);
    }
    const multiSim = includedChargers.map((c) => {
      const cCfg = this._simByCharger.get(c.id);
      return { charger: c, cfg: cCfg, sim: this._simulateCharger(cCfg, c.id) };
    });
    const fleetGridKwh = multiSim.reduce((s, r) => s + r.sim.gridKwh, 0);
    const fleetCost = multiSim.reduce((s, r) => s + r.sim.costPlanned, 0);
    const fleetCostHp = multiSim.reduce((s, r) => s + r.sim.costImmediateHp, 0);
    const fleetSavings = multiSim.reduce((s, r) => s + r.sim.savings, 0);
    const fleetSavingsPct = fleetCostHp > 0 ? (fleetSavings / fleetCostHp) * 100 : 0;
    const fleetDurationMin = multiSim.reduce((m, r) => Math.max(m, r.sim.durationMin), 0);

    const statusMsg =
      cfg.mode === "paused"
        ? this._tr("sim_paused_note")
        : sim.shortfallKwh >= 0.05
          ? `${this._tr("sim_shortfall")} ${this._fmt(sim.shortfallKwh, 1)} kWh ${this._tr("sim_before")} ${cfg.departure}${sim.redHpBlocked ? ` (${this._tr("sim_red_blocked_note")})` : ""}`
          : sim.firstSlot
            ? `${this._tr("sim_target_ok")} · ${sim.firstSlot} → ${sim.lastSlot}${sim.redHpBlocked ? ` · ${this._tr("sim_red_blocked_note")}` : ""}`
            : this._tr("sim_no_charge");
    const statusTone =
      cfg.mode === "paused" ? "muted" : sim.shortfallKwh >= 0.05 ? (sim.redHpBlocked ? "danger" : "warn") : "accent";
    const isPaused = cfg.mode === "paused";
    const isImmediate = cfg.mode === "immediate";
    const isDeadline = cfg.mode === "hc_deadline";
    const modeHint =
      cfg.mode === "paused"
        ? this._tr("sim_hint_paused")
        : cfg.mode === "immediate"
          ? `${this._tr("sim_hint_immediate")}${sim.lastSlot ? ` · ${this._tr("sim_end_est")} ${sim.lastSlot}` : ""}`
          : cfg.mode === "hc_only"
            ? this._tr("sim_hint_hc_only")
            : this._tr("sim_hint_hc_deadline");
    const effInfo = sim.effInfo;
    const effNote =
      effInfo.count === 0
        ? this._tr("sim_efficiency_none")
        : `${this._tr("sim_efficiency_based")} ${effInfo.count} ${
            effInfo.count > 1 ? this._tr("sim_session_pl") : this._tr("sim_session_sg")
          } (${this._tr("sim_efficiency_avg")} ${this._fmt(effInfo.avgPowerKw, 1)} kW)`;
    const socNowPct = Math.max(0, Math.min(100, cfg.currentSoc));
    const socAddPct = Math.max(0, Math.min(100 - socNowPct, sim.achievedSoc - socNowPct));
    const socMissPct = Math.max(0, Math.min(100 - socNowPct - socAddPct, cfg.targetSoc - sim.achievedSoc));

    const modes = [
      ["hc_only", this._tr("sim_mode_hc_only"), this._tr("sim_mode_hc_only_desc")],
      ["hc_deadline", this._tr("sim_mode_hc_deadline"), this._tr("sim_mode_hc_deadline_desc")],
      ["immediate", this._tr("sim_mode_immediate"), this._tr("sim_mode_immediate_desc")],
      ["paused", this._tr("sim_mode_paused"), this._tr("sim_mode_paused_desc")],
    ];

    const renderChargeRow = (item) => {
      const cells = item.sim.allocs
        .map((a) => {
          let cls = "sim-cell";
          let title = `${this._slotToTime(a.idx)}`;
          if (a.charging && a.usedHp) {
            cls += " hp-charge";
            title += ` : HP (${a.amps} A · ${this._fmt(a.kwh, 2)} kWh)`;
          } else if (a.charging) {
            cls += " hc-charge";
            title += ` : HC (${a.amps} A · ${this._fmt(a.kwh, 2)} kWh)`;
          } else if (a.inWindow && !a.isHc && item.sim.redHpBlocked) {
            cls += " red-blocked";
            title += ` : ${this._tr("sim_red_blocked")}`;
          } else if (a.inWindow) {
            cls += " waiting";
            title += ` : 0 A`;
          }
          return `<div class="${cls}" title="${this._esc(title)}"></div>`;
        })
        .join("");
      return `
        <div class="sim-row-lbl">${this._esc(item.charger.name)} <span class="muted-sm">(${this._esc(item.cfg.plugIn)} → ${this._esc(item.cfg.departure)} · ${item.cfg.currentSoc}% → ${item.cfg.targetSoc}%)</span></div>
        <div class="sim-grid-48">${cells}</div>
      `;
    };

    const showFleetStrip = chargers.length > 1;
    const isFleetView = multiSim.length > 1;

    return `
      <div class="section-block">
        <section class="panel-card">
          <div class="section-head wrap">
            <div>
              <h2>${this._esc(this._tr("sim_title"))}</h2>
              <p class="muted-sm" style="margin:2px 0 0">${this._esc(this._tr("sim_subtitle"))}</p>
            </div>
            <div class="toolbar">
              <select class="select" id="sim-preset-select" aria-label="Preset">
                <option value="ha" ${t.preset === "ha" ? "selected" : ""}>${this._esc(this._tr("sim_preset_ha"))}</option>
                <option value="nuit" ${t.preset === "nuit" ? "selected" : ""}>${this._esc(this._tr("sim_preset_nuit"))}</option>
                <option value="meridienne" ${t.preset === "meridienne" ? "selected" : ""}>${this._esc(this._tr("sim_preset_meridienne"))}</option>
                <option value="tempo" ${t.preset === "tempo" ? "selected" : ""}>${this._esc(this._tr("sim_preset_tempo"))}</option>
                <option value="fixed" ${t.preset === "fixed" ? "selected" : ""}>${this._esc(this._tr("sim_preset_fixed"))}</option>
              </select>
              ${
                showFleetStrip
                  ? `
                <button type="button" class="btn btn-ghost btn-xs" id="sim-select-all">${this._esc(this._tr("sim_select_all"))}</button>
                <button type="button" class="btn btn-ghost btn-xs" id="sim-select-active">${this._esc(this._tr("sim_select_active"))}</button>
              `
                  : ""
              }
            </div>
          </div>

          ${
            showFleetStrip
              ? `
            <div class="sim-chips">
              ${chargers
                .map((c) => {
                  const checked = this._simSelectedIds.has(c.id);
                  const isAct = c.id === activeCharger.id;
                  return `<label class="sim-chip ${checked ? "on" : ""} ${isAct ? "active" : ""}">
                    <input type="checkbox" data-sim-toggle-charger="${this._esc(c.id)}" ${checked ? "checked" : ""} />
                    <span>${this._esc(c.name)}</span>
                  </label>`;
                })
                .join("")}
            </div>
          `
              : ""
          }
        </section>

        <div class="kpi-grid">
          <div class="stat-card">
            <span class="lbl">${this._esc(this._tr("sim_energy_grid"))}${isFleetView ? ` (${multiSim.length})` : ""}</span>
            <span class="stat-val">${this._fmt(isFleetView ? fleetGridKwh : sim.gridKwh, 1)} <small>kWh</small></span>
            <span class="muted-sm">${isFleetView ? this._esc(this._tr("sim_fleet_total")) : isPaused ? "0 A · —" : `+${this._fmt(sim.batteryKwh, 1)} kWh ${this._esc(this._tr("sim_battery_delta"))} (${cfg.currentSoc}% → ${sim.achievedSoc}%)`}</span>
          </div>
          <div class="stat-card">
            <span class="lbl">${this._esc(this._tr("sim_duration"))}</span>
            <span class="stat-val">${this._esc(this._simFormatDuration(isFleetView ? fleetDurationMin : sim.durationMin))}</span>
            <span class="muted-sm">${this._fmt(sim.hcKw, 1)} kW (${sim.effectiveAmps} A · ${cfg.phases === "tri" ? this._esc(this._tr("sim_tri")) : this._esc(this._tr("sim_mono"))})</span>
          </div>
          <div class="stat-card">
            <span class="lbl">${this._esc(this._tr("sim_planned_cost"))}</span>
            <span class="stat-val">${this._fmt(isFleetView ? fleetCost : sim.costPlanned, 2)} <small>${this._esc(t.symbol)}</small></span>
            <span class="muted-sm">${this._esc(this._tr("sim_vs_hp"))} : ${this._fmt(isFleetView ? fleetCostHp : sim.costImmediateHp, 2)} ${this._esc(t.symbol)}</span>
          </div>
          <div class="stat-card">
            <span class="lbl">${this._esc(this._tr("sim_savings"))}</span>
            <span class="stat-val tone-accent">${this._fmt(isFleetView ? fleetSavings : sim.savings, 2)} <small>${this._esc(t.symbol)}</small></span>
            <span class="muted-sm">${this._fmt(isFleetView ? fleetSavingsPct : sim.savingsPct, 0)} % ${this._esc(this._tr("sim_rate_gap"))}</span>
          </div>
        </div>

        <section class="panel-card">
          <div class="section-head wrap">
            <div>
              <h3>${this._esc(this._tr("sim_timeline_title"))}</h3>
              <span class="muted-sm">${this._fmt(hcCount, 1)} h ${this._esc(this._tr("sim_hc_hours"))} · ${windows.length ? this._esc(windows.join(" · ")) : this._esc(this._tr("sim_no_hc"))}</span>
            </div>
            <div class="seg">
              ${[
                ["tou", this._tr("sim_mode_tou")],
                ["tempo", this._tr("sim_mode_tempo")],
                ["fixed", this._tr("sim_mode_fixed")],
              ]
                .map(
                  ([id, lbl]) =>
                    `<button type="button" class="seg-btn ${t.mode === id ? "active" : ""}" data-sim-tariff-mode="${id}">${this._esc(lbl)}</button>`
                )
                .join("")}
            </div>
          </div>

          ${
            t.mode === "tempo"
              ? `
            <div class="sim-tempo-bar">
              <div class="sim-tempo-btns">
                <span class="muted-sm">${this._esc(this._tr("sim_tempo_day"))} :</span>
                ${[
                  ["blue", this._tr("sim_tempo_blue")],
                  ["white", this._tr("sim_tempo_white")],
                  ["red", this._tr("sim_tempo_red")],
                ]
                  .map(
                    ([col, lbl]) =>
                      `<button type="button" class="sim-tempo-btn t-${col} ${t.tempoColor === col ? "active" : ""}" data-sim-tempo="${col}">${this._esc(lbl)}</button>`
                  )
                  .join("")}
              </div>
              <label class="sim-check">
                <input type="checkbox" id="sim-allow-red-hp" ${t.tempoAllowRedHp ? "checked" : ""} />
                <span>${this._esc(this._tr("sim_allow_red_hp"))}</span>
              </label>
            </div>
          `
              : ""
          }

          <div class="sim-modes">
            ${modes
              .map(
                ([id, lbl, desc]) => `
              <button type="button" class="sim-mode-btn ${cfg.mode === id ? "active" : ""}" data-sim-mode="${id}">
                <strong>${this._esc(lbl)}</strong>
                <span>${this._esc(desc)}</span>
              </button>`
              )
              .join("")}
          </div>

          <div class="sim-timeline-scroll">
            <div class="sim-timeline-inner">
              <div class="sim-row-lbl">${this._esc(this._tr("sim_tariff_row"))}</div>
              <div class="sim-grid-48" id="sim-tariff-grid">
                ${t.hcSlots
                  .map((isHc, idx) => {
                    const cls = isHc
                      ? "sim-slot hc"
                      : sim.redHpBlocked
                        ? "sim-slot red"
                        : "sim-slot";
                    return `<button type="button" class="${cls}" data-sim-slot="${idx}" title="${this._slotToTime(idx)}–${this._slotToTime(idx + 1)}"></button>`;
                  })
                  .join("")}
              </div>
              ${multiSim.map((item) => renderChargeRow(item)).join("")}
              <div class="sim-ruler">
                <span>00h</span><span>03h</span><span>06h</span><span>09h</span><span>12h</span><span>15h</span><span>18h</span><span>21h</span><span>24h</span>
              </div>
            </div>
          </div>

          <div class="sim-legend">
            <div class="sim-legend-items">
              <span><i class="sw hc"></i>${this._esc(this._tr("sim_hc_slot"))}</span>
              <span><i class="sw hc-c"></i>${this._esc(this._tr("sim_charge_hc"))} (${this._fmt(sim.hcKwh, 1)} kWh)</span>
              <span><i class="sw hp-c"></i>${this._esc(this._tr("sim_charge_hp"))} (${this._fmt(sim.hpKwh, 1)} kWh)</span>
              ${sim.redHpBlocked ? `<span><i class="sw red"></i>${this._esc(this._tr("sim_red_blocked"))}</span>` : ""}
              <span><i class="sw wait"></i>${this._esc(this._tr("sim_waiting"))}</span>
            </div>
            <div class="sim-status tone-${statusTone}">${this._esc(statusMsg)}</div>
          </div>
        </section>

        ${
          multiSim.length > 1
            ? `
          <section class="panel-card">
            <div class="section-head">
              <h3>${this._esc(this._tr("sim_fleet_title"))}</h3>
              <span class="muted-sm">${multiSim.length} ${this._esc(this._tr("chargers").toLowerCase())}</span>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>${this._esc(this._tr("sim_col_charger"))}</th>
                    <th>${this._esc(this._tr("sim_col_power"))}</th>
                    <th>${this._esc(this._tr("sim_col_soc"))}</th>
                    <th>${this._esc(this._tr("sim_col_window"))}</th>
                    <th class="right">${this._esc(this._tr("sim_col_duration"))}</th>
                    <th class="right">${this._esc(this._tr("sim_col_energy"))}</th>
                    <th class="right">${this._esc(this._tr("sim_col_cost"))}</th>
                    <th>${this._esc(this._tr("sim_col_status"))}</th>
                  </tr>
                </thead>
                <tbody>
                  ${multiSim
                    .map(({ charger, cfg: cCfg, sim: cSim }) => {
                      const ok = cCfg.mode === "paused" ? true : cSim.shortfallKwh < 0.05;
                      return `<tr class="${charger.id === activeCharger.id ? "sim-row-active" : ""}">
                        <td><strong>${this._esc(charger.name)}</strong></td>
                        <td class="mono">${this._fmt(cSim.hcKw, 1)} kW (${cSim.effectiveAmps} A)</td>
                        <td class="mono">${cCfg.currentSoc}% → ${cCfg.targetSoc}%</td>
                        <td class="mono">${this._esc(cCfg.plugIn)} → ${this._esc(cCfg.departure)}</td>
                        <td class="right mono">${this._esc(this._simFormatDuration(cSim.durationMin))}</td>
                        <td class="right mono">${this._fmt(cSim.hcKwh, 1)} / ${this._fmt(cSim.hpKwh, 1)} kWh</td>
                        <td class="right mono">${this._fmt(cSim.costPlanned, 2)} ${this._esc(t.symbol)}</td>
                        <td class="${ok ? "tone-accent" : "tone-warn"}">${this._esc(ok ? this._tr("sim_target_ok") : `-${this._fmt(cSim.shortfallKwh, 1)} kWh`)}</td>
                      </tr>`;
                    })
                    .join("")}
                </tbody>
              </table>
            </div>
          </section>
        `
            : ""
        }

        <div class="split-grid">
          <section class="panel-card">
            <div class="section-head">
              <h3>${this._esc(this._tr("sim_vehicle_title"))}</h3>
              <span class="muted-sm">${this._esc(activeCharger.name)}</span>
            </div>
            <div class="sim-mode-hint ${isPaused ? "tone-warn" : "tone-accent"}">${this._esc(modeHint)}</div>
            <div class="sim-form">
              <div class="sim-soc-summary">
                <div class="sim-field-head">
                  <span>${this._esc(this._tr("sim_achieved"))}</span>
                  <span class="mono" data-sim-achieved="1">${cfg.currentSoc} % → ${sim.achievedSoc} %${sim.achievedSoc < cfg.targetSoc ? ` (${this._tr("sim_soc_target")} ${cfg.targetSoc} %)` : ""}</span>
                </div>
                <div class="sim-soc-track" aria-hidden="true">
                  <div class="sim-soc-now" style="width:${socNowPct}%"></div>
                  <div class="sim-soc-add" style="width:${socAddPct}%"></div>
                  <div class="sim-soc-miss" style="width:${socMissPct}%"></div>
                </div>
              </div>
              <div class="sim-field ${isPaused ? "is-disabled" : ""}">
                <div class="sim-field-head"><span>${this._esc(this._tr("sim_battery_cap"))}</span><span class="mono" data-sim-val="batteryKwh">${cfg.batteryKwh} kWh</span></div>
                <input type="range" min="20" max="120" step="2" value="${cfg.batteryKwh}" data-sim-range="batteryKwh" ${isPaused ? "disabled" : ""} />
              </div>
              <div class="sim-two">
                <div class="sim-field ${isPaused ? "is-disabled" : ""}">
                  <div class="sim-field-head"><span>${this._esc(this._tr("sim_soc_now"))}</span><span class="mono" data-sim-val="currentSoc">${cfg.currentSoc} %</span></div>
                  <input type="range" min="0" max="99" step="1" value="${cfg.currentSoc}" data-sim-range="currentSoc" ${isPaused ? "disabled" : ""} />
                </div>
                <div class="sim-field ${isPaused ? "is-disabled" : ""}">
                  <div class="sim-field-head"><span>${this._esc(this._tr("sim_soc_target"))}</span><span class="mono" data-sim-val="targetSoc">${cfg.targetSoc} %</span></div>
                  <input type="range" min="1" max="100" step="1" value="${cfg.targetSoc}" data-sim-range="targetSoc" ${isPaused ? "disabled" : ""} />
                </div>
              </div>
              <div class="sim-two">
                <label class="sim-field ${isPaused ? "is-disabled" : ""}">
                  <span class="lbl">${this._esc(this._tr("sim_plugin"))}</span>
                  <input type="time" class="select" value="${this._esc(cfg.plugIn)}" data-sim-input="plugIn" ${isPaused ? "disabled" : ""} />
                </label>
                <label class="sim-field ${isPaused || isImmediate ? "is-disabled" : isDeadline ? "is-highlight" : ""}">
                  <span class="lbl">${this._esc(this._tr("sim_departure"))}${isImmediate ? ` (${this._esc(this._tr("sim_dep_optional"))})` : isDeadline ? ` (${this._esc(this._tr("sim_dep_required"))})` : ""}</span>
                  <input type="time" class="select" value="${this._esc(cfg.departure)}" data-sim-input="departure" ${isPaused || isImmediate ? "disabled" : ""} />
                </label>
              </div>
              <div class="sim-two">
                <label class="sim-field ${isPaused ? "is-disabled" : ""}">
                  <span class="lbl">${this._esc(this._tr("sim_phases"))}</span>
                  <select class="select" data-sim-input="phases" ${isPaused ? "disabled" : ""}>
                    <option value="mono" ${cfg.phases === "mono" ? "selected" : ""}>${this._esc(this._tr("sim_mono"))}</option>
                    <option value="tri" ${cfg.phases === "tri" ? "selected" : ""}>${this._esc(this._tr("sim_tri"))}</option>
                  </select>
                </label>
                <label class="sim-field ${isPaused ? "is-disabled" : ""}">
                  <span class="lbl">${this._esc(this._tr("sim_voltage"))} (V)</span>
                  <input type="number" class="select mono" min="110" max="260" step="1" value="${cfg.voltage}" data-sim-num="voltage" ${isPaused ? "disabled" : ""} />
                </label>
              </div>
              <div class="sim-field sim-eff-readonly">
                <div class="sim-field-head">
                  <span>${this._esc(this._tr("sim_efficiency"))}</span>
                  <span class="mono" data-sim-val="efficiency">${effInfo.efficiency} %</span>
                </div>
                <div class="sim-eff-bar" role="progressbar" aria-valuenow="${effInfo.efficiency}" aria-valuemin="0" aria-valuemax="100">
                  <div class="sim-eff-fill" style="width:${effInfo.efficiency}%"></div>
                </div>
                <span class="muted-sm">${this._esc(effNote)}</span>
              </div>
            </div>
          </section>

          <section class="panel-card">
            <div class="section-head">
              <h3>${this._esc(this._tr("sim_tariff_title"))}</h3>
              <span class="mono muted-sm">${this._fmt(prices.hc, 4)} / ${this._fmt(prices.hp, 4)} ${this._esc(t.symbol)}</span>
            </div>
            <div class="sim-form">
              ${
                t.mode === "fixed"
                  ? `
                <label class="sim-field">
                  <span class="lbl">${this._esc(this._tr("sim_price_fixed"))} (${this._esc(t.symbol)}/kWh)</span>
                  <input type="number" class="select mono" step="0.0001" min="0" value="${t.fixedPrice}" data-sim-price="fixedPrice" />
                </label>
              `
                  : t.mode === "tempo"
                    ? `
                <div class="sim-tempo-grid">
                  ${[
                    ["tempoBlueHc", `${this._tr("sim_tempo_blue")} HC`],
                    ["tempoBlueHp", `${this._tr("sim_tempo_blue")} HP`],
                    ["tempoWhiteHc", `${this._tr("sim_tempo_white")} HC`],
                    ["tempoWhiteHp", `${this._tr("sim_tempo_white")} HP`],
                    ["tempoRedHc", `${this._tr("sim_tempo_red")} HC`],
                    ["tempoRedHp", `${this._tr("sim_tempo_red")} HP`],
                  ]
                    .map(
                      ([key, lbl]) => `
                    <label class="sim-field">
                      <span class="lbl">${this._esc(lbl)}</span>
                      <input type="number" class="select mono" step="0.0001" min="0" value="${t[key]}" data-sim-price="${key}" />
                    </label>
                  `
                    )
                    .join("")}
                </div>
              `
                    : `
                <div class="sim-two">
                  <label class="sim-field">
                    <span class="lbl">${this._esc(this._tr("sim_price_hc"))} (${this._esc(t.symbol)}/kWh)</span>
                    <input type="number" class="select mono" step="0.0001" min="0" value="${t.hcPrice}" data-sim-price="hcPrice" />
                  </label>
                  <label class="sim-field">
                    <span class="lbl">${this._esc(this._tr("sim_price_hp"))} (${this._esc(t.symbol)}/kWh)</span>
                    <input type="number" class="select mono" step="0.0001" min="0" value="${t.hpPrice}" data-sim-price="hpPrice" />
                  </label>
                </div>
              `
              }
            </div>
          </section>
        </div>
      </div>
    `;
  }

  _styles(dark) {
    return `
      :host {
        display: block;
        min-height: 100%;
        --bg: ${dark ? "#0B1120" : "#F8FAFC"};
        --surface: ${dark ? "#111827" : "#FFFFFF"};
        --surface-2: ${dark ? "#162032" : "#F1F5F9"};
        --border: ${dark ? "#1F2937" : "#E2E8F0"};
        --track: ${dark ? "#243044" : "#E2E8F0"};
        --text: ${dark ? "#F1F5F9" : "#0F172A"};
        --muted: ${dark ? "#94A3B8" : "#64748B"};
        --accent: ${dark ? "#14B8A6" : "#0F766E"};
        --accent-hover: ${dark ? "#0D9488" : "#115E59"};
        --warn: ${dark ? "#F59E0B" : "#B45309"};
        --info: ${dark ? "#38BDF8" : "#0369A1"};
        --danger: ${dark ? "#F87171" : "#B91C1C"};
        background: var(--bg);
        color: var(--text);
        font-family: "Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", sans-serif;
      }
      * { box-sizing: border-box; }
      .wrap { max-width: 1200px; margin: 0 auto; padding: max(18px, env(safe-area-inset-top)) 20px 48px; display: flex; flex-direction: column; gap: 20px; }
      .topbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px; padding-bottom: 16px; border-bottom: 1px solid var(--border); }
      .brand { display: flex; align-items: center; gap: 12px; min-width: 0; }
      .menu-btn { display: none; align-items: center; justify-content: center; width: 38px; height: 38px; padding: 0; border: 1px solid var(--border); border-radius: 10px; background: var(--surface); color: var(--text); cursor: pointer; flex-shrink: 0; transition: background .15s, border-color .15s; }
      .menu-btn:hover { background: var(--surface-2); border-color: var(--accent); }
      .menu-btn.visible { display: inline-flex; }
      .brand-logo { width: 38px; height: 38px; border-radius: 10px; overflow: hidden; flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
      .brand-logo img, .brand-logo svg { width: 100%; height: 100%; object-fit: cover; display: block; }
      .brand-title { font-size: 18px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.2; }
      .brand-sub { font-size: 12px; color: var(--muted); }
      .top-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; max-width: 100%; }
      .seg { display: inline-flex; align-items: center; gap: 2px; padding: 3px; background: var(--surface-2); border-radius: 10px; max-width: 100%; overflow-x: auto; }
      .seg-btn { border: 0; background: transparent; color: var(--muted); font: 600 12px/1 inherit; padding: 8px 12px; border-radius: 7px; cursor: pointer; white-space: nowrap; transition: background .15s, color .15s; }
      .seg-btn:hover { color: var(--text); }
      .seg-btn.active { background: var(--surface); color: var(--text); box-shadow: 0 1px 2px rgba(15,23,42,.08); }
      .select { background: var(--surface); color: var(--text); border: 1px solid var(--border); border-radius: 8px; padding: 7px 10px; font: 500 12px inherit; cursor: pointer; }
      .section-block { display: flex; flex-direction: column; gap: 12px; }
      .section-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .section-head.wrap { flex-wrap: wrap; }
      h2 { margin: 0; font-size: 16px; font-weight: 700; letter-spacing: -0.01em; }
      h3 { margin: 0; font-size: 15px; font-weight: 600; }
      .muted { color: var(--muted); }
      .muted-sm { color: var(--muted); font-size: 12px; }
      .fleet-summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; }
      .kpi { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 14px 16px; display: flex; flex-direction: column; gap: 4px; }
      .kpi-lbl, .lbl { font-size: 12px; color: var(--muted); }
      .kpi-val, .stat-val, .num { font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace; font-variant-numeric: tabular-nums; font-weight: 700; }
      .kpi-val { font-size: 20px; }
      .kpi-val small, .stat-val small, .num small, .cc-power small { font-size: 12px; font-weight: 500; color: var(--muted); }
      .fleet-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px; }
      .charger-card-wrap { container-type: inline-size; min-width: 0; }
      .charger-card { height: 100%; background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 14px 16px; display: grid; grid-template-columns: 1fr auto; grid-template-rows: auto auto auto; gap: 8px 12px; align-items: center; cursor: pointer; transition: border-color .15s; }
      .charger-card:hover { border-color: var(--accent); }
      .charger-card.selected { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent) inset; }
      .cc-head { grid-column: 1; grid-row: 1; min-width: 0; }
      .cc-name { font-size: 14px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .cc-meta { font-size: 12px; color: var(--muted); margin-top: 2px; }
      .cc-power { font-family: "JetBrains Mono", ui-monospace, monospace; font-variant-numeric: tabular-nums; font-size: 18px; font-weight: 700; white-space: nowrap; }
      .cc-badge { grid-column: 2; grid-row: 1; align-self: start; justify-self: end; display: inline-flex; align-items: center; padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 600; white-space: nowrap; flex-shrink: 0; background: var(--surface-2); border: 1px solid var(--border); }
      .cc-gauge { grid-column: 1 / -1; grid-row: 2; display: flex; align-items: center; justify-content: center; padding: 0; min-height: 0; }
      .bar { height: 6px; border-radius: 999px; background: var(--track); overflow: hidden; }
      .bar-fill { height: 100%; transform-origin: left; transition: transform .25s cubic-bezier(.16,1,.3,1); background: var(--accent); }
      .tone-bg-warn { background: var(--warn); }
      .tone-bg-info { background: var(--info); }
      .tone-bg-danger { background: var(--danger); }
      .tone-bg-muted { background: var(--muted); opacity: .4; }
      .tone-stroke-accent { stroke: var(--accent); }
      .tone-stroke-warn { stroke: var(--warn); }
      .tone-stroke-info { stroke: var(--info); }
      .tone-stroke-danger { stroke: var(--danger); }
      .tone-stroke-muted { stroke: var(--muted); opacity: .45; }
      .tone-accent { color: var(--accent); }
      .tone-warn { color: var(--warn); }
      .tone-info { color: var(--info); }
      .tone-danger { color: var(--danger); }
      .tone-muted { color: var(--muted); }
      .cc-stat { grid-column: 1; grid-row: 3; align-self: center; font-family: "JetBrains Mono", ui-monospace, monospace; font-variant-numeric: tabular-nums; font-size: 12px; color: var(--muted); white-space: nowrap; }
      .cc-actions { grid-column: 2; grid-row: 3; justify-self: end; align-self: center; display: flex; align-items: center; gap: 6px; }
      .btn { border: 1px solid transparent; border-radius: 8px; padding: 9px 16px; font: 600 13px/1 inherit; cursor: pointer; white-space: nowrap; transition: background .15s, border-color .15s, opacity .15s; }
      .btn:disabled { opacity: .55; cursor: not-allowed; }
      .btn-xs { padding: 6px 10px; font-size: 12px; }
      .btn-primary { background: var(--accent); color: #FFFFFF; }
      .btn-primary:hover:not(:disabled) { background: var(--accent-hover); }
      .btn-ghost { background: var(--surface); color: var(--text); border-color: var(--border); }
      .btn-ghost:hover:not(:disabled) { background: var(--surface-2); }
      .hero-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 24px; display: grid; grid-template-columns: 1fr auto; gap: 24px; align-items: center; }
      .hero-main { display: flex; flex-direction: column; gap: 10px; }
      .hero-kicker { font-size: 12px; font-weight: 600; }
      .hero-title { font-size: 26px; font-weight: 700; letter-spacing: -0.025em; margin: 0; }
      .hero-sub { font-size: 13px; color: var(--muted); margin: 0; }
      .hero-metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(135px, 1fr)); gap: 16px; padding-top: 6px; }
      .hero-metrics .num { display: block; font-size: 17px; margin-top: 2px; white-space: nowrap; }
      .hero-actions { display: flex; flex-wrap: wrap; gap: 10px; padding-top: 8px; }
      .gauge-wrap { position: relative; width: 156px; height: 140px; }
      .gauge-wrap.gauge-fleet { width: 186px; height: 154px; }
      .gauge-svg { width: 100%; height: 100%; display: block; }
      .gauge-center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; padding-top: 8px; }
      .gauge-wrap.gauge-fleet .gauge-center { padding-top: 16px; }
      .gauge-val { font-family: "JetBrains Mono", ui-monospace, monospace; font-variant-numeric: tabular-nums; font-size: 28px; font-weight: 700; line-height: 1.05; }
      .gauge-wrap.gauge-fleet .gauge-val { font-size: 32px; }
      .gauge-unit { font-size: 12px; color: var(--muted); margin-top: 2px; }
      .gauge-wrap.gauge-fleet .gauge-unit { font-size: 13px; }
      @container (min-width: 600px) {
        .charger-card { grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); grid-template-rows: 1fr auto; gap: 8px 16px; padding: 12px 18px; }
        .cc-head { grid-column: 1; grid-row: 1; align-self: start; }
        .cc-stat { grid-column: 1; grid-row: 2; align-self: end; }
        .cc-gauge { grid-column: 2; grid-row: 1 / span 2; align-self: stretch; justify-self: center; }
        .cc-badge { grid-column: 3; grid-row: 1; align-self: start; justify-self: end; }
        .cc-actions { grid-column: 3; grid-row: 2; align-self: end; justify-self: end; }
        .gauge-wrap.gauge-fleet { width: 224px; height: 186px; }
        .gauge-wrap.gauge-fleet .gauge-val { font-size: 36px; }
        .gauge-wrap.gauge-fleet .gauge-unit { font-size: 14px; }
      }
      .kpi-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
      .kpi-grid.compact { margin: 14px 0; }
      .stat-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 14px 16px; display: flex; flex-direction: column; gap: 4px; }
      .stat-val { font-size: 17px; }
      .stat-val.text-sm { font-family: inherit; font-size: 14px; font-weight: 600; }
      .split-grid { display: grid; grid-template-columns: 1.35fr 1fr; gap: 16px; }
      .panel-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 12px; }
      .sparkline { width: 100%; height: 112px; display: block; }
      .kv-list { display: flex; flex-direction: column; }
      .kv-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--border); font-size: 13px; }
      .kv-row:last-child { border-bottom: 0; }
      .mono { font-family: "JetBrains Mono", ui-monospace, monospace; font-variant-numeric: tabular-nums; font-size: 12px; }
      .toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
      .search { width: 100%; max-width: 340px; background: var(--bg); color: var(--text); border: 1px solid var(--border); border-radius: 9px; padding: 9px 12px; font: 400 13px inherit; outline: none; }
      .search:focus { border-color: var(--accent); }
      .table-wrap { overflow-x: auto; }
      table { width: 100%; border-collapse: collapse; font-size: 13px; }
      th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--border); white-space: nowrap; }
      th { font-size: 12px; font-weight: 600; color: var(--muted); }
      tr:last-child td { border-bottom: 0; }
      .right { text-align: right; }
      .empty { padding: 32px 16px; text-align: center; color: var(--muted); font-size: 13px; }
      .note { margin: 8px 0 0; font-size: 12px; color: var(--muted); line-height: 1.5; }
      .toast { position: fixed; bottom: 20px; right: 20px; background: var(--surface); border: 1px solid var(--border); color: var(--text); padding: 10px 16px; border-radius: 10px; font-size: 13px; font-weight: 600; box-shadow: 0 8px 24px rgba(15,23,42,.18); z-index: 99; }
      .footer { padding-top: 8px; border-top: 1px solid var(--border); display: flex; justify-content: space-between; font-size: 12px; color: var(--muted); }
      .sim-chips { display: flex; flex-wrap: wrap; gap: 8px; }
      .sim-chip { display: inline-flex; align-items: center; gap: 7px; padding: 6px 11px; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-2); font-size: 12px; font-weight: 600; cursor: pointer; user-select: none; }
      .sim-chip.on { background: var(--surface); border-color: var(--accent); color: var(--text); }
      .sim-chip.active { box-shadow: 0 0 0 1px var(--accent) inset; }
      .sim-chip input { accent-color: var(--accent); margin: 0; }
      .sim-tempo-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px; border: 1px solid var(--border); border-radius: 10px; background: var(--surface-2); }
      .sim-tempo-btns { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
      .sim-tempo-btn { border: 1px solid var(--border); background: var(--surface); color: var(--text); border-radius: 7px; padding: 5px 10px; font: 600 12px/1 inherit; cursor: pointer; }
      .sim-tempo-btn.t-blue.active { background: #2563EB; border-color: #2563EB; color: #FFFFFF; }
      .sim-tempo-btn.t-white.active { background: #475569; border-color: #475569; color: #FFFFFF; }
      .sim-tempo-btn.t-red.active { background: #DC2626; border-color: #DC2626; color: #FFFFFF; }
      .sim-check { display: inline-flex; align-items: center; gap: 7px; font-size: 12px; font-weight: 600; cursor: pointer; }
      .sim-check input { accent-color: #DC2626; margin: 0; }
      .sim-modes { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
      .sim-mode-btn { display: flex; flex-direction: column; align-items: flex-start; gap: 3px; text-align: left; padding: 10px 12px; border: 1px solid var(--border); border-radius: 10px; background: var(--surface); color: var(--text); cursor: pointer; transition: border-color .15s, background .15s; }
      .sim-mode-btn strong { font-size: 12px; }
      .sim-mode-btn span { font-size: 11px; color: var(--muted); line-height: 1.3; }
      .sim-mode-btn.active { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 10%, var(--surface)); }
      .sim-timeline-scroll { overflow-x: auto; padding-bottom: 4px; }
      .sim-timeline-inner { min-width: 680px; display: flex; flex-direction: column; gap: 6px; user-select: none; }
      .sim-row-lbl { font-size: 12px; color: var(--muted); margin-top: 4px; }
      .sim-grid-48 { display: grid; grid-template-columns: repeat(48, minmax(0, 1fr)); gap: 2px; }
      .sim-slot { height: 28px; border: 0; border-radius: 3px; background: var(--track); padding: 0; cursor: pointer; transition: opacity .1s; }
      .sim-slot.hc { background: var(--accent); }
      .sim-slot.red { background: rgba(220, 38, 38, .28); }
      .sim-slot:hover { opacity: .82; }
      .sim-cell { height: 20px; border-radius: 3px; background: var(--surface-2); }
      .sim-cell.hc-charge { background: #115E59; }
      .sim-cell.hp-charge { background: #D97706; }
      .sim-cell.red-blocked { background: rgba(220, 38, 38, .18); }
      .sim-cell.waiting { background: var(--track); }
      .sim-ruler { display: flex; justify-content: space-between; font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 11px; color: var(--muted); padding-top: 2px; }
      .sim-legend { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding-top: 8px; border-top: 1px solid var(--border); font-size: 12px; }
      .sim-legend-items { display: flex; flex-wrap: wrap; gap: 12px; color: var(--muted); }
      .sim-legend-items span { display: inline-flex; align-items: center; gap: 6px; }
      .sw { display: inline-block; width: 10px; height: 10px; border-radius: 2px; }
      .sw.hc { background: var(--accent); }
      .sw.hc-c { background: #115E59; }
      .sw.hp-c { background: #D97706; }
      .sw.red { background: rgba(220, 38, 38, .35); }
      .sw.wait { background: var(--track); }
      .sim-status { font-weight: 600; font-size: 12px; }
      .sim-row-active { background: color-mix(in srgb, var(--accent) 6%, transparent); }
      .sim-form { display: flex; flex-direction: column; gap: 12px; }
      .sim-two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
      .sim-tempo-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
      .sim-field { display: flex; flex-direction: column; gap: 5px; }
      .sim-field-head { display: flex; justify-content: space-between; align-items: center; font-size: 12px; }
      .sim-field input[type="range"] { width: 100%; accent-color: var(--accent); cursor: pointer; }
      .sim-field.is-disabled { opacity: .48; }
      .sim-field.is-disabled input, .sim-field.is-disabled select { cursor: not-allowed; }
      .sim-field.is-highlight .select { border-color: var(--accent); box-shadow: 0 0 0 1px color-mix(in srgb, var(--accent) 30%, transparent); }
      .sim-mode-hint { font-size: 12px; font-weight: 600; margin: 2px 0 8px; }
      .sim-soc-summary { display: flex; flex-direction: column; gap: 5px; padding: 10px 12px; border-radius: 10px; background: var(--surface-2); border: 1px solid var(--border); }
      .sim-soc-track { display: flex; height: 8px; border-radius: 999px; overflow: hidden; background: var(--track); }
      .sim-soc-now { background: var(--muted); opacity: .55; height: 100%; transition: width .2s ease; }
      .sim-soc-add { background: var(--accent); height: 100%; transition: width .2s ease; }
      .sim-soc-miss { background: var(--warn); opacity: .65; height: 100%; transition: width .2s ease; }
      .sim-eff-readonly { padding: 10px 12px; border-radius: 10px; background: var(--surface-2); border: 1px solid var(--border); }
      .sim-eff-bar { height: 7px; border-radius: 999px; overflow: hidden; background: var(--track); }
      .sim-eff-fill { height: 100%; border-radius: 999px; background: var(--accent); transition: width .25s ease; }
      @media (max-width: 870px) {
        .menu-btn { display: inline-flex; }
      }
      @media (max-width: 820px) {
        .wrap { padding: max(14px, env(safe-area-inset-top)) 14px 40px; gap: 16px; }
        .hero-card { grid-template-columns: 1fr; }
        .hero-gauge { justify-self: center; }
        .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .split-grid { grid-template-columns: 1fr; }
        .hero-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .sim-modes { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .sim-two { grid-template-columns: 1fr; }
      }
    `;
  }

  _bindEvents() {
    const menuBtn = this.shadowRoot.getElementById("ha-menu-btn");
    if (menuBtn) {
      menuBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.dispatchEvent(
          new CustomEvent("hass-toggle-menu", {
            bubbles: true,
            composed: true,
            detail: {},
          })
        );
      });
    }

    this.shadowRoot.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-tab");
        this._tab = next;
        if ((next === "history" || next === "simulator") && !this._historyLoadedOnce) {
          this._loadHistory();
        } else {
          this._render();
        }
      });
    });

    const langSel = this.shadowRoot.getElementById("lang-select");
    if (langSel) {
      langSel.addEventListener("change", (e) => this._saveLang(e.target.value));
    }

    const themeBtn = this.shadowRoot.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        this._themeOverride = this._isDark() ? "light" : "dark";
        this._render();
      });
    }

    this.shadowRoot.querySelectorAll("[data-select-charger]").forEach((el) => {
      el.addEventListener("click", (e) => {
        if (e.target.closest("button")) return;
        this._selectedChargerId = el.getAttribute("data-select-charger");
        this._render();
      });
    });

    this.shadowRoot.querySelectorAll("[data-action]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const action = btn.getAttribute("data-action");
        const chargerId = btn.getAttribute("data-charger");
        this._sendAction(chargerId, action);
      });
    });

    this.shadowRoot.querySelectorAll("[data-days]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this._historyDays = Number(btn.getAttribute("data-days")) || 30;
        this._loadHistory();
      });
    });

    const histFilter = this.shadowRoot.getElementById("history-charger-filter");
    if (histFilter) {
      histFilter.addEventListener("change", (e) => {
        this._historyFilter = e.target.value;
        this._loadHistory();
      });
    }

    const refreshBtn = this.shadowRoot.getElementById("refresh-history");
    if (refreshBtn) {
      refreshBtn.addEventListener("click", () => this._loadHistory());
    }

    const searchInput = this.shadowRoot.getElementById("history-search");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        const pos = e.target.selectionStart;
        this._historySearch = e.target.value;
        this._render();
        const nextInput = this.shadowRoot.getElementById("history-search");
        if (nextInput) {
          nextInput.focus();
          try {
            nextInput.setSelectionRange(pos, pos);
          } catch {
            // ignore
          }
        }
      });
    }

    const simPreset = this.shadowRoot.getElementById("sim-preset-select");
    if (simPreset) {
      simPreset.addEventListener("change", (e) => this._applySimPreset(e.target.value));
    }

    const simAllBtn = this.shadowRoot.getElementById("sim-select-all");
    if (simAllBtn) {
      simAllBtn.addEventListener("click", () => {
        for (const c of this._chargers()) this._simSelectedIds.add(c.id);
        this._scheduleSaveSimConfig();
        this._render();
      });
    }

    const simActiveBtn = this.shadowRoot.getElementById("sim-select-active");
    if (simActiveBtn) {
      simActiveBtn.addEventListener("click", () => {
        const active = this._activeCharger(this._chargers());
        this._simSelectedIds.clear();
        if (active) this._simSelectedIds.add(active.id);
        this._scheduleSaveSimConfig();
        this._render();
      });
    }

    this.shadowRoot.querySelectorAll("[data-sim-toggle-charger]").forEach((cb) => {
      cb.addEventListener("change", (e) => {
        const cid = cb.getAttribute("data-sim-toggle-charger");
        if (e.target.checked) {
          this._simSelectedIds.add(cid);
        } else if (this._simSelectedIds.size > 1) {
          this._simSelectedIds.delete(cid);
        }
        this._scheduleSaveSimConfig();
        this._render();
      });
    });

    this.shadowRoot.querySelectorAll("[data-sim-tariff-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this._simTariffDirty = true;
        this._simTariff.mode = btn.getAttribute("data-sim-tariff-mode");
        this._scheduleSaveSimConfig();
        this._render();
      });
    });

    this.shadowRoot.querySelectorAll("[data-sim-tempo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this._simTariffDirty = true;
        this._simTariff.tempoColor = btn.getAttribute("data-sim-tempo");
        this._scheduleSaveSimConfig();
        this._render();
      });
    });

    const allowRed = this.shadowRoot.getElementById("sim-allow-red-hp");
    if (allowRed) {
      allowRed.addEventListener("change", (e) => {
        this._simTariffDirty = true;
        this._simTariff.tempoAllowRedHp = e.target.checked;
        this._scheduleSaveSimConfig();
        this._render();
      });
    }

    this.shadowRoot.querySelectorAll("[data-sim-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextMode = btn.getAttribute("data-sim-mode");
        const chargers = this._chargers();
        const active = this._activeCharger(chargers);
        const targets = this._simSelectedIds.size
          ? chargers.filter((c) => this._simSelectedIds.has(c.id))
          : active
            ? [active]
            : [];
        for (const c of targets) {
          const cfg = this._simByCharger.get(c.id);
          if (cfg) cfg.mode = nextMode;
        }
        this._scheduleSaveSimConfig();
        this._render();
      });
    });

    this.shadowRoot.querySelectorAll("[data-sim-slot]").forEach((btn) => {
      const idx = Number(btn.getAttribute("data-sim-slot"));
      btn.addEventListener("pointerdown", () => {
        const nextVal = !this._simTariff.hcSlots[idx];
        this._simDragVal = nextVal;
        this._simTariffDirty = true;
        this._simTariff.hcSlots[idx] = nextVal;
        this._simTariff.preset = "custom";
        btn.classList.toggle("hc", nextVal);
        if (!nextVal && this._simTariff.mode === "tempo" && this._simTariff.tempoColor === "red" && !this._simTariff.tempoAllowRedHp) {
          btn.classList.add("red");
        } else {
          btn.classList.remove("red");
        }
      });
      btn.addEventListener("pointerenter", () => {
        if (this._simDragVal === null) return;
        this._simTariffDirty = true;
        this._simTariff.hcSlots[idx] = this._simDragVal;
        this._simTariff.preset = "custom";
        btn.classList.toggle("hc", this._simDragVal);
        if (!this._simDragVal && this._simTariff.mode === "tempo" && this._simTariff.tempoColor === "red" && !this._simTariff.tempoAllowRedHp) {
          btn.classList.add("red");
        } else {
          btn.classList.remove("red");
        }
      });
    });

    const activeForSim = this._activeCharger(this._chargers());
    const simCfg = activeForSim ? this._simByCharger.get(activeForSim.id) : null;

    this.shadowRoot.querySelectorAll("[data-sim-range]").forEach((inp) => {
      const key = inp.getAttribute("data-sim-range");
      inp.addEventListener("input", (e) => {
        if (!simCfg) return;
        const val = Number(e.target.value);
        simCfg[key] = val;
        if (key === "currentSoc" && simCfg.targetSoc < val) {
          simCfg.targetSoc = val;
          const targetInp = this.shadowRoot.querySelector('[data-sim-range="targetSoc"]');
          const targetLbl = this.shadowRoot.querySelector('[data-sim-val="targetSoc"]');
          if (targetInp) targetInp.value = String(val);
          if (targetLbl) targetLbl.textContent = `${val} %`;
        }
        if (key === "targetSoc" && simCfg.currentSoc > val) {
          simCfg.currentSoc = val;
          const curInp = this.shadowRoot.querySelector('[data-sim-range="currentSoc"]');
          const curLbl = this.shadowRoot.querySelector('[data-sim-val="currentSoc"]');
          if (curInp) curInp.value = String(val);
          if (curLbl) curLbl.textContent = `${val} %`;
        }
        const lbl = this.shadowRoot.querySelector(`[data-sim-val="${key}"]`);
        if (lbl) {
          const unit = key === "batteryKwh" ? " kWh" : " %";
          lbl.textContent = `${val}${unit}`;
        }
      });
      inp.addEventListener("change", () => {
        this._scheduleSaveSimConfig();
        this._render();
      });
    });

    this.shadowRoot.querySelectorAll("[data-sim-input]").forEach((inp) => {
      const key = inp.getAttribute("data-sim-input");
      inp.addEventListener("change", (e) => {
        if (!simCfg) return;
        simCfg[key] = e.target.value;
        this._scheduleSaveSimConfig();
        this._render();
      });
    });

    this.shadowRoot.querySelectorAll("[data-sim-num]").forEach((inp) => {
      const key = inp.getAttribute("data-sim-num");
      inp.addEventListener("change", (e) => {
        if (!simCfg) return;
        simCfg[key] = Math.max(110, Math.min(260, Number(e.target.value) || 230));
        this._scheduleSaveSimConfig();
        this._render();
      });
    });

    this.shadowRoot.querySelectorAll("[data-sim-price]").forEach((inp) => {
      const key = inp.getAttribute("data-sim-price");
      inp.addEventListener("change", (e) => {
        const val = Number(e.target.value);
        this._simTariffDirty = true;
        this._simTariff[key] = Number.isFinite(val) && val >= 0 ? val : 0;
        this._scheduleSaveSimConfig();
        this._render();
      });
    });
  }

  _render() {
    if (!this.shadowRoot) return;
    const dark = this._isDark();
    const chargers = this._chargers();
    const active = this._activeCharger(chargers);
    const curLang = this._currentLang();
    const iconFile = dark ? "dark_icon.png" : "icon.png";

    const content = !this._data
      ? `<div class="panel-card empty">${this._esc(this._tr("connecting"))}</div>`
      : !chargers.length || !active
        ? `<div class="panel-card empty">${this._esc(this._tr("no_entities"))}</div>`
        : `
          ${this._renderFleetCards(chargers, active.id)}
          ${this._tab === "overview" ? this._renderOverviewTab(active) : ""}
          ${this._tab === "history" ? this._renderHistoryTab(chargers) : ""}
          ${this._tab === "simulator" ? this._renderSimulatorTab(chargers, active) : ""}
          ${this._tab === "diagnostics" ? this._renderDiagnosticsTab(active) : ""}
          ${this._tab === "info" ? this._renderInfoTab(active) : ""}
        `;

    const tabs = [
      ["overview", this._tr("overview")],
      ["history", this._tr("history")],
      ["simulator", this._tr("simulator")],
      ...(this._data?.options?.show_diagnostics !== false
        ? [["diagnostics", this._tr("diagnostics")]]
        : []),
      ["info", this._tr("info")],
    ];

    const showMenuBtn = Boolean(
      this._narrow || this._hass?.dockedSidebar === "always_hidden"
    );

    this.shadowRoot.innerHTML = `
      <style>${this._styles(dark)}</style>
      <div class="wrap">
        <header class="topbar">
          <div class="brand">
            <button type="button" class="menu-btn ${showMenuBtn ? "visible" : ""}" id="ha-menu-btn" aria-label="${this._esc(this._tr("menu"))}" title="${this._esc(this._tr("menu"))}">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
                <line x1="3" y1="6" x2="21" y2="6"/>
                <line x1="3" y1="12" x2="21" y2="12"/>
                <line x1="3" y1="18" x2="21" y2="18"/>
              </svg>
            </button>
            <div class="brand-logo">
              <img src="/daze_home_static/brand/${iconFile}" alt="Daze Home" data-brand-img="1" />
            </div>
            <div>
              <div class="brand-title">Daze Home</div>
              <div class="brand-sub">${this._esc(this._tr("subtitle"))}</div>
            </div>
          </div>
          <div class="top-controls">
            <nav class="seg" aria-label="Navigation">
              ${tabs
                .map(
                  ([id, label]) =>
                    `<button type="button" class="seg-btn ${
                      this._tab === id ? "active" : ""
                    }" data-tab="${id}">${this._esc(label)}</button>`
                )
                .join("")}
            </nav>
            <select class="select" id="lang-select" aria-label="Language">
              ${DAZE_HOME_LANGS.map(
                (l) => `<option value="${l.code}" ${curLang === l.code ? "selected" : ""}>${l.short}</option>`
              ).join("")}
            </select>
            <button type="button" class="btn btn-ghost btn-xs" id="theme-toggle">${dark ? "☀" : "☾"}</button>
          </div>
        </header>
        ${content}
        <footer class="footer">
          <span>Daze Home · v${this._esc(this._version())}</span>
          <span>daze_home</span>
        </footer>
        ${
          this._toast
            ? `<div class="toast tone-${this._toast.tone}">${this._esc(this._toast.msg)}</div>`
            : ""
        }
      </div>
    `;

    const brandImg = this.shadowRoot.querySelector("[data-brand-img]");
    if (brandImg) {
      brandImg.addEventListener("error", () => {
        if (brandImg.parentElement) {
          brandImg.parentElement.innerHTML = DAZE_HOME_SVG_FALLBACK;
        }
      });
    }

    this._bindEvents();
  }
}

if (!customElements.get("daze-home-panel")) {
  customElements.define("daze-home-panel", DazeHomePanel);
}
