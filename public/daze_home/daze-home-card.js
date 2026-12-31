/**
 * Daze Home — Carte Lovelace native (custom:daze-home-card)
 * Recto : infos utiles et pilotage en direct
 * Verso : historique des sessions de charge et coûts (Recorder Home Assistant)
 * Embarquée automatiquement par custom_components/daze_home (/daze_home_static/daze-home-card.js)
 */

const POWER_WINDOW_MS = 30 * 60 * 1000;
const POWER_MIN_INTERVAL_MS = 5000;
const POWER_MAX_SAMPLES = 2000;

const DAZE_CARD_I18N = {
  fr: {
    title_default: "Dazebox Home",
    charging: "Charge en cours",
    paused: "En pause",
    connected: "Véhicule connecté",
    standby: "En veille",
    error: "Erreur",
    unavailable: "Indisponible",
    power: "Puissance",
    last_5m: "30 min",
    energy: "Énergie session",
    duration: "Durée",
    cost: "Coût estimé",
    tariff: "Tarif énergie",
    tariff_fixed: "Fixe",
    tempo_blue: "Bleu",
    tempo_white: "Blanc",
    tempo_red: "Rouge",
    limit: "Limite",
    grid: "Réseau",
    phases: "Phases",
    temps: "Températures",
    system_ok: "Système OK",
    start: "Démarrer la charge",
    resume: "Reprendre la charge",
    stop: "Mettre en pause",
    sending: "Envoi…",
    sent: "Commande envoyée",
    failed: "Échec de la commande",
    no_charger: "Aucune borne Daze Home détectée",
    connecting: "Connexion à Daze Home…",
    history_link: "Historique",
    back_front: "Retour",
    history_title: "Historique & coûts",
    days_7: "7 j",
    days_30: "30 j",
    days_90: "90 j",
    sessions_count: "Sessions",
    total_energy: "Énergie totale",
    total_cost: "Coût total",
    status_active: "En cours",
    status_done: "Terminée",
    history_loading: "Chargement de l’historique…",
    history_empty: "Aucune session enregistrée sur cette période.",
    history_error: "Impossible de charger l’historique.",
    history_live_only: "Session active uniquement (Recorder inactif)",
    ed_title: "Titre personnalisé (optionnel)",
    ed_charger: "Borne cible",
    ed_auto: "Automatique (première borne)",
    ed_controls: "Afficher les boutons Démarrer / Pause",
    ed_chart: "Afficher la courbe de puissance (30 min)",
    ed_phases: "Afficher phases L1–L3 et températures",
    ed_history: "Afficher le lien Historique (recto / verso)",
    ed_compact: "Mode compact",
    ed_lang: "Langue",
    ed_lang_auto: "Automatique (Home Assistant)",
  },
  en: {
    title_default: "Dazebox Home",
    charging: "Charging",
    paused: "Paused",
    connected: "Vehicle connected",
    standby: "Standby",
    error: "Error",
    unavailable: "Unavailable",
    power: "Power",
    last_5m: "30 min",
    energy: "Session energy",
    duration: "Duration",
    cost: "Est. cost",
    tariff: "Energy tariff",
    tariff_fixed: "Fixed",
    tempo_blue: "Blue",
    tempo_white: "White",
    tempo_red: "Red",
    limit: "Limit",
    grid: "Grid",
    phases: "Phases",
    temps: "Temperatures",
    system_ok: "System OK",
    start: "Start charging",
    resume: "Resume charging",
    stop: "Pause charging",
    sending: "Sending…",
    sent: "Command sent",
    failed: "Command failed",
    no_charger: "No Daze Home charger detected",
    connecting: "Connecting to Daze Home…",
    history_link: "History",
    back_front: "Back",
    history_title: "History & costs",
    days_7: "7 d",
    days_30: "30 d",
    days_90: "90 d",
    sessions_count: "Sessions",
    total_energy: "Total energy",
    total_cost: "Total cost",
    status_active: "Active",
    status_done: "Completed",
    history_loading: "Loading history…",
    history_empty: "No sessions recorded in this period.",
    history_error: "Unable to load history.",
    history_live_only: "Active session only (Recorder inactive)",
    ed_title: "Custom title (optional)",
    ed_charger: "Target charger",
    ed_auto: "Automatic (first charger)",
    ed_controls: "Show Start / Pause buttons",
    ed_chart: "Show power chart (30 min)",
    ed_phases: "Show L1–L3 phases & temperatures",
    ed_history: "Show History link (front / back)",
    ed_compact: "Compact layout",
    ed_lang: "Language",
    ed_lang_auto: "Automatic (Home Assistant)",
  },
  it: {
    title_default: "Dazebox Home",
    charging: "In carica",
    paused: "In pausa",
    connected: "Auto collegata",
    standby: "In attesa",
    error: "Errore",
    unavailable: "Non disponibile",
    power: "Potenza",
    last_5m: "30 min",
    energy: "Energia sessione",
    duration: "Durata",
    cost: "Costo stim.",
    tariff: "Tariffa energia",
    tariff_fixed: "Fissa",
    tempo_blue: "Blu",
    tempo_white: "Bianco",
    tempo_red: "Rosso",
    limit: "Limite",
    grid: "Rete",
    phases: "Fasi",
    temps: "Temperature",
    system_ok: "Sistema OK",
    start: "Avvia ricarica",
    resume: "Riprendi ricarica",
    stop: "Metti in pausa la ricarica",
    sending: "Invio…",
    sent: "Comando inviato",
    failed: "Comando non riuscito",
    no_charger: "Nessuna wallbox Daze Home rilevata",
    connecting: "Connessione a Daze Home…",
    history_link: "Cronologia",
    back_front: "Indietro",
    history_title: "Cronologia e costi",
    days_7: "7 g",
    days_30: "30 g",
    days_90: "90 g",
    sessions_count: "Sessioni",
    total_energy: "Energia totale",
    total_cost: "Costo totale",
    status_active: "In corso",
    status_done: "Completata",
    history_loading: "Caricamento cronologia…",
    history_empty: "Nessuna sessione registrata in questo periodo.",
    history_error: "Impossibile caricare la cronologia.",
    history_live_only: "Solo sessione attiva (Recorder non attivo)",
    ed_title: "Titolo personalizzato (opzionale)",
    ed_charger: "Wallbox di destinazione",
    ed_auto: "Automatica (prima wallbox)",
    ed_controls: "Mostra pulsanti Avvia / Pausa",
    ed_chart: "Mostra grafico potenza (30 min)",
    ed_phases: "Mostra fasi L1–L3 e temperature",
    ed_history: "Mostra link Cronologia (fronte / retro)",
    ed_compact: "Modalità compatta",
    ed_lang: "Lingua",
    ed_lang_auto: "Automatica (Home Assistant)",
  },
  es: {
    title_default: "Dazebox Home",
    charging: "Cargando",
    paused: "En pausa",
    connected: "Vehículo conectado",
    standby: "En espera",
    error: "Error",
    unavailable: "No disponible",
    power: "Potencia",
    last_5m: "30 min",
    energy: "Energía sesión",
    duration: "Duración",
    cost: "Costo est.",
    tariff: "Tarifa eléctrica",
    tariff_fixed: "Fija",
    tempo_blue: "Azul",
    tempo_white: "Blanco",
    tempo_red: "Rojo",
    limit: "Límite",
    grid: "Red",
    phases: "Fases",
    temps: "Temperaturas",
    system_ok: "Sistema OK",
    start: "Iniciar carga",
    resume: "Reanudar carga",
    stop: "Pausar carga",
    sending: "Enviando…",
    sent: "Comando enviado",
    failed: "Error al enviar",
    no_charger: "No se detectó ningún cargador Daze Home",
    connecting: "Conectando a Daze Home…",
    history_link: "Historial",
    back_front: "Volver",
    history_title: "Historial y costos",
    days_7: "7 d",
    days_30: "30 d",
    days_90: "90 d",
    sessions_count: "Sesiones",
    total_energy: "Energía total",
    total_cost: "Costo total",
    status_active: "En curso",
    status_done: "Completada",
    history_loading: "Cargando historial…",
    history_empty: "No hay sesiones registradas en este periodo.",
    history_error: "No se pudo cargar el historial.",
    history_live_only: "Solo sesión activa (Recorder inactivo)",
    ed_title: "Título personalizado (opcional)",
    ed_charger: "Cargador objetivo",
    ed_auto: "Automático (primer cargador)",
    ed_controls: "Mostrar botones Iniciar / Pausar",
    ed_chart: "Mostrar gráfico de potencia (30 min)",
    ed_phases: "Mostrar fases L1–L3 y temperaturas",
    ed_history: "Mostrar enlace Historial (anverso / reverso)",
    ed_compact: "Modo compacto",
    ed_lang: "Idioma",
    ed_lang_auto: "Automático (Home Assistant)",
  },
  zh: {
    title_default: "Dazebox Home",
    charging: "充电中",
    paused: "已暂停",
    connected: "车辆已连接",
    standby: "待机中",
    error: "故障",
    unavailable: "不可用",
    power: "功率",
    last_5m: "30 分钟",
    energy: "本次电量",
    duration: "时长",
    cost: "预估费用",
    tariff: "电价",
    tariff_fixed: "固定",
    tempo_blue: "蓝",
    tempo_white: "白",
    tempo_red: "红",
    limit: "上限",
    grid: "电网",
    phases: "相位",
    temps: "温度",
    system_ok: "系统正常",
    start: "开始充电",
    resume: "继续充电",
    stop: "暂停充电",
    sending: "发送中…",
    sent: "指令已发送",
    failed: "指令失败",
    no_charger: "未检测到 Daze Home 充电桩",
    connecting: "正在连接 Daze Home…",
    history_link: "历史",
    back_front: "返回",
    history_title: "历史记录与费用",
    days_7: "7天",
    days_30: "30天",
    days_90: "90天",
    sessions_count: "次数",
    total_energy: "总电量",
    total_cost: "总费用",
    status_active: "进行中",
    status_done: "已完成",
    history_loading: "正在加载历史…",
    history_empty: "该时间段内无充电记录。",
    history_error: "无法加载历史记录。",
    history_live_only: "仅显示当前会话（Recorder 未启用）",
    ed_title: "自定义标题（可选）",
    ed_charger: "目标充电桩",
    ed_auto: "自动（首个充电桩）",
    ed_controls: "显示开始 / 暂停按钮",
    ed_chart: "显示功率曲线（30 分钟）",
    ed_phases: "显示 L1–L3 相位与温度",
    ed_history: "显示历史记录切换（正反面）",
    ed_compact: "紧凑布局",
    ed_lang: "语言",
    ed_lang_auto: "自动（Home Assistant）",
  },
  ja: {
    title_default: "Dazebox Home",
    charging: "充電中",
    paused: "一時停止",
    connected: "車両接続済み",
    standby: "待機中",
    error: "エラー",
    unavailable: "利用不可",
    power: "電力",
    last_5m: "30分間",
    energy: "セッション電力量",
    duration: "時間",
    cost: "推定コスト",
    tariff: "電気料金単価",
    tariff_fixed: "固定",
    tempo_blue: "青",
    tempo_white: "白",
    tempo_red: "赤",
    limit: "上限",
    grid: "系統",
    phases: "相",
    temps: "温度",
    system_ok: "システム正常",
    start: "充電を開始",
    resume: "充電を再開",
    stop: "充電を一時停止",
    sending: "送信中…",
    sent: "コマンドを送信しました",
    failed: "送信に失敗しました",
    no_charger: "Daze Home 充電器が見つかりません",
    connecting: "Daze Home に接続中…",
    history_link: "履歴",
    back_front: "戻る",
    history_title: "充電履歴とコスト",
    days_7: "7日",
    days_30: "30日",
    days_90: "90日",
    sessions_count: "回数",
    total_energy: "合計電力量",
    total_cost: "合計コスト",
    status_active: "進行中",
    status_done: "完了",
    history_loading: "履歴を読み込み中…",
    history_empty: "この期間のセッション履歴はありません。",
    history_error: "履歴を読み込めませんでした。",
    history_live_only: "現在のセッションのみ表示（Recorder 無効）",
    ed_title: "カスタムタイトル（任意）",
    ed_charger: "対象の充電器",
    ed_auto: "自動（最初の充電器）",
    ed_controls: "開始 / 一時停止ボタンを表示",
    ed_chart: "電力グラフを表示（30分）",
    ed_phases: "L1–L3 相と温度を表示",
    ed_history: "履歴切替リンクを表示（表 / 裏）",
    ed_compact: "コンパクト表示",
    ed_lang: "言語",
    ed_lang_auto: "自動（Home Assistant）",
  },
};

const DAZE_CARD_LOCALES = {
  fr: "fr-FR",
  en: "en-GB",
  it: "it-IT",
  es: "es-ES",
  zh: "zh-CN",
  ja: "ja-JP",
};

const DAZE_CARD_SVG =
  "<svg viewBox='0 0 64 64' fill='none' xmlns='http://www.w3.org/2000/svg' aria-hidden='true'>" +
  "<rect width='64' height='64' rx='14' fill='#1A3DA8'/>" +
  "<path d='M16 14h19c11 0 17 7 17 18s-6 18-17 18H16v-8h18c6 0 10-4 10-10s-4-10-10-10H16v-8zm0 14h14c2.2 0 4 1.8 4 4s-1.8 4-4 4H16v-8z' fill='#fff'/>" +
  "</svg>";

const DAZE_ICON_CLOCK =
  "<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><circle cx='12' cy='12' r='9'/><path d='M12 7v5l3 2'/></svg>";

const DAZE_ICON_BACK =
  "<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M19 12H5'/><path d='m12 19-7-7 7-7'/></svg>";

class DazeHomeCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {
      title: "",
      charger_id: "auto",
      compact: false,
      show_controls: true,
      show_chart: true,
      show_phases: true,
      show_history: true,
      language: "auto",
    };
    this._hass = null;
    this._data = null;
    this._unsub = null;
    this._subscribing = false;
    this._selectedId = null;
    this._busy = false;
    this._feedback = null;
    this._feedbackTimer = null;
    this._samples = new Map();
    this._powerHistoryLoaded = new Set();
    this._sampleTimer = null;

    // État recto / verso (historique + coûts)
    this._side = "front";
    this._animateFlip = false;
    this._historyDays = 30;
    this._historySessions = [];
    this._historySource = "recorder";
    this._historyLoading = false;
    this._historyError = false;
    this._historyLoadedKey = null;
  }

  static getStubConfig() {
    return {
      type: "custom:daze-home-card",
      charger_id: "auto",
      show_controls: true,
      show_chart: true,
      show_phases: true,
      show_history: true,
      compact: false,
    };
  }

  static getConfigElement() {
    return document.createElement("daze-home-card-editor");
  }

  setConfig(config) {
    if (!config) throw new Error("Configuration invalide");
    this._config = {
      title: config.title || "",
      charger_id: config.charger_id || "auto",
      compact: Boolean(config.compact),
      show_controls: config.show_controls !== false,
      show_chart: config.show_chart !== false,
      show_phases: config.show_phases !== false,
      show_history: config.show_history !== false,
      language: config.language || "auto",
    };
    if (!this._config.show_history && this._side === "back") {
      this._side = "front";
    }
    if (this._config.charger_id && this._config.charger_id !== "auto") {
      this._selectedId = this._config.charger_id;
    }
    this._render();
  }

  getCardSize() {
    if (this._side === "back") return 5;
    if (this._config.compact) return 3;
    return this._config.show_chart ? 5 : 4;
  }

  connectedCallback() {
    this._ensureSubscribed();
    this._startSampling();
    this._render();
  }

  disconnectedCallback() {
    if (typeof this._unsub === "function") {
      this._unsub();
      this._unsub = null;
    }
    if (this._sampleTimer) {
      clearInterval(this._sampleTimer);
      this._sampleTimer = null;
    }
    if (this._feedbackTimer) {
      clearTimeout(this._feedbackTimer);
      this._feedbackTimer = null;
    }
  }

  set hass(hass) {
    const prevConn = this._hass?.connection;
    this._hass = hass;
    if (prevConn !== hass?.connection) {
      if (typeof this._unsub === "function") {
        this._unsub();
        this._unsub = null;
      }
      this._ensureSubscribed();
    } else if (this.isConnected && !this._data) {
      this._render();
    }
  }

  _lang() {
    const cfgLang = this._config?.language;
    if (cfgLang && cfgLang !== "auto" && DAZE_CARD_I18N[cfgLang]) return cfgLang;
    const optLang = this._data?.options?.language;
    if (optLang && optLang !== "auto" && DAZE_CARD_I18N[optLang]) return optLang;
    const haLang = String(this._hass?.locale?.language || this._hass?.language || "fr")
      .toLowerCase()
      .slice(0, 2);
    return DAZE_CARD_I18N[haLang] ? haLang : "en";
  }

  _tr(key) {
    const lang = this._lang();
    return DAZE_CARD_I18N[lang]?.[key] || DAZE_CARD_I18N.en?.[key] || key;
  }

  _locale() {
    return DAZE_CARD_LOCALES[this._lang()] || "fr-FR";
  }

  _isDark() {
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
    const v = Number(raw);
    return Number.isFinite(v) ? v : null;
  }

  _val(charger, key) {
    return charger?.values?.[key]?.state ?? null;
  }

  _isOn(charger, key) {
    const v = String(this._val(charger, key) ?? "").toLowerCase();
    return v === "on" || v === "true" || v === "1";
  }

  _fmt(val, dec = 2) {
    if (val === null || val === undefined || !Number.isFinite(val)) return "—";
    return val.toLocaleString(this._locale(), {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec,
    });
  }

  _fmtDuration(min) {
    const m = this._num(min);
    if (m === null || m <= 0) return "—";
    const total = Math.round(m);
    const h = Math.floor(total / 60);
    const rem = total % 60;
    return h > 0 ? `${h}h${String(rem).padStart(2, "0")}` : `${rem} min`;
  }

  _fmtDate(iso) {
    if (!iso) return "—";
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return "—";
    return dt.toLocaleString(this._locale(), {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  _powerKw(charger) {
    const entry = charger?.values?.power;
    const v = this._num(entry?.state);
    if (v === null) return 0;
    return String(entry?.unit || "kW").toLowerCase() === "w" ? v / 1000 : v;
  }

  _limitKw(charger) {
    const amp = this._num(this._val(charger, "max_charging_current"));
    const v1 = this._num(this._val(charger, "voltage_l1")) || 230;
    const v2 = this._num(this._val(charger, "voltage_l2")) || 0;
    const v3 = this._num(this._val(charger, "voltage_l3")) || 0;
    const phases = (v2 > 50 ? 1 : 0) + (v3 > 50 ? 1 : 0) + 1;
    return amp !== null && amp > 0 ? (amp * v1 * phases) / 1000 : 7.4;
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
    return String(entry?.unit || "kWh").toLowerCase() === "wh" ? v / 1000 : v;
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

  _status(charger) {
    const raw = String(this._val(charger, "evse_state") || this._val(charger, "status") || "").toLowerCase();
    const err = String(this._val(charger, "system_error") || "none").toLowerCase();
    const hasErr = err !== "none" && err !== "0" && err !== "unknown" && err !== "unavailable" && err !== "";
    if (hasErr || raw.includes("error")) return { key: "error", label: this._tr("error"), tone: "danger" };
    if (raw === "charging" || this._isOn(charger, "charging") || this._powerKw(charger) > 0.2) {
      return { key: "charging", label: this._tr("charging"), tone: "accent" };
    }
    if (raw.includes("pause") || this._isOn(charger, "paused")) {
      return { key: "paused", label: this._tr("paused"), tone: "warn" };
    }
    if (raw.includes("connected") || raw.includes("preparing") || raw.includes("authorized") || raw.includes("wait")) {
      return { key: "connected", label: this._tr("connected"), tone: "info" };
    }
    if (raw === "unavailable" || raw === "unknown" || raw === "") {
      return { key: "unavailable", label: this._tr("unavailable"), tone: "muted" };
    }
    return { key: "standby", label: this._tr("standby"), tone: "muted" };
  }

  _chargers() {
    const list = this._data?.chargers;
    if (Array.isArray(list) && list.length > 0) return list;
    if (this._data?.values && Object.keys(this._data.values).length > 0) {
      return [{ id: "primary", name: "Dazebox Home", model: "Dazebox Home", values: this._data.values }];
    }
    return [];
  }

  _targetCharger(chargers) {
    if (!chargers.length) return null;
    if (this._config.charger_id && this._config.charger_id !== "auto") {
      const explicit = chargers.find((c) => c.id === this._config.charger_id);
      if (explicit) return explicit;
    }
    if (this._selectedId) {
      const picked = chargers.find((c) => c.id === this._selectedId);
      if (picked) return picked;
    }
    this._selectedId = chargers[0].id;
    return chargers[0];
  }

  _startSampling() {
    if (this._sampleTimer) return;
    this._sampleTimer = setInterval(() => {
      if (!this._data) return;
      this._recordSamples();
      if (this._side === "front" && !this._config.compact && this._config.show_chart) {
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
      this._samples.set(
        c.id,
        list.filter((p) => p.ts >= cutoff).slice(-POWER_MAX_SAMPLES)
      );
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
        if (this._side === "front" && !this._config.compact && this._config.show_chart) {
          this._render();
        }
      } catch (err) {
        console.debug("daze-home-card power history unavailable", err);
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
          this._render();
        },
        { type: "daze_home/dashboard_subscribe" }
      );
    } catch (err) {
      console.error("daze-home-card subscribe error", err);
    } finally {
      this._subscribing = false;
    }
  }

  async _loadHistory(chargerId, force = false) {
    if (!this._hass?.callWS || !chargerId) return;
    const key = `${chargerId}:${this._historyDays}`;
    if (!force && this._historyLoadedKey === key && !this._historyError) return;
    if (this._historyLoading) return;

    this._historyLoading = true;
    this._historyError = false;
    this._render();
    try {
      const res = await this._hass.callWS({
        type: "daze_home/dashboard_history",
        charger_id: chargerId,
        days: this._historyDays,
      });
      this._historySessions = Array.isArray(res?.sessions) ? res.sessions : [];
      this._historySource = res?.source || "recorder";
      this._historyLoadedKey = key;
    } catch (err) {
      console.error("daze-home-card history error", err);
      this._historyError = true;
    } finally {
      this._historyLoading = false;
      this._render();
    }
  }

  _flipSide(nextSide, chargerId) {
    if (this._side === nextSide) return;
    this._side = nextSide;
    this._animateFlip = true;
    if (nextSide === "back" && chargerId) {
      this._loadHistory(chargerId);
    } else {
      this._render();
    }
  }

  async _sendAction(chargerId, action) {
    if (!this._hass?.callWS || this._busy) return;
    this._busy = true;
    this._render();
    try {
      await this._hass.callWS({
        type: "daze_home/dashboard_action",
        charger_id: chargerId,
        action,
      });
      this._setFeedback(this._tr("sent"), "accent");
    } catch (err) {
      console.error("daze-home-card action error", err);
      this._setFeedback(this._tr("failed"), "danger");
    } finally {
      this._busy = false;
      this._render();
    }
  }

  _setFeedback(msg, tone) {
    this._feedback = { msg, tone };
    if (this._feedbackTimer) clearTimeout(this._feedbackTimer);
    this._feedbackTimer = setTimeout(() => {
      this._feedback = null;
      this._render();
    }, 2400);
  }

  _styles(dark) {
    return `
      :host {
        display: block;
        --dz-accent: ${dark ? "#2DD4BF" : "#0F766E"};
        --dz-accent-fg: #FFFFFF;
        --dz-warn: ${dark ? "#F59E0B" : "#B45309"};
        --dz-info: ${dark ? "#38BDF8" : "#0369A1"};
        --dz-danger: ${dark ? "#F87171" : "#B91C1C"};
        --dz-muted: var(--secondary-text-color, ${dark ? "#94A3B8" : "#64748B"});
        --dz-text: var(--primary-text-color, ${dark ? "#F1F5F9" : "#0F172A"});
        --dz-border: var(--divider-color, ${dark ? "rgba(148,163,184,.18)" : "rgba(15,23,42,.1)"});
        --dz-sub: ${dark ? "rgba(255,255,255,.04)" : "rgba(15,23,42,.03)"};
        --dz-track: ${dark ? "rgba(148,163,184,.2)" : "rgba(15,23,42,.1)"};
      }
      * { box-sizing: border-box; }
      ha-card {
        overflow: hidden;
        color: var(--dz-text);
        perspective: 1100px;
      }
      @keyframes dzFlipIn {
        from { opacity: 0.2; transform: rotateY(12deg) scale(0.99); }
        to { opacity: 1; transform: rotateY(0deg) scale(1); }
      }
      .card-inner {
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .flip-in {
        animation: dzFlipIn .24s cubic-bezier(.16,1,.3,1);
      }
      .head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .head-left {
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
      }
      .logo {
        width: 38px;
        height: 38px;
        border-radius: 10px;
        overflow: hidden;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .logo img, .logo svg { width: 100%; height: 100%; object-fit: cover; display: block; }
      .title-wrap { min-width: 0; }
      .title {
        font-size: 15px;
        font-weight: 700;
        line-height: 1.25;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .sub {
        font-size: 12px;
        color: var(--dz-muted);
        margin-top: 2px;
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .head-right {
        flex-shrink: 0;
        display: flex;
        align-items: center;
      }
      .status-pill {
        display: inline-flex;
        align-items: center;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 600;
        white-space: nowrap;
        background: var(--dz-sub);
        border: 1px solid var(--dz-border);
      }
      .gauge-section {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 2px 0;
      }
      .gauge-wrap {
        position: relative;
        width: 148px;
        height: 132px;
      }
      .gauge-wrap.compact {
        width: 126px;
        height: 112px;
      }
      .gauge-svg { width: 100%; height: 100%; display: block; }
      .gauge-center {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding-top: 8px;
      }
      .gauge-val {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-variant-numeric: tabular-nums;
        font-size: 28px;
        font-weight: 700;
        line-height: 1.05;
        color: var(--dz-text);
      }
      .gauge-wrap.compact .gauge-val { font-size: 24px; }
      .gauge-unit {
        font-size: 13px;
        font-weight: 500;
        color: var(--dz-muted);
        margin-top: 2px;
      }
      .gauge-meta {
        font-size: 11px;
        color: var(--dz-muted);
        font-variant-numeric: tabular-nums;
        margin-top: -6px;
      }
      .tone-accent { color: var(--dz-accent); font-weight: 600; }
      .tone-warn { color: var(--dz-warn); font-weight: 600; }
      .tone-info { color: var(--dz-info); font-weight: 600; }
      .tone-danger { color: var(--dz-danger); font-weight: 600; }
      .tone-muted { color: var(--dz-muted); }
      .stroke-accent { stroke: var(--dz-accent); }
      .stroke-warn { stroke: var(--dz-warn); }
      .stroke-info { stroke: var(--dz-info); }
      .stroke-danger { stroke: var(--dz-danger); }
      .stroke-muted { stroke: var(--dz-muted); opacity: .45; }
      .spark-box {
        background: var(--dz-sub);
        border: 1px solid var(--dz-border);
        border-radius: 10px;
        padding: 9px 11px 6px;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .spark-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 11px;
        color: var(--dz-muted);
      }
      .spark-title { font-weight: 600; color: var(--dz-text); }
      .sparkline {
        width: 100%;
        height: 64px;
        display: block;
      }
      .metrics {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 8px;
      }
      .metrics-3 {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }
      .metric {
        background: var(--dz-sub);
        border: 1px solid var(--dz-border);
        border-radius: 10px;
        padding: 9px 10px;
        min-width: 0;
      }
      .m-lbl { font-size: 11px; color: var(--dz-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .m-val {
        margin-top: 3px;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-variant-numeric: tabular-nums;
        font-size: 14px;
        font-weight: 700;
        white-space: nowrap;
      }
      .m-val small { font-size: 11px; font-weight: 500; color: var(--dz-muted); }
      .tariff-strip {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 8px 11px;
        border-radius: 10px;
        background: var(--dz-sub);
        border: 1px solid var(--dz-border);
        font-size: 12px;
      }
      .tariff-lbl {
        color: var(--dz-muted);
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .tariff-tag { color: var(--dz-accent); font-weight: 600; }
      .tariff-val {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-variant-numeric: tabular-nums;
        font-size: 13px;
        font-weight: 700;
        color: var(--dz-text);
        white-space: nowrap;
        flex-shrink: 0;
      }
      .tariff-val small { font-size: 11px; font-weight: 500; color: var(--dz-muted); }
      .details {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px 14px;
        padding-top: 10px;
        border-top: 1px solid var(--dz-border);
        font-size: 12px;
        color: var(--dz-muted);
      }
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums; color: var(--dz-text); }
      .charger-sel {
        background: transparent;
        color: var(--dz-text);
        border: 1px solid var(--dz-border);
        border-radius: 7px;
        padding: 3px 8px;
        font-size: 12px;
        cursor: pointer;
      }
      .actions {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .btn {
        border: 1px solid var(--dz-border);
        border-radius: 10px;
        padding: 10px 12px;
        font: 600 13px/1.1 inherit;
        cursor: pointer;
        transition: opacity .15s, filter .15s, background .15s;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .btn:disabled { opacity: .5; cursor: not-allowed; }
      .btn-primary {
        background: var(--dz-accent);
        border-color: transparent;
        color: var(--dz-accent-fg);
      }
      .btn-primary:hover:not(:disabled) { filter: brightness(0.92); }
      .btn-stop {
        background: var(--dz-sub);
        color: var(--dz-text);
      }
      .btn-stop:hover:not(:disabled) { background: var(--dz-track); }
      .flip-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding-top: 2px;
      }
      .flip-link {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: transparent;
        border: none;
        padding: 4px 2px;
        font: 600 12px/1.2 inherit;
        color: var(--dz-accent);
        cursor: pointer;
        transition: opacity .15s;
      }
      .flip-link:hover { opacity: .78; text-decoration: underline; }
      .back-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .back-title {
        font-size: 14px;
        font-weight: 700;
        color: var(--dz-text);
      }
      .seg {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        padding: 3px;
        border-radius: 8px;
        background: var(--dz-sub);
        border: 1px solid var(--dz-border);
      }
      .seg-btn {
        border: none;
        background: transparent;
        color: var(--dz-muted);
        border-radius: 6px;
        padding: 4px 8px;
        font: 600 11px/1.1 inherit;
        cursor: pointer;
      }
      .seg-btn.active {
        background: var(--dz-accent);
        color: var(--dz-accent-fg);
      }
      .sess-list {
        display: flex;
        flex-direction: column;
        border: 1px solid var(--dz-border);
        border-radius: 10px;
        overflow: hidden;
        max-height: 240px;
        overflow-y: auto;
      }
      .sess-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 9px 11px;
        border-bottom: 1px solid var(--dz-border);
        font-size: 12px;
      }
      .sess-row:last-child { border-bottom: none; }
      .sess-main { min-width: 0; }
      .sess-date { font-weight: 600; color: var(--dz-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .sess-meta { font-size: 11px; color: var(--dz-muted); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .sess-right {
        text-align: right;
        flex-shrink: 0;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-variant-numeric: tabular-nums;
      }
      .sess-cost { font-size: 13px; font-weight: 700; color: var(--dz-text); }
      .sess-energy { font-size: 11px; color: var(--dz-muted); margin-top: 1px; }
      .note { font-size: 11px; color: var(--dz-muted); }
      .feedback { font-size: 12px; text-align: center; }
      .empty { padding: 24px 16px; text-align: center; font-size: 13px; color: var(--dz-muted); }
      @media (max-width: 480px) {
        .metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
    `;
  }

  _toneColor(tone, dark) {
    if (tone === "warn") return dark ? "#F59E0B" : "#B45309";
    if (tone === "info") return dark ? "#38BDF8" : "#0369A1";
    if (tone === "danger") return dark ? "#F87171" : "#B91C1C";
    if (tone === "muted") return dark ? "#94A3B8" : "#64748B";
    return dark ? "#2DD4BF" : "#0F766E";
  }

  _renderSparkline(charger, tone, dark) {
    const now = Date.now();
    const windowStart = now - POWER_WINDOW_MS;
    const raw = (this._samples.get(charger.id) || []).filter((p) => p.ts >= windowStart);
    const curKw = this._powerKw(charger);
    const maxKw = Math.max(this._limitKw(charger), 3.7, curKw, ...raw.map((p) => p.kw));
    const width = 460;
    const height = 84;
    const padX = 6;
    const padY = 8;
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
    const spanX = width - padX * 2;
    const xOf = (ts) =>
      padX + Math.max(0, Math.min(1, (ts - windowStart) / POWER_WINDOW_MS)) * spanX;
    const coords = pts.map((p) => {
      const x = xOf(p.ts);
      const y = height - padY - (Math.min(p.kw, maxKw) / maxKw) * (height - padY * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const firstX = xOf(pts[0].ts).toFixed(1);
    const lastX = xOf(pts[pts.length - 1].ts).toFixed(1);
    const areaCoords = `${firstX},${height - padY} ${coords.join(" ")} ${lastX},${height - padY}`;
    const stroke = this._toneColor(tone, dark);
    return `
      <div class="spark-box">
        <div class="spark-head">
          <span class="spark-title">${this._esc(this._tr("power"))}</span>
          <span>${this._esc(this._tr("last_5m"))}</span>
        </div>
        <svg class="sparkline" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="dzCardGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${stroke}" stop-opacity="0.28"/>
              <stop offset="100%" stop-color="${stroke}" stop-opacity="0.02"/>
            </linearGradient>
          </defs>
          <line x1="${padX}" y1="${height - padY}" x2="${width - padX}" y2="${height - padY}" stroke="var(--dz-border)" stroke-width="1"/>
          <polygon points="${areaCoords}" fill="url(#dzCardGrad)"/>
          <polyline points="${coords.join(" ")}" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
    `;
  }

  _renderGauge(powerKw, limitKw, tone, compact = false) {
    const ratio = limitKw > 0 ? Math.max(0, Math.min(1, powerKw / limitKw)) : 0;
    const r = 56;
    const circ = 2 * Math.PI * r;
    const arc = circ * 0.7;
    const dash = arc * ratio;
    const pct = Math.round(ratio * 100);
    const strokeCls = `stroke-${tone || "accent"}`;
    const wrapCls = compact ? "gauge-wrap compact" : "gauge-wrap";
    return `
      <div class="gauge-section">
        <div class="${wrapCls}">
          <svg viewBox="0 0 150 134" class="gauge-svg" aria-hidden="true">
            <circle cx="75" cy="75" r="${r}" fill="none" stroke="var(--dz-track)" stroke-width="12"
              stroke-linecap="round" stroke-dasharray="${arc.toFixed(2)} ${circ.toFixed(2)}" transform="rotate(144 75 75)"/>
            ${
              ratio > 0.005
                ? `<circle cx="75" cy="75" r="${r}" fill="none" class="${strokeCls}" stroke-width="12"
                    stroke-linecap="round" stroke-dasharray="${dash.toFixed(2)} ${circ.toFixed(2)}" transform="rotate(144 75 75)"/>`
                : ""
            }
          </svg>
          <div class="gauge-center">
            <div class="gauge-val">${this._fmt(powerKw, 2)}</div>
            <div class="gauge-unit">kW</div>
          </div>
        </div>
        <div class="gauge-meta">${pct}% / ${this._fmt(limitKw, 1)} kW</div>
      </div>
    `;
  }

  _renderBackFace(charger, title, flipCls) {
    const tariff = this._tariff(charger);
    const sessions = this._historySessions || [];
    const totalEnergy = sessions.reduce((acc, s) => acc + (this._num(s.energy_kwh) || 0), 0);
    const totalCost = sessions.reduce((acc, s) => {
      const c = this._num(s.estimated_cost);
      if (c !== null) return acc + c;
      const e = this._num(s.energy_kwh);
      return e !== null && tariff.price !== null ? acc + e * tariff.price : acc;
    }, 0);
    const currency = sessions.find((s) => s.currency_symbol)?.currency_symbol || tariff.symbol || "€";
    const hasCost = sessions.some((s) => s.estimated_cost !== null && s.estimated_cost !== undefined) || tariff.price !== null;

    let bodyHtml = "";
    if (this._historyLoading) {
      bodyHtml = `<div class="empty">${this._esc(this._tr("history_loading"))}</div>`;
    } else if (this._historyError) {
      bodyHtml = `<div class="empty tone-danger">${this._esc(this._tr("history_error"))}</div>`;
    } else if (!sessions.length) {
      bodyHtml = `<div class="empty">${this._esc(this._tr("history_empty"))}</div>`;
    } else {
      bodyHtml = `
        <div class="sess-list">
          ${sessions
            .slice(0, 20)
            .map((s) => {
              const e = this._num(s.energy_kwh) || 0;
              const rawCost = this._num(s.estimated_cost);
              const costVal = rawCost !== null ? rawCost : tariff.price !== null ? e * tariff.price : null;
              const sym = s.currency_symbol || currency;
              const stLbl = s.status === "active" ? this._tr("status_active") : this._tr("status_done");
              const stCls = s.status === "active" ? "tone-accent" : "tone-muted";
              const metaParts = [
                `<span class="${stCls}">${this._esc(stLbl)}</span>`,
                this._esc(this._fmtDuration(s.duration_min)),
              ];
              if (s.user) metaParts.push(this._esc(s.user));
              return `
                <div class="sess-row">
                  <div class="sess-main">
                    <div class="sess-date">${this._esc(this._fmtDate(s.start_time))}</div>
                    <div class="sess-meta">${metaParts.join(" · ")}</div>
                  </div>
                  <div class="sess-right">
                    <div class="sess-cost">${costVal !== null ? `${this._fmt(costVal, 2)} ${this._esc(sym)}` : "—"}</div>
                    <div class="sess-energy">${this._fmt(e, 2)} kWh</div>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      `;
    }

    return `
      <div class="card-inner ${flipCls}">
        <div class="back-head">
          <button type="button" class="flip-link" id="card-flip-front">
            ${DAZE_ICON_BACK}
            <span>${this._esc(this._tr("back_front"))}</span>
          </button>
          <div class="seg" role="group">
            ${[7, 30, 90]
              .map(
                (d) =>
                  `<button type="button" class="seg-btn ${this._historyDays === d ? "active" : ""}" data-hist-days="${d}">${this._esc(
                    this._tr(`days_${d}`)
                  )}</button>`
              )
              .join("")}
          </div>
        </div>

        <div class="head">
          <div class="title-wrap">
            <div class="back-title">${this._esc(this._tr("history_title"))}</div>
            <div class="sub">${this._esc(title)}</div>
          </div>
        </div>

        <div class="metrics-3">
          <div class="metric">
            <div class="m-lbl">${this._esc(this._tr("sessions_count"))}</div>
            <div class="m-val">${sessions.length}</div>
          </div>
          <div class="metric">
            <div class="m-lbl">${this._esc(this._tr("total_energy"))}</div>
            <div class="m-val">${this._fmt(totalEnergy, 2)} <small>kWh</small></div>
          </div>
          <div class="metric">
            <div class="m-lbl">${this._esc(this._tr("total_cost"))}</div>
            <div class="m-val">${hasCost ? `${this._fmt(totalCost, 2)} <small>${this._esc(currency)}</small>` : "—"}</div>
          </div>
        </div>

        ${bodyHtml}

        ${
          this._historySource === "live_only" && !this._historyLoading
            ? `<div class="note">${this._esc(this._tr("history_live_only"))}</div>`
            : ""
        }
      </div>
    `;
  }

  _render() {
    if (!this.shadowRoot) return;
    const dark = this._isDark();
    const iconFile = dark ? "dark_icon.png" : "icon.png";
    const chargers = this._chargers();
    const charger = this._targetCharger(chargers);

    if (!this._data) {
      this.shadowRoot.innerHTML = `<style>${this._styles(dark)}</style><ha-card><div class="empty">${this._esc(this._tr("connecting"))}</div></ha-card>`;
      return;
    }

    if (!charger) {
      this.shadowRoot.innerHTML = `<style>${this._styles(dark)}</style><ha-card><div class="empty">${this._esc(this._tr("no_charger"))}</div></ha-card>`;
      return;
    }

    const title = this._config.title || charger.name || this._tr("title_default");
    const flipCls = this._animateFlip ? "flip-in" : "";
    this._animateFlip = false;

    if (this._side === "back" && this._config.show_history) {
      this.shadowRoot.innerHTML = `
        <style>${this._styles(dark)}</style>
        <ha-card>
          ${this._renderBackFace(charger, title, flipCls)}
        </ha-card>
      `;

      this.shadowRoot.getElementById("card-flip-front")?.addEventListener("click", () => {
        this._flipSide("front", charger.id);
      });

      this.shadowRoot.querySelectorAll("[data-hist-days]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const days = Number(btn.getAttribute("data-hist-days"));
          if (days && days !== this._historyDays) {
            this._historyDays = days;
            this._loadHistory(charger.id, true);
          }
        });
      });
      return;
    }

    const st = this._status(charger);
    const kw = this._powerKw(charger);
    const lim = this._limitKw(charger);
    const kwh = this._sessionKwh(charger);
    const grid = this._gridKw(charger);
    const dur = this._val(charger, "session_duration");
    const tariff = this._tariff(charger);
    const tariffTag = this._tariffTag(tariff);
    const cost = tariff.price !== null ? kwh * tariff.price : null;

    const c1 = this._num(this._val(charger, "charging_current_l1"));
    const c2 = this._num(this._val(charger, "charging_current_l2"));
    const c3 = this._num(this._val(charger, "charging_current_l3"));
    const tCase = this._num(this._val(charger, "case_temperature"));
    const tBoard = this._num(this._val(charger, "board_temperature"));
    const errRaw = this._val(charger, "system_error");
    const errText =
      !errRaw || errRaw === "none" || errRaw === "0" || errRaw === "unknown"
        ? this._tr("system_ok")
        : String(errRaw);

    const availCmd = String(this._val(charger, "available_charge_command") ?? "");
    const canResume = st.key === "paused" || availCmd === "3";
    const primaryAction = canResume ? "resume" : "start";
    const primaryLabel = canResume ? this._tr("resume") : this._tr("start");
    const isCharging = st.key === "charging";
    const showSwitcher = chargers.length > 1 && (!this._config.charger_id || this._config.charger_id === "auto");

    this.shadowRoot.innerHTML = `
      <style>${this._styles(dark)}</style>
      <ha-card>
        <div class="card-inner ${flipCls}">
          <div class="head">
            <div class="head-left">
              <div class="logo">
                <img src="/daze_home_static/brand/${iconFile}" alt="Daze Home" data-card-img="1" />
              </div>
              <div class="title-wrap">
                <div class="title">${this._esc(title)}</div>
                <div class="sub">
                  <span class="tone-${st.tone}">${this._esc(st.label)}</span>
                  ${
                    showSwitcher
                      ? `<select class="charger-sel" id="card-charger-select">${chargers
                          .map(
                            (c) =>
                              `<option value="${this._esc(c.id)}" ${c.id === charger.id ? "selected" : ""}>${this._esc(c.name)}</option>`
                          )
                          .join("")}</select>`
                      : `<span>· ${this._esc(charger.model || "Dazebox Home")}</span>`
                  }
                </div>
              </div>
            </div>
            <div class="head-right">
              <span class="status-pill tone-${st.tone}">${this._esc(st.label)}</span>
            </div>
          </div>

          ${this._renderGauge(kw, lim, st.tone, this._config.compact)}

          ${!this._config.compact && this._config.show_chart ? this._renderSparkline(charger, st.tone, dark) : ""}

          <div class="metrics">
            <div class="metric">
              <div class="m-lbl">${this._esc(this._tr("energy"))}</div>
              <div class="m-val">${this._fmt(kwh, 2)} <small>kWh</small></div>
            </div>
            <div class="metric">
              <div class="m-lbl">${this._esc(this._tr("duration"))}</div>
              <div class="m-val">${this._esc(this._fmtDuration(dur))}</div>
            </div>
            <div class="metric">
              <div class="m-lbl">${this._esc(this._tr("cost"))}${tariffTag ? ` (${this._esc(tariffTag)})` : ""}</div>
              <div class="m-val">${cost !== null ? `${this._fmt(cost, 2)} <small>${this._esc(tariff.symbol)}</small>` : "—"}</div>
            </div>
            <div class="metric">
              <div class="m-lbl">${this._esc(this._tr("grid"))}</div>
              <div class="m-val">${this._fmt(grid, 2)} <small>kW</small></div>
            </div>
          </div>

          <div class="tariff-strip">
            <span class="tariff-lbl">${this._esc(this._tr("tariff"))}${tariffTag ? ` <span class="tariff-tag">· ${this._esc(tariffTag)}</span>` : ""}</span>
            <span class="tariff-val">${tariff.price !== null ? `${this._fmt(tariff.price, 4)} <small>${this._esc(tariff.symbol)}/kWh</small>` : "—"}</span>
          </div>

          ${
            !this._config.compact && this._config.show_phases
              ? `
          <div class="details">
            <span>${this._esc(this._tr("phases"))}: <span class="mono">${this._fmt(c1, 1)} / ${this._fmt(c2, 1)} / ${this._fmt(c3, 1)} A</span></span>
            <span>${this._esc(this._tr("temps"))}: <span class="mono">${this._fmt(tCase, 0)}° / ${this._fmt(tBoard, 0)}°C</span></span>
            <span class="${st.key === "error" ? "tone-danger" : ""}">${this._esc(errText)}</span>
          </div>`
              : ""
          }

          ${
            this._config.show_controls
              ? `
          <div class="actions">
            <button type="button" class="btn btn-primary" data-card-action="${primaryAction}" ${this._busy || isCharging ? "disabled" : ""}>
              ${this._esc(this._busy ? this._tr("sending") : primaryLabel)}
            </button>
            <button type="button" class="btn btn-stop" data-card-action="stop" ${this._busy || (!isCharging && st.key !== "connected") ? "disabled" : ""}>
              ${this._esc(this._tr("stop"))}
            </button>
          </div>`
              : ""
          }

          ${
            this._config.show_history
              ? `
          <div class="flip-bar">
            <button type="button" class="flip-link" id="card-flip-back">
              ${DAZE_ICON_CLOCK}
              <span>${this._esc(this._tr("history_link"))}</span>
            </button>
            ${
              this._feedback
                ? `<span class="feedback tone-${this._feedback.tone}">${this._esc(this._feedback.msg)}</span>`
                : ""
            }
          </div>`
              : this._feedback
                ? `<div class="feedback tone-${this._feedback.tone}">${this._esc(this._feedback.msg)}</div>`
                : ""
          }
        </div>
      </ha-card>
    `;

    const img = this.shadowRoot.querySelector("[data-card-img]");
    if (img) {
      img.addEventListener("error", () => {
        if (img.parentElement) img.parentElement.innerHTML = DAZE_CARD_SVG;
      });
    }

    const sel = this.shadowRoot.getElementById("card-charger-select");
    if (sel) {
      sel.addEventListener("change", (e) => {
        this._selectedId = e.target.value;
        this._historyLoadedKey = null;
        this._render();
      });
    }

    this.shadowRoot.getElementById("card-flip-back")?.addEventListener("click", () => {
      this._flipSide("back", charger.id);
    });

    this.shadowRoot.querySelectorAll("[data-card-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.getAttribute("data-card-action");
        this._sendAction(charger.id, action);
      });
    });
  }
}

class DazeHomeCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._chargers = [];
    this._loadedChargers = false;
  }

  setConfig(config) {
    this._config = { ...config };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._loadedChargers && hass?.connection) {
      this._loadedChargers = true;
      hass.connection
        .subscribeMessage(
          (payload) => {
            if (Array.isArray(payload?.chargers)) {
              this._chargers = payload.chargers;
              this._render();
            }
          },
          { type: "daze_home/dashboard_subscribe" }
        )
        .then((unsub) => {
          setTimeout(() => typeof unsub === "function" && unsub(), 1500);
        })
        .catch(() => {});
    }
  }

  _esc(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  _tr(key) {
    const cfgLang = this._config?.language;
    const haLang = String(this._hass?.locale?.language || "fr").toLowerCase().slice(0, 2);
    const lang = cfgLang && cfgLang !== "auto" && DAZE_CARD_I18N[cfgLang] ? cfgLang : DAZE_CARD_I18N[haLang] ? haLang : "en";
    return DAZE_CARD_I18N[lang]?.[key] || DAZE_CARD_I18N.en?.[key] || key;
  }

  _emit(patch) {
    this._config = { ...this._config, ...patch };
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: this._config },
        bubbles: true,
        composed: true,
      })
    );
    this._render();
  }

  _render() {
    if (!this.shadowRoot) return;
    const chargerId = this._config.charger_id || "auto";
    const lang = this._config.language || "auto";
    this.shadowRoot.innerHTML = `
      <style>
        .ed { display: flex; flex-direction: column; gap: 12px; padding: 8px 0; font: 400 13px system-ui, sans-serif; color: var(--primary-text-color); }
        label.field { display: flex; flex-direction: column; gap: 5px; font-weight: 500; }
        input[type=text], select { padding: 8px 10px; border-radius: 8px; border: 1px solid var(--divider-color, #cbd5e1); background: var(--card-background-color, #fff); color: var(--primary-text-color); font: inherit; }
        label.chk { display: flex; align-items: center; gap: 8px; cursor: pointer; }
      </style>
      <div class="ed">
        <label class="field">
          <span>${this._esc(this._tr("ed_title"))}</span>
          <input type="text" id="ed-title" value="${this._esc(this._config.title || "")}" />
        </label>
        <label class="field">
          <span>${this._esc(this._tr("ed_charger"))}</span>
          <select id="ed-charger">
            <option value="auto" ${chargerId === "auto" ? "selected" : ""}>${this._esc(this._tr("ed_auto"))}</option>
            ${this._chargers
              .map(
                (c) =>
                  `<option value="${this._esc(c.id)}" ${chargerId === c.id ? "selected" : ""}>${this._esc(c.name)}</option>`
              )
              .join("")}
          </select>
        </label>
        <label class="field">
          <span>${this._esc(this._tr("ed_lang"))}</span>
          <select id="ed-lang">
            <option value="auto" ${lang === "auto" ? "selected" : ""}>${this._esc(this._tr("ed_lang_auto"))}</option>
            <option value="fr" ${lang === "fr" ? "selected" : ""}>Français</option>
            <option value="en" ${lang === "en" ? "selected" : ""}>English</option>
            <option value="it" ${lang === "it" ? "selected" : ""}>Italiano</option>
            <option value="es" ${lang === "es" ? "selected" : ""}>Español</option>
            <option value="zh" ${lang === "zh" ? "selected" : ""}>中文</option>
            <option value="ja" ${lang === "ja" ? "selected" : ""}>日本語</option>
          </select>
        </label>
        <label class="chk">
          <input type="checkbox" id="ed-controls" ${this._config.show_controls !== false ? "checked" : ""} />
          <span>${this._esc(this._tr("ed_controls"))}</span>
        </label>
        <label class="chk">
          <input type="checkbox" id="ed-chart" ${this._config.show_chart !== false ? "checked" : ""} />
          <span>${this._esc(this._tr("ed_chart"))}</span>
        </label>
        <label class="chk">
          <input type="checkbox" id="ed-phases" ${this._config.show_phases !== false ? "checked" : ""} />
          <span>${this._esc(this._tr("ed_phases"))}</span>
        </label>
        <label class="chk">
          <input type="checkbox" id="ed-history" ${this._config.show_history !== false ? "checked" : ""} />
          <span>${this._esc(this._tr("ed_history"))}</span>
        </label>
        <label class="chk">
          <input type="checkbox" id="ed-compact" ${this._config.compact ? "checked" : ""} />
          <span>${this._esc(this._tr("ed_compact"))}</span>
        </label>
      </div>
    `;

    this.shadowRoot.getElementById("ed-title")?.addEventListener("change", (e) => this._emit({ title: e.target.value }));
    this.shadowRoot.getElementById("ed-charger")?.addEventListener("change", (e) => this._emit({ charger_id: e.target.value }));
    this.shadowRoot.getElementById("ed-lang")?.addEventListener("change", (e) => this._emit({ language: e.target.value }));
    this.shadowRoot.getElementById("ed-controls")?.addEventListener("change", (e) => this._emit({ show_controls: e.target.checked }));
    this.shadowRoot.getElementById("ed-chart")?.addEventListener("change", (e) => this._emit({ show_chart: e.target.checked }));
    this.shadowRoot.getElementById("ed-phases")?.addEventListener("change", (e) => this._emit({ show_phases: e.target.checked }));
    this.shadowRoot.getElementById("ed-history")?.addEventListener("change", (e) => this._emit({ show_history: e.target.checked }));
    this.shadowRoot.getElementById("ed-compact")?.addEventListener("change", (e) => this._emit({ compact: e.target.checked }));
  }
}

if (!customElements.get("daze-home-card")) {
  customElements.define("daze-home-card", DazeHomeCard);
}
if (!customElements.get("daze-home-card-editor")) {
  customElements.define("daze-home-card-editor", DazeHomeCardEditor);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "daze-home-card")) {
  window.customCards.push({
    type: "daze-home-card",
    name: "Daze Home — Borne de recharge",
    description: "Carte recto-verso : infos temps réel et pilotage au recto, historique des sessions et coûts au verso.",
    preview: true,
  });
}
