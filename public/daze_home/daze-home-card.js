/**
 * Daze Home — Carte Lovelace native (custom:daze-home-card)
 * Embarquée automatiquement par custom_components/daze_home (/daze_home_static/daze-home-card.js)
 */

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
    energy: "Énergie session",
    duration: "Durée",
    cost: "Coût estimé",
    limit: "Limite",
    grid: "Réseau",
    phases: "Phases",
    temps: "Températures",
    system_ok: "Système OK",
    start: "Démarrer la charge",
    resume: "Reprendre la charge",
    stop: "Arrêter la charge",
    sending: "Envoi…",
    sent: "Commande envoyée",
    failed: "Échec de la commande",
    no_charger: "Aucune borne Daze Home détectée",
    connecting: "Connexion à Daze Home…",
    ed_title: "Titre personnalisé (optionnel)",
    ed_charger: "Borne cible",
    ed_auto: "Automatique (première borne)",
    ed_controls: "Afficher les boutons Démarrer / Arrêter",
    ed_phases: "Afficher phases L1–L3 et températures",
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
    energy: "Session energy",
    duration: "Duration",
    cost: "Est. cost",
    limit: "Limit",
    grid: "Grid",
    phases: "Phases",
    temps: "Temperatures",
    system_ok: "System OK",
    start: "Start charging",
    resume: "Resume charging",
    stop: "Stop charging",
    sending: "Sending…",
    sent: "Command sent",
    failed: "Command failed",
    no_charger: "No Daze Home charger detected",
    connecting: "Connecting to Daze Home…",
    ed_title: "Custom title (optional)",
    ed_charger: "Target charger",
    ed_auto: "Automatic (first charger)",
    ed_controls: "Show Start / Stop buttons",
    ed_phases: "Show L1–L3 phases & temperatures",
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
    energy: "Energia sessione",
    duration: "Durata",
    cost: "Costo stim.",
    limit: "Limite",
    grid: "Rete",
    phases: "Fasi",
    temps: "Temperature",
    system_ok: "Sistema OK",
    start: "Avvia ricarica",
    resume: "Riprendi ricarica",
    stop: "Ferma ricarica",
    sending: "Invio…",
    sent: "Comando inviato",
    failed: "Comando non riuscito",
    no_charger: "Nessuna wallbox Daze Home rilevata",
    connecting: "Connessione a Daze Home…",
    ed_title: "Titolo personalizzato (opzionale)",
    ed_charger: "Wallbox di destinazione",
    ed_auto: "Automatica (prima wallbox)",
    ed_controls: "Mostra pulsanti Avvia / Ferma",
    ed_phases: "Mostra fasi L1–L3 e temperature",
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
    energy: "Energía sesión",
    duration: "Duración",
    cost: "Costo est.",
    limit: "Límite",
    grid: "Red",
    phases: "Fases",
    temps: "Temperaturas",
    system_ok: "Sistema OK",
    start: "Iniciar carga",
    resume: "Reanudar carga",
    stop: "Detener carga",
    sending: "Enviando…",
    sent: "Comando enviado",
    failed: "Error al enviar",
    no_charger: "No se detectó ningún cargador Daze Home",
    connecting: "Conectando a Daze Home…",
    ed_title: "Título personalizado (opcional)",
    ed_charger: "Cargador objetivo",
    ed_auto: "Automático (primer cargador)",
    ed_controls: "Mostrar botones Iniciar / Detener",
    ed_phases: "Mostrar fases L1–L3 y temperaturas",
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
    energy: "本次电量",
    duration: "时长",
    cost: "预估费用",
    limit: "上限",
    grid: "电网",
    phases: "相位",
    temps: "温度",
    system_ok: "系统正常",
    start: "开始充电",
    resume: "继续充电",
    stop: "停止充电",
    sending: "发送中…",
    sent: "指令已发送",
    failed: "指令失败",
    no_charger: "未检测到 Daze Home 充电桩",
    connecting: "正在连接 Daze Home…",
    ed_title: "自定义标题（可选）",
    ed_charger: "目标充电桩",
    ed_auto: "自动（首个充电桩）",
    ed_controls: "显示开始 / 停止按钮",
    ed_phases: "显示 L1–L3 相位与温度",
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
    energy: "セッション電力量",
    duration: "時間",
    cost: "推定コスト",
    limit: "上限",
    grid: "系統",
    phases: "相",
    temps: "温度",
    system_ok: "システム正常",
    start: "充電を開始",
    resume: "充電を再開",
    stop: "充電を停止",
    sending: "送信中…",
    sent: "コマンドを送信しました",
    failed: "送信に失敗しました",
    no_charger: "Daze Home 充電器が見つかりません",
    connecting: "Daze Home に接続中…",
    ed_title: "カスタムタイトル（任意）",
    ed_charger: "対象の充電器",
    ed_auto: "自動（最初の充電器）",
    ed_controls: "開始 / 停止ボタンを表示",
    ed_phases: "L1–L3 相と温度を表示",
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

class DazeHomeCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {
      title: "",
      charger_id: "auto",
      compact: false,
      show_controls: true,
      show_phases: true,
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
  }

  static getStubConfig() {
    return {
      type: "custom:daze-home-card",
      charger_id: "auto",
      show_controls: true,
      show_phases: true,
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
      show_phases: config.show_phases !== false,
      language: config.language || "auto",
    };
    if (this._config.charger_id && this._config.charger_id !== "auto") {
      this._selectedId = this._config.charger_id;
    }
    this._render();
  }

  getCardSize() {
    return this._config.compact ? 3 : 4;
  }

  connectedCallback() {
    this._ensureSubscribed();
    this._render();
  }

  disconnectedCallback() {
    if (typeof this._unsub === "function") {
      this._unsub();
      this._unsub = null;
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
    };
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

  async _ensureSubscribed() {
    if (!this._hass?.connection || this._subscribing || this._unsub) return;
    this._subscribing = true;
    try {
      this._unsub = await this._hass.connection.subscribeMessage(
        (payload) => {
          this._data = payload;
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
      }
      .card-inner {
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 14px;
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
      .power-box {
        text-align: right;
        flex-shrink: 0;
      }
      .power-val {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-variant-numeric: tabular-nums;
        font-size: 22px;
        font-weight: 700;
        line-height: 1.1;
      }
      .power-val small { font-size: 12px; font-weight: 500; color: var(--dz-muted); }
      .power-pct { font-size: 11px; color: var(--dz-muted); font-variant-numeric: tabular-nums; margin-top: 2px; }
      .bar { height: 7px; border-radius: 999px; background: var(--dz-track); overflow: hidden; }
      .bar-fill { height: 100%; transform-origin: left; transition: transform .25s cubic-bezier(.16,1,.3,1); background: var(--dz-accent); }
      .tone-accent { color: var(--dz-accent); font-weight: 600; }
      .tone-warn { color: var(--dz-warn); font-weight: 600; }
      .tone-info { color: var(--dz-info); font-weight: 600; }
      .tone-danger { color: var(--dz-danger); font-weight: 600; }
      .tone-muted { color: var(--dz-muted); }
      .bg-warn { background: var(--dz-warn); }
      .bg-info { background: var(--dz-info); }
      .bg-danger { background: var(--dz-danger); }
      .bg-muted { background: var(--dz-muted); opacity: .4; }
      .metrics {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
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
      .feedback { font-size: 12px; text-align: center; }
      .empty { padding: 24px 16px; text-align: center; font-size: 13px; color: var(--dz-muted); }
      @media (max-width: 480px) {
        .metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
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

    const st = this._status(charger);
    const kw = this._powerKw(charger);
    const lim = this._limitKw(charger);
    const pct = lim > 0 ? Math.min(100, Math.round((kw / lim) * 100)) : 0;
    const kwh = this._sessionKwh(charger);
    const grid = this._gridKw(charger);
    const dur = this._val(charger, "session_duration");
    const tariff = this._tariff(charger);
    const cost = tariff.price !== null ? kwh * tariff.price : null;
    const title = this._config.title || charger.name || this._tr("title_default");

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
        <div class="card-inner">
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
            <div class="power-box">
              <div class="power-val">${this._fmt(kw, 2)} <small>kW</small></div>
              <div class="power-pct">${pct}% / ${this._fmt(lim, 1)} kW</div>
            </div>
          </div>

          <div class="bar">
            <div class="bar-fill bg-${st.tone === "accent" ? "" : st.tone}" style="transform:scaleX(${pct / 100})"></div>
          </div>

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
              <div class="m-lbl">${this._esc(this._tr("cost"))}</div>
              <div class="m-val">${cost !== null ? `${this._fmt(cost, 2)} <small>${this._esc(tariff.symbol)}</small>` : "—"}</div>
            </div>
            <div class="metric">
              <div class="m-lbl">${this._esc(this._tr("grid"))}</div>
              <div class="m-val">${this._fmt(grid, 2)} <small>kW</small></div>
            </div>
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
            this._feedback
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
        this._render();
      });
    }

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
          <span>${this._tr("ed_title")}</span>
          <input type="text" id="ed-title" value="${String(this._config.title || "").replace(/"/g, "&quot;")}" />
        </label>
        <label class="field">
          <span>${this._tr("ed_charger")}</span>
          <select id="ed-charger">
            <option value="auto" ${chargerId === "auto" ? "selected" : ""}>${this._tr("ed_auto")}</option>
            ${this._chargers
              .map(
                (c) =>
                  `<option value="${String(c.id).replace(/"/g, "&quot;")}" ${chargerId === c.id ? "selected" : ""}>${c.name}</option>`
              )
              .join("")}
          </select>
        </label>
        <label class="field">
          <span>${this._tr("ed_lang")}</span>
          <select id="ed-lang">
            <option value="auto" ${lang === "auto" ? "selected" : ""}>${this._tr("ed_lang_auto")}</option>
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
          <span>${this._tr("ed_controls")}</span>
        </label>
        <label class="chk">
          <input type="checkbox" id="ed-phases" ${this._config.show_phases !== false ? "checked" : ""} />
          <span>${this._tr("ed_phases")}</span>
        </label>
        <label class="chk">
          <input type="checkbox" id="ed-compact" ${this._config.compact ? "checked" : ""} />
          <span>${this._tr("ed_compact")}</span>
        </label>
      </div>
    `;

    this.shadowRoot.getElementById("ed-title")?.addEventListener("change", (e) => this._emit({ title: e.target.value }));
    this.shadowRoot.getElementById("ed-charger")?.addEventListener("change", (e) => this._emit({ charger_id: e.target.value }));
    this.shadowRoot.getElementById("ed-lang")?.addEventListener("change", (e) => this._emit({ language: e.target.value }));
    this.shadowRoot.getElementById("ed-controls")?.addEventListener("change", (e) => this._emit({ show_controls: e.target.checked }));
    this.shadowRoot.getElementById("ed-phases")?.addEventListener("change", (e) => this._emit({ show_phases: e.target.checked }));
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
    description: "Affiche les informations essentielles de votre Dazebox Home et permet de démarrer, reprendre ou arrêter la charge.",
    preview: true,
  });
}
