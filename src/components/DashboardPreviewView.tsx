import { useMemo, useState } from 'react';
import { ArrowLeft, Check, Clock, Copy, Download, FileCode2, Moon, Sun } from 'lucide-react';
import {
  DASHBOARD_I18N,
  DASHBOARD_LANGUAGES,
  type DashboardLang,
} from '../data/dashboardI18n';
import { downloadDashboardPanelJs, downloadLovelaceCardJs } from '../utils/downloadPackage';
import { DashboardSimulatorTab } from './DashboardSimulatorTab';

type SurfaceMode = 'panel' | 'lovelace';
type PanelTab = 'overview' | 'history' | 'simulator' | 'diagnostics' | 'info';
type ChargerStatus = 'charging' | 'paused' | 'standby';

interface SimCharger {
  id: string;
  name: string;
  model: string;
  status: ChargerStatus;
  powerKw: number;
  limitKw: number;
  gridKw: number;
  sessionKwh: number;
  durationMin: number;
  caseTemp: number;
  boardTemp: number;
  sessionId: string;
  user: string;
  currents: [number, number, number];
  gridCurrents: [number | null, number | null, number | null];
  voltages: [number, number, number];
  series: number[];
}

interface SimSession {
  id: string;
  chargerId: string;
  chargerName: string;
  startIso: string;
  daysAgo: number;
  user: string;
  durationMin: number;
  energyKwh: number;
  cost: number;
  status: 'active' | 'completed';
}

const INITIAL_CHARGERS: SimCharger[] = [
  {
    id: 'garage',
    name: 'Dazebox Home · Garage',
    model: 'Dazebox Home T2S',
    status: 'charging',
    powerKw: 6.74,
    limitKw: 7.36,
    gridKw: 7.1,
    sessionKwh: 7.36,
    durationMin: 65,
    caseTemp: 38.0,
    boardTemp: 42.0,
    sessionId: '1784747643733',
    user: 'Xavier',
    currents: [29.3, 0, 0],
    gridCurrents: [30.9, null, null],
    voltages: [230, 0, 0],
    series: [3.2, 4.8, 6.2, 6.6, 6.7, 6.65, 6.72, 6.74, 6.71, 6.74],
  },
  {
    id: 'carport',
    name: 'Dazebox Home · Carport',
    model: 'Dazebox Home 11 kW',
    status: 'paused',
    powerKw: 0,
    limitKw: 11.04,
    gridKw: 0.42,
    sessionKwh: 4.12,
    durationMin: 38,
    caseTemp: 29.4,
    boardTemp: 32.1,
    sessionId: '1784747648912',
    user: 'Claire',
    currents: [0, 0, 0],
    gridCurrents: [1.8, null, null],
    voltages: [231, 230, 232],
    series: [9.4, 9.5, 9.2, 4.1, 0, 0, 0, 0, 0, 0],
  },
];

const SIM_SESSIONS: SimSession[] = [
  { id: '1784747643733', chargerId: 'garage', chargerName: 'Dazebox Home · Garage', startIso: '2026-12-26T09:45:00Z', daysAgo: 0, user: 'Xavier', durationMin: 65, energyKwh: 7.36, cost: 1.85, status: 'active' },
  { id: '1784747648912', chargerId: 'carport', chargerName: 'Dazebox Home · Carport', startIso: '2026-12-26T08:20:00Z', daysAgo: 0, user: 'Claire', durationMin: 38, energyKwh: 4.12, cost: 1.03, status: 'active' },
  { id: '1784691102145', chargerId: 'garage', chargerName: 'Dazebox Home · Garage', startIso: '2026-12-24T22:10:00Z', daysAgo: 2, user: 'Xavier', durationMin: 215, energyKwh: 23.4, cost: 5.87, status: 'completed' },
  { id: '1784582201904', chargerId: 'carport', chargerName: 'Dazebox Home · Carport', startIso: '2026-12-21T19:05:00Z', daysAgo: 5, user: 'Claire', durationMin: 142, energyKwh: 18.85, cost: 4.73, status: 'completed' },
  { id: '1784321108871', chargerId: 'garage', chargerName: 'Dazebox Home · Garage', startIso: '2026-12-14T23:00:00Z', daysAgo: 12, user: 'Xavier', durationMin: 290, energyKwh: 31.2, cost: 7.83, status: 'completed' },
  { id: '1783804412301', chargerId: 'carport', chargerName: 'Dazebox Home · Carport', startIso: '2026-11-18T18:30:00Z', daysAgo: 38, user: 'Invité', durationMin: 95, energyKwh: 12.15, cost: 3.05, status: 'completed' },
  { id: '1783109920144', chargerId: 'garage', chargerName: 'Dazebox Home · Garage', startIso: '2026-10-29T21:40:00Z', daysAgo: 58, user: 'Xavier', durationMin: 185, energyKwh: 20.6, cost: 5.17, status: 'completed' },
];

type TariffPreviewMode = 'api' | 'fixed' | 'tou_hc' | 'tou_hp' | 'tempo_blue_hc' | 'tempo_red_hp';

const TARIFF_PRESETS: Record<TariffPreviewMode, { label: string; price: number; tag: string }> = {
  api: { label: 'API Daze', price: 0.251, tag: '' },
  fixed: { label: 'Fixe', price: 0.195, tag: 'Fixe' },
  tou_hc: { label: 'HC', price: 0.2068, tag: 'HC' },
  tou_hp: { label: 'HP', price: 0.27, tag: 'HP' },
  tempo_blue_hc: { label: 'Tempo Bleu HC', price: 0.1296, tag: 'Bleu · HC' },
  tempo_red_hp: { label: 'Tempo Rouge HP', price: 0.7562, tag: 'Rouge · HP' },
};

interface DashboardPreviewViewProps {
  onOpenFile: (fileId: string) => void;
}

export function DashboardPreviewView({ onOpenFile }: DashboardPreviewViewProps) {
  const [surfaceMode, setSurfaceMode] = useState<SurfaceMode>('panel');
  const [lang, setLang] = useState<DashboardLang>('fr');
  const [tab, setTab] = useState<PanelTab>('overview');
  const [darkTheme, setDarkTheme] = useState(false);
  const [multiMode, setMultiMode] = useState(true);
  const [chargers, setChargers] = useState<SimCharger[]>(INITIAL_CHARGERS);
  const [selectedId, setSelectedId] = useState<string>('garage');
  const [historyDays, setHistoryDays] = useState<7 | 30 | 90>(30);
  const [historyFilter, setHistoryFilter] = useState<string>('all');
  const [historySearch, setHistorySearch] = useState('');
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [downloadingJs, setDownloadingJs] = useState(false);
  const [downloadingCardJs, setDownloadingCardJs] = useState(false);
  const [iconError, setIconError] = useState(false);
  const [cardCompact, setCardCompact] = useState(false);
  const [cardShowControls, setCardShowControls] = useState(true);
  const [cardShowChart, setCardShowChart] = useState(true);
  const [cardShowPhases, setCardShowPhases] = useState(true);
  const [cardShowHistory, setCardShowHistory] = useState(true);
  const [cardSide, setCardSide] = useState<'front' | 'back'>('front');
  const [cardHistoryDays, setCardHistoryDays] = useState<7 | 30 | 90>(30);
  const [tariffMode, setTariffMode] = useState<TariffPreviewMode>('api');
  const [copiedYaml, setCopiedYaml] = useState(false);

  const activeTariff = TARIFF_PRESETS[tariffMode];

  const locale = useMemo(
    () => DASHBOARD_LANGUAGES.find((l) => l.code === lang)?.locale ?? 'fr-FR',
    [lang]
  );

  const tr = (key: string) => DASHBOARD_I18N[lang]?.[key] ?? DASHBOARD_I18N.en[key] ?? key;

  const visibleChargers = multiMode ? chargers : [chargers[0]];
  const activeCharger =
    visibleChargers.find((c) => c.id === selectedId) ?? visibleChargers[0];

  const fmt = (val: number, decimals = 2) =>
    val.toLocaleString(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });

  const fmtDuration = (min: number) => {
    if (min <= 0) return '—';
    const h = Math.floor(min / 60);
    const m = Math.round(min % 60);
    return h > 0 ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min`;
  };

  const handleChargerAction = (chargerId: string, action: 'start' | 'resume' | 'stop') => {
    setChargers((prev) =>
      prev.map((c) => {
        if (c.id !== chargerId) return c;
        if (action === 'stop') {
          return {
            ...c,
            status: 'paused',
            powerKw: 0,
            currents: [0, 0, 0],
            series: [...c.series.slice(1), 0],
          };
        }
        const nextKw = c.id === 'garage' ? 6.74 : 9.6;
        return {
          ...c,
          status: 'charging',
          powerKw: nextKw,
          currents: c.id === 'garage' ? [29.3, 0, 0] : [13.9, 13.8, 13.9],
          series: [...c.series.slice(1), nextKw],
        };
      })
    );
    setActionMsg(tr('command_sent'));
    window.setTimeout(() => setActionMsg(null), 2200);
  };

  const handleDownloadJs = async () => {
    setDownloadingJs(true);
    try {
      await downloadDashboardPanelJs();
    } finally {
      setDownloadingJs(false);
    }
  };

  const handleDownloadCardJs = async () => {
    setDownloadingCardJs(true);
    try {
      await downloadLovelaceCardJs();
    } finally {
      setDownloadingCardJs(false);
    }
  };

  const lovelaceYaml = `type: custom:daze-home-card
charger_id: ${multiMode ? activeCharger.id : 'auto'}
show_controls: ${cardShowControls}
show_chart: ${cardShowChart}
show_phases: ${cardShowPhases}
show_history: ${cardShowHistory}
compact: ${cardCompact}`;

  const handleCopyYaml = async () => {
    try {
      await navigator.clipboard.writeText(lovelaceYaml);
      setCopiedYaml(true);
      window.setTimeout(() => setCopiedYaml(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const totalPowerKw = visibleChargers.reduce((sum, c) => sum + c.powerKw, 0);
  const activeCount = visibleChargers.filter((c) => c.status === 'charging').length;
  const totalEnergyKwh = visibleChargers.reduce((sum, c) => sum + c.sessionKwh, 0);

  const filteredSessions = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return SIM_SESSIONS.filter((s) => {
      if (!multiMode && s.chargerId !== 'garage') return false;
      if (s.daysAgo > historyDays) return false;
      if (historyFilter !== 'all' && s.chargerId !== historyFilter) return false;
      if (!q) return true;
      return (
        s.user.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.chargerName.toLowerCase().includes(q)
      );
    });
  }, [multiMode, historyDays, historyFilter, historySearch]);

  const histEnergy = filteredSessions.reduce((acc, s) => acc + s.energyKwh, 0);
  const histCost = filteredSessions.reduce((acc, s) => acc + s.cost, 0);
  const histAvgDur =
    filteredSessions.length > 0
      ? filteredSessions.reduce((acc, s) => acc + s.durationMin, 0) / filteredSessions.length
      : 0;

  const cardBackSessions = useMemo(
    () =>
      SIM_SESSIONS.filter(
        (s) => s.chargerId === activeCharger.id && s.daysAgo <= cardHistoryDays
      ),
    [activeCharger.id, cardHistoryDays]
  );
  const cardBackEnergy = cardBackSessions.reduce((acc, s) => acc + s.energyKwh, 0);
  const cardBackCost = cardBackSessions.reduce((acc, s) => acc + s.cost, 0);

  // Color system (strict light/dark paired tokens)
  const canvasCls = darkTheme ? 'bg-[#0B1120] text-slate-100 border-slate-800' : 'bg-slate-50 text-slate-900 border-slate-200';
  const cardCls = darkTheme ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const segWrapCls = darkTheme ? 'bg-slate-800' : 'bg-slate-200/75';
  const mutedCls = darkTheme ? 'text-slate-400' : 'text-slate-500';
  const dividerCls = darkTheme ? 'border-slate-800' : 'border-slate-200';
  const trackCls = darkTheme ? 'bg-slate-800' : 'bg-slate-200';

  const statusMeta = (status: ChargerStatus) => {
    if (status === 'charging') {
      return {
        label: tr('status_charging'),
        textCls: darkTheme ? 'text-teal-400' : 'text-teal-700',
        barCls: darkTheme ? 'bg-teal-400' : 'bg-teal-700',
      };
    }
    if (status === 'paused') {
      return {
        label: tr('status_paused'),
        textCls: darkTheme ? 'text-amber-400' : 'text-amber-700',
        barCls: darkTheme ? 'bg-amber-400' : 'bg-amber-600',
      };
    }
    return {
      label: tr('status_standby'),
      textCls: mutedCls,
      barCls: darkTheme ? 'bg-slate-600' : 'bg-slate-400',
    };
  };

  // SVG Gauge math
  const gaugeR = 56;
  const gaugeCirc = 2 * Math.PI * gaugeR;
  const gaugeArc = gaugeCirc * 0.7;
  const gaugeRatio = activeCharger.limitKw > 0 ? Math.max(0, Math.min(1, activeCharger.powerKw / activeCharger.limitKw)) : 0;
  const gaugeDash = gaugeArc * gaugeRatio;

  const gaugeStrokeFor = (status: ChargerStatus) => {
    if (status === 'charging') return darkTheme ? '#2DD4BF' : '#0F766E';
    if (status === 'paused') return darkTheme ? '#F59E0B' : '#B45309';
    return darkTheme ? '#64748B' : '#94A3B8';
  };

  // SVG Sparkline math
  const spW = 460;
  const spH = 108;
  const spPad = 10;
  const spMax = Math.max(activeCharger.limitKw, ...activeCharger.series, 3.7);
  const spCoords = activeCharger.series.map((v, idx) => {
    const x = spPad + (idx / (activeCharger.series.length - 1)) * (spW - spPad * 2);
    const y = spH - spPad - (Math.min(v, spMax) / spMax) * (spH - spPad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const spArea = `${spPad},${spH - spPad} ${spCoords.join(' ')} ${spW - spPad},${spH - spPad}`;

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <div className="text-xs font-medium text-slate-500">
          Interfaces intégrées : custom_components/daze_home/frontend/ · v1.3.15
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Tableau de bord &amp; carte Lovelace Daze Home
        </h1>
        <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
          Panneau latéral multi-bornes avec historique Recorder, tarification personnalisée (Fixe, HP/HC, Tempo EDF) et carte Lovelace native recto-verso (<span className="font-mono text-slate-800">custom:daze-home-card</span>) enregistrée automatiquement dans Home Assistant, en 6 langues.
        </p>
      </section>

      {/* Barre de contrôle de l'aperçu */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 py-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setSurfaceMode('panel')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                surfaceMode === 'panel' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Panneau latéral
            </button>
            <button
              type="button"
              onClick={() => setSurfaceMode('lovelace')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                surfaceMode === 'lovelace' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Carte Lovelace
            </button>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto max-w-full">
            {DASHBOARD_LANGUAGES.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setLang(item.code)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  lang === item.code
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title={item.label}
              >
                {item.shortLabel}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setMultiMode(false)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !multiMode ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              1 borne
            </button>
            <button
              type="button"
              onClick={() => setMultiMode(true)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                multiMode ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              2 bornes (multi)
            </button>
          </div>

          <select
            value={tariffMode}
            onChange={(e) => setTariffMode(e.target.value as TariffPreviewMode)}
            aria-label="Mode tarifaire simulé"
            className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 border border-slate-200 rounded-lg cursor-pointer"
          >
            {(Object.entries(TARIFF_PRESETS) as [TariffPreviewMode, { label: string; price: number }][]).map(
              ([key, preset]) => (
                <option key={key} value={key}>
                  Tarif : {preset.label} ({fmt(preset.price, 4)} €/kWh)
                </option>
              )
            )}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDarkTheme((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {darkTheme ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            {darkTheme ? 'Thème clair' : 'Thème sombre'}
          </button>
          <button
            type="button"
            onClick={surfaceMode === 'lovelace' ? handleDownloadCardJs : handleDownloadJs}
            disabled={surfaceMode === 'lovelace' ? downloadingCardJs : downloadingJs}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {surfaceMode === 'lovelace' ? 'daze-home-card.js' : 'daze-home-panel.js'}
          </button>
        </div>
      </div>

      {surfaceMode === 'lovelace' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Simulation de la carte Lovelace dans une vue HA */}
          <div className={`lg:col-span-7 border rounded-2xl p-6 transition-colors ${canvasCls}`}>
            <div className="max-w-lg mx-auto">
              <div className={`border rounded-2xl p-4 space-y-3.5 shadow-sm ${cardCls}`}>
                {cardSide === 'back' && cardShowHistory ? (
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setCardSide('front')}
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer hover:underline ${
                          darkTheme ? 'text-teal-400' : 'text-teal-700'
                        }`}
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Retour
                      </button>

                      <div className={`inline-flex items-center gap-0.5 p-0.5 rounded-lg border ${dividerCls} ${segWrapCls}`}>
                        {([7, 30, 90] as const).map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setCardHistoryDays(d)}
                            className={`px-2 py-1 text-[11px] font-semibold rounded-md cursor-pointer transition-colors ${
                              cardHistoryDays === d
                                ? 'bg-teal-700 text-white'
                                : darkTheme
                                  ? 'text-slate-300 hover:text-white'
                                  : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {d} j
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="text-sm font-bold">{tr('history_title')}</div>
                      <div className={`text-xs ${mutedCls}`}>{activeCharger.name}</div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: tr('sessions_count'), value: `${cardBackSessions.length}` },
                        { label: tr('total_energy'), value: `${fmt(cardBackEnergy, 2)} kWh` },
                        { label: tr('total_cost'), value: `${fmt(cardBackCost, 2)} €` },
                      ].map((k) => (
                        <div
                          key={k.label}
                          className={`border rounded-lg px-2.5 py-2 ${
                            darkTheme ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50/70'
                          }`}
                        >
                          <div className={`text-[11px] truncate ${mutedCls}`}>{k.label}</div>
                          <div className="mt-0.5 text-sm font-bold font-mono tabular-nums whitespace-nowrap">
                            {k.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    {cardBackSessions.length === 0 ? (
                      <div className={`py-6 text-center text-xs ${mutedCls}`}>{tr('history_empty')}</div>
                    ) : (
                      <div className={`border rounded-xl divide-y max-h-60 overflow-y-auto ${dividerCls} ${darkTheme ? 'divide-slate-800' : 'divide-slate-200'}`}>
                        {cardBackSessions.map((s) => (
                          <div key={s.id} className="px-3 py-2.5 flex items-center justify-between gap-3 text-xs">
                            <div className="min-w-0">
                              <div className="font-semibold truncate">
                                {new Date(s.startIso).toLocaleString(locale, {
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </div>
                              <div className={`text-[11px] truncate ${mutedCls}`}>
                                <span
                                  className={
                                    s.status === 'active'
                                      ? darkTheme
                                        ? 'text-teal-400 font-medium'
                                        : 'text-teal-700 font-medium'
                                      : ''
                                  }
                                >
                                  {s.status === 'active' ? tr('status_active') : tr('status_completed')}
                                </span>{' '}
                                · {fmtDuration(s.durationMin)} · {s.user}
                              </div>
                            </div>
                            <div className="text-right shrink-0 font-mono tabular-nums">
                              <div className="font-bold text-[13px]">{fmt(s.cost, 2)} €</div>
                              <div className={`text-[11px] ${mutedCls}`}>{fmt(s.energyKwh, 2)} kWh</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg overflow-hidden shrink-0 bg-[#1A3DA8] flex items-center justify-center">
                          {!iconError ? (
                            <img
                              src={darkTheme ? '/daze_home/brand/dark_icon.png' : '/daze_home/brand/icon.png'}
                              alt="Daze Home"
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                              onError={() => setIconError(true)}
                            />
                          ) : (
                            <span className="text-white font-bold text-sm">D</span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold truncate">{activeCharger.name}</div>
                          <div className={`text-xs flex flex-wrap items-center gap-1.5 ${mutedCls}`}>
                            <span className={`font-semibold ${statusMeta(activeCharger.status).textCls}`}>
                              {statusMeta(activeCharger.status).label}
                            </span>
                            {multiMode ? (
                              <select
                                value={activeCharger.id}
                                onChange={(e) => setSelectedId(e.target.value)}
                                className={`text-xs border rounded px-1.5 py-0.5 cursor-pointer ${
                                  darkTheme
                                    ? 'bg-slate-950 border-slate-700 text-slate-200'
                                    : 'bg-slate-50 border-slate-200 text-slate-700'
                                }`}
                              >
                                {visibleChargers.map((c) => (
                                  <option key={c.id} value={c.id}>
                                    {c.name}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <span>· {activeCharger.model}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap shrink-0 ${
                          darkTheme ? 'border-slate-700 bg-slate-950/70' : 'border-slate-200 bg-slate-50'
                        } ${statusMeta(activeCharger.status).textCls}`}
                      >
                        {statusMeta(activeCharger.status).label}
                      </span>
                    </div>

                    <div className="flex flex-col items-center justify-center py-1">
                      <div className="relative w-[148px] h-[132px]">
                        <svg viewBox="0 0 150 134" className="w-full h-full block" aria-hidden="true">
                          <circle
                            cx="75"
                            cy="75"
                            r={gaugeR}
                            fill="none"
                            stroke={darkTheme ? '#1E293B' : '#E2E8F0'}
                            strokeWidth="12"
                            strokeLinecap="round"
                            strokeDasharray={`${gaugeArc} ${gaugeCirc}`}
                            transform="rotate(144 75 75)"
                          />
                          {gaugeRatio > 0.005 && (
                            <circle
                              cx="75"
                              cy="75"
                              r={gaugeR}
                              fill="none"
                              stroke={gaugeStrokeFor(activeCharger.status)}
                              strokeWidth="12"
                              strokeLinecap="round"
                              strokeDasharray={`${gaugeDash} ${gaugeCirc}`}
                              transform="rotate(144 75 75)"
                            />
                          )}
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
                          <div className="text-[28px] font-bold font-mono tabular-nums leading-none">
                            {fmt(activeCharger.powerKw, 2)}
                          </div>
                          <div className={`text-[13px] font-medium mt-1 ${mutedCls}`}>kW</div>
                        </div>
                      </div>
                      <div className={`text-[11px] font-mono tabular-nums -mt-1 ${mutedCls}`}>
                        {Math.round(gaugeRatio * 100)}% / {fmt(activeCharger.limitKw, 1)} kW
                      </div>
                    </div>

                    {!cardCompact && cardShowChart && (
                      <div
                        className={`border rounded-xl px-3 pt-2.5 pb-1.5 space-y-1 ${
                          darkTheme ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50/70'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-semibold">{tr('power')}</span>
                          <span className={mutedCls}>30 min</span>
                        </div>
                        <svg
                          viewBox={`0 0 ${spW} 84`}
                          className="w-full h-16 block"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                        >
                          <defs>
                            <linearGradient id="cardPreviewSparkGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor={gaugeStrokeFor(activeCharger.status)} stopOpacity="0.28" />
                              <stop offset="100%" stopColor={gaugeStrokeFor(activeCharger.status)} stopOpacity="0.02" />
                            </linearGradient>
                          </defs>
                          <line
                            x1={spPad}
                            y1={76}
                            x2={spW - spPad}
                            y2={76}
                            stroke={darkTheme ? '#1E293B' : '#E2E8F0'}
                            strokeWidth="1"
                          />
                          <polygon
                            points={`${spPad},76 ${activeCharger.series
                              .map((v, idx) => {
                                const x = spPad + (idx / (activeCharger.series.length - 1)) * (spW - spPad * 2);
                                const y = 76 - (Math.min(v, spMax) / spMax) * 68;
                                return `${x.toFixed(1)},${y.toFixed(1)}`;
                              })
                              .join(' ')} ${spW - spPad},76`}
                            fill="url(#cardPreviewSparkGrad)"
                          />
                          <polyline
                            points={activeCharger.series
                              .map((v, idx) => {
                                const x = spPad + (idx / (activeCharger.series.length - 1)) * (spW - spPad * 2);
                                const y = 76 - (Math.min(v, spMax) / spMax) * 68;
                                return `${x.toFixed(1)},${y.toFixed(1)}`;
                              })
                              .join(' ')}
                            fill="none"
                            stroke={gaugeStrokeFor(activeCharger.status)}
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { label: tr('session_energy'), value: `${fmt(activeCharger.sessionKwh, 2)} kWh` },
                        { label: tr('duration'), value: fmtDuration(activeCharger.durationMin) },
                        {
                          label: activeTariff.tag ? `${tr('estimated_cost')} (${activeTariff.tag})` : tr('estimated_cost'),
                          value: `${fmt(activeCharger.sessionKwh * activeTariff.price, 2)} €`,
                        },
                        { label: tr('grid_load'), value: `${fmt(activeCharger.gridKw, 2)} kW` },
                      ].map((m) => (
                        <div
                          key={m.label}
                          className={`border rounded-lg px-2.5 py-2 ${
                            darkTheme ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50/70'
                          }`}
                        >
                          <div className={`text-[11px] truncate ${mutedCls}`}>{m.label}</div>
                          <div className="mt-0.5 text-sm font-bold font-mono tabular-nums whitespace-nowrap">
                            {m.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div
                      className={`border rounded-lg px-2.5 py-2 flex items-center justify-between gap-2 text-xs ${
                        darkTheme ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50/70'
                      }`}
                    >
                      <span className={`truncate ${mutedCls}`}>
                        {tr('tariff')}
                        {activeTariff.tag && (
                          <span className={`font-semibold ${darkTheme ? 'text-teal-400' : 'text-teal-700'}`}>
                            {' '}
                            · {activeTariff.tag}
                          </span>
                        )}
                      </span>
                      <span className="font-mono font-bold tabular-nums whitespace-nowrap shrink-0 text-[13px]">
                        {fmt(activeTariff.price, 4)}{' '}
                        <span className={`text-[11px] font-medium ${mutedCls}`}>€/kWh</span>
                      </span>
                    </div>

                    {!cardCompact && cardShowPhases && (
                      <div className={`pt-2.5 border-t flex flex-wrap items-center justify-between gap-2 text-xs ${dividerCls} ${mutedCls}`}>
                        <span>
                          {tr('phases')}:{' '}
                          <span className={`font-mono tabular-nums ${darkTheme ? 'text-slate-200' : 'text-slate-800'}`}>
                            {fmt(activeCharger.currents[0], 1)} / {fmt(activeCharger.currents[1], 1)} / {fmt(activeCharger.currents[2], 1)} A
                          </span>
                        </span>
                        <span>
                          <span className={`font-mono tabular-nums ${darkTheme ? 'text-slate-200' : 'text-slate-800'}`}>
                            {fmt(activeCharger.caseTemp, 0)}° / {fmt(activeCharger.boardTemp, 0)}°C
                          </span>
                        </span>
                        <span>{tr('no_error')}</span>
                      </div>
                    )}

                    {cardShowControls && (
                      <div className="grid grid-cols-2 gap-2 pt-0.5">
                        <button
                          type="button"
                          disabled={activeCharger.status === 'charging'}
                          onClick={() =>
                            handleChargerAction(
                              activeCharger.id,
                              activeCharger.status === 'paused' ? 'resume' : 'start'
                            )
                          }
                          className="px-3 py-2.5 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-45 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {activeCharger.status === 'paused' ? tr('resume_charge') : tr('start_charge')}
                        </button>
                        <button
                          type="button"
                          disabled={activeCharger.status !== 'charging'}
                          onClick={() => handleChargerAction(activeCharger.id, 'stop')}
                          className={`px-3 py-2.5 text-xs font-semibold border rounded-lg disabled:opacity-45 transition-colors whitespace-nowrap cursor-pointer ${
                            darkTheme
                              ? 'border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700'
                              : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                          }`}
                        >
                          {tr('stop_charge')}
                        </button>
                      </div>
                    )}

                    {(cardShowHistory || actionMsg) && (
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        {cardShowHistory ? (
                          <button
                            type="button"
                            onClick={() => setCardSide('back')}
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer hover:underline ${
                              darkTheme ? 'text-teal-400' : 'text-teal-700'
                            }`}
                          >
                            <Clock className="w-3.5 h-3.5" />
                            {tr('history')}
                          </button>
                        ) : (
                          <span />
                        )}
                        {actionMsg && (
                          <span className={`text-xs font-medium ${darkTheme ? 'text-teal-400' : 'text-teal-700'}`}>
                            {actionMsg}
                          </span>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Options visuelles + YAML Lovelace */}
          <div className="lg:col-span-5 space-y-4">
            <div className="border border-slate-200 rounded-2xl bg-white p-5 space-y-3">
              <h2 className="text-sm font-semibold text-slate-900">Options de la carte</h2>
              <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cardShowControls}
                  onChange={(e) => setCardShowControls(e.target.checked)}
                  className="rounded border-slate-300"
                />
                Afficher les boutons Démarrer / Arrêter
              </label>
              <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cardShowChart}
                  onChange={(e) => setCardShowChart(e.target.checked)}
                  className="rounded border-slate-300"
                />
                Afficher la courbe de puissance (30 min)
              </label>
              <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cardShowPhases}
                  onChange={(e) => setCardShowPhases(e.target.checked)}
                  className="rounded border-slate-300"
                />
                Afficher phases L1–L3 et températures
              </label>
              <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cardShowHistory}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setCardShowHistory(checked);
                    if (!checked) setCardSide('front');
                  }}
                  className="rounded border-slate-300"
                />
                Afficher le lien Historique (recto / verso)
              </label>
              <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cardCompact}
                  onChange={(e) => setCardCompact(e.target.checked)}
                  className="rounded border-slate-300"
                />
                Mode compact (sans ligne phases)
              </label>
              <p className="text-xs text-slate-500 leading-relaxed pt-1">
                Disponible automatiquement dans le sélecteur « Ajouter une carte » de Home Assistant grâce à <span className="font-mono text-slate-700">frontend.add_extra_js_url</span>, sans ajout manuel de ressource.
              </p>
            </div>

            <div className="border border-slate-200 rounded-2xl bg-white overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900">YAML Lovelace</span>
                <button
                  type="button"
                  onClick={handleCopyYaml}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-md hover:bg-slate-100 cursor-pointer"
                >
                  {copiedYaml ? <Check className="w-3.5 h-3.5 text-teal-700" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedYaml ? 'Copié' : 'Copier'}
                </button>
              </div>
              <pre className="p-4 bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                <code>{lovelaceYaml}</code>
              </pre>
            </div>
          </div>
        </div>
      ) : (
      /* Aperçu interactif du panneau Daze Home */
      <div className={`border rounded-2xl overflow-hidden transition-colors ${canvasCls}`}>
        <div className={`px-5 py-4 border-b flex flex-wrap items-center justify-between gap-4 ${dividerCls}`}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg overflow-hidden shrink-0 bg-[#1A3DA8] flex items-center justify-center">
              {!iconError ? (
                <img
                  src={darkTheme ? '/daze_home/brand/dark_icon.png' : '/daze_home/brand/icon.png'}
                  alt="Daze Home"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={() => setIconError(true)}
                />
              ) : (
                <span className="text-white font-bold text-sm">D</span>
              )}
            </div>
            <div>
              <div className="text-base font-bold tracking-tight">Daze Home</div>
              <div className={`text-xs ${mutedCls}`}>
                {tr('subtitle')} · v1.3.15
              </div>
            </div>
          </div>

          <nav className={`inline-flex items-center gap-1 p-1 rounded-lg overflow-x-auto max-w-full ${segWrapCls}`}>
            {(
              [
                { id: 'overview', label: tr('overview') },
                { id: 'history', label: tr('history') },
                { id: 'simulator', label: tr('simulator') },
                { id: 'diagnostics', label: tr('diagnostics') },
                { id: 'info', label: tr('info') },
              ] as const
            ).map((nav) => (
              <button
                key={nav.id}
                type="button"
                onClick={() => setTab(nav.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === nav.id
                    ? darkTheme
                      ? 'bg-slate-950 text-white shadow-sm'
                      : 'bg-white text-slate-900 shadow-sm'
                    : darkTheme
                      ? 'text-slate-300 hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {nav.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6 space-y-5">
          {/* Parc de bornes (multi-chargers) */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">{tr('fleet_overview')}</h2>
              <span className={`text-xs ${mutedCls}`}>
                {visibleChargers.length} {tr('chargers').toLowerCase()}
              </span>
            </div>

            {multiMode && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: tr('total_power'), value: fmt(totalPowerKw, 2), unit: 'kW' },
                  { label: tr('active_chargers'), value: `${activeCount}`, unit: `/ ${visibleChargers.length}` },
                  { label: tr('session_total'), value: fmt(totalEnergyKwh, 2), unit: 'kWh' },
                  {
                    label: activeTariff.tag ? `${tr('tariff')} (${activeTariff.tag})` : tr('tariff'),
                    value: fmt(activeTariff.price, 4),
                    unit: '€/kWh',
                  },
                ].map((k) => (
                  <div key={k.label} className={`border rounded-xl px-4 py-3 ${cardCls}`}>
                    <div className={`text-xs ${mutedCls}`}>{k.label}</div>
                    <div className="mt-1 text-lg font-bold font-mono tabular-nums">
                      {k.value} <span className={`text-xs font-normal ${mutedCls}`}>{k.unit}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className={`grid gap-3 ${multiMode ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
              {visibleChargers.map((c) => {
                const sm = statusMeta(c.status);
                const pct = c.limitKw > 0 ? Math.min(100, Math.round((c.powerKw / c.limitKw) * 100)) : 0;
                const isSelected = c.id === activeCharger.id;
                const isPaused = c.status === 'paused';
                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setSelectedId(c.id);
                    }}
                    className={`border rounded-xl transition-colors cursor-pointer grid ${
                      multiMode
                        ? 'grid-cols-[1fr_auto] grid-rows-[auto_auto_auto] gap-x-3 gap-y-2 p-4 items-center'
                        : 'grid-cols-[1fr_auto] grid-rows-[auto_auto_auto] md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:grid-rows-[1fr_auto] gap-x-4 gap-y-2 px-4 py-3.5 md:px-5 md:py-3 items-center'
                    } ${cardCls} ${
                      isSelected ? (darkTheme ? 'ring-1 ring-teal-400 border-teal-400' : 'ring-1 ring-teal-700 border-teal-700') : ''
                    }`}
                  >
                    <div className="min-w-0 col-start-1 row-start-1 md:self-start">
                      <div className="text-sm font-semibold truncate">{c.name}</div>
                      <div className={`text-xs mt-0.5 ${mutedCls}`}>
                        {c.model}
                      </div>
                    </div>

                    <span
                      className={`col-start-2 row-start-1 justify-self-end self-start inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap shrink-0 ${
                        !multiMode ? 'md:col-start-3 md:row-start-1' : ''
                      } ${
                        darkTheme ? 'border-slate-700 bg-slate-950/70' : 'border-slate-200 bg-slate-50'
                      } ${sm.textCls}`}
                    >
                      {sm.label}
                    </span>

                    <div
                      className={`col-span-2 row-start-2 flex items-center justify-center ${
                        !multiMode ? 'md:col-span-1 md:col-start-2 md:row-start-1 md:row-span-2 md:self-stretch' : ''
                      }`}
                    >
                      <div
                        className={`relative ${
                          multiMode ? 'w-[186px] h-[154px]' : 'w-[186px] h-[154px] md:w-[224px] md:h-[186px]'
                        }`}
                      >
                        <svg viewBox="10 10 130 108" className="w-full h-full block" aria-hidden="true">
                          <circle
                            cx="75"
                            cy="75"
                            r={gaugeR}
                            fill="none"
                            stroke={darkTheme ? '#1E293B' : '#E2E8F0'}
                            strokeWidth="10"
                            strokeLinecap="round"
                            strokeDasharray={`${gaugeArc} ${gaugeCirc}`}
                            transform="rotate(144 75 75)"
                          />
                          {pct > 0 && (
                            <circle
                              cx="75"
                              cy="75"
                              r={gaugeR}
                              fill="none"
                              stroke={gaugeStrokeFor(c.status)}
                              strokeWidth="10"
                              strokeLinecap="round"
                              strokeDasharray={`${(gaugeArc * pct) / 100} ${gaugeCirc}`}
                              transform="rotate(144 75 75)"
                            />
                          )}
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pt-4">
                          <div
                            className={`font-bold font-mono tabular-nums leading-none ${
                              multiMode ? 'text-[32px]' : 'text-[32px] md:text-[36px]'
                            }`}
                          >
                            {fmt(c.powerKw, 2)}
                          </div>
                          <div className={`mt-1 ${multiMode ? 'text-[13px]' : 'text-[13px] md:text-sm'} ${mutedCls}`}>
                            kW
                          </div>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`col-start-1 row-start-3 self-center text-xs font-mono tabular-nums whitespace-nowrap ${
                        !multiMode ? 'md:row-start-2 md:self-end' : ''
                      } ${mutedCls}`}
                    >
                      {fmt(c.sessionKwh, 2)} kWh · {pct}%
                    </span>

                    <div
                      className={`col-start-2 row-start-3 justify-self-end self-center flex items-center gap-1.5 ${
                        !multiMode ? 'md:col-start-3 md:row-start-2 md:self-end' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleChargerAction(c.id, isPaused ? 'resume' : 'start');
                        }}
                        className="px-2.5 py-1.5 text-xs font-medium text-white bg-teal-700 rounded-md hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isPaused ? tr('resume_charge') : tr('start_charge')}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleChargerAction(c.id, 'stop');
                        }}
                        className={`px-2.5 py-1.5 text-xs font-medium border rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          darkTheme
                            ? 'border-slate-700 text-slate-200 hover:bg-slate-800'
                            : 'border-slate-200 text-slate-700 bg-white hover:bg-slate-50'
                        }`}
                      >
                        {tr('stop_charge')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {tab === 'overview' && (
            <div className="space-y-4">
              <div className={`border rounded-2xl p-6 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-6 items-center ${cardCls}`}>
                <div className="space-y-3">
                  <div className={`text-xs font-semibold ${statusMeta(activeCharger.status).textCls}`}>
                    {activeCharger.name} · {statusMeta(activeCharger.status).label}
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight">{tr('live_power')}</h2>
                  <p className={`text-xs ${mutedCls}`}>
                    {actionMsg ?? tr('live_power_desc')}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1">
                    <div>
                      <div className={`text-xs ${mutedCls}`}>{tr('session_energy')}</div>
                      <div className="mt-0.5 text-lg font-bold font-mono tabular-nums whitespace-nowrap">
                        {fmt(activeCharger.sessionKwh, 2)}{' '}
                        <span className={`text-xs font-normal ${mutedCls}`}>kWh</span>
                      </div>
                    </div>
                    <div>
                      <div className={`text-xs ${mutedCls}`}>{tr('duration')}</div>
                      <div className="mt-0.5 text-lg font-bold font-mono tabular-nums whitespace-nowrap">
                        {fmtDuration(activeCharger.durationMin)}
                      </div>
                    </div>
                    <div>
                      <div className={`text-xs ${mutedCls}`}>{tr('estimated_cost')}</div>
                      <div className="mt-0.5 text-lg font-bold font-mono tabular-nums whitespace-nowrap">
                        {fmt(activeCharger.sessionKwh * activeTariff.price, 2)}{' '}
                        <span className={`text-xs font-normal ${mutedCls}`}>€</span>
                      </div>
                    </div>
                    <div>
                      <div className={`text-xs ${mutedCls}`}>
                        {activeTariff.tag ? `${tr('tariff')} (${activeTariff.tag})` : tr('tariff')}
                      </div>
                      <div className="mt-0.5 text-lg font-bold font-mono tabular-nums whitespace-nowrap">
                        {fmt(activeTariff.price, 4)}{' '}
                        <span className={`text-xs font-normal ${mutedCls}`}>€/kWh</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Jauge SVG moderne */}
                <div className="relative w-[156px] h-[140px] justify-self-center">
                  <svg viewBox="0 0 150 134" className="w-full h-full block" aria-hidden="true">
                    <circle
                      cx="75"
                      cy="75"
                      r={gaugeR}
                      fill="none"
                      stroke={darkTheme ? '#1E293B' : '#E2E8F0'}
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={`${gaugeArc} ${gaugeCirc}`}
                      transform="rotate(144 75 75)"
                    />
                    {gaugeRatio > 0.005 && (
                      <circle
                        cx="75"
                        cy="75"
                        r={gaugeR}
                        fill="none"
                        stroke={gaugeStrokeFor(activeCharger.status)}
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeDasharray={`${gaugeDash} ${gaugeCirc}`}
                        transform="rotate(144 75 75)"
                      />
                    )}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
                    <div className="text-2xl font-bold font-mono tabular-nums">
                      {fmt(activeCharger.powerKw, 2)}
                    </div>
                    <div className={`text-xs ${mutedCls}`}>
                      kW · {Math.round(gaugeRatio * 100)}%
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: tr('charge_power'), value: `${fmt(activeCharger.powerKw, 2)} kW` },
                  { label: tr('grid_load'), value: `${fmt(activeCharger.gridKw, 2)} kW` },
                  { label: tr('charge_limit'), value: `${fmt(activeCharger.limitKw, 2)} kW` },
                  { label: tr('system_error'), value: tr('no_error') },
                ].map((metric) => (
                  <div key={metric.label} className={`border rounded-xl p-4 ${cardCls}`}>
                    <div className={`text-xs ${mutedCls}`}>{metric.label}</div>
                    <div className="mt-1 text-base font-semibold font-mono tabular-nums">
                      {metric.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className={`md:col-span-7 border rounded-2xl p-5 space-y-3 ${cardCls}`}>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">{tr('live_power')}</h3>
                    <span className={`text-xs ${mutedCls}`}>{tr('last_5m')}</span>
                  </div>
                  <svg viewBox={`0 0 ${spW} ${spH}`} className="w-full h-28 block" preserveAspectRatio="none" aria-hidden="true">
                    <defs>
                      <linearGradient id="previewSparkGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={darkTheme ? '#2DD4BF' : '#0F766E'} stopOpacity="0.28" />
                        <stop offset="100%" stopColor={darkTheme ? '#2DD4BF' : '#0F766E'} stopOpacity="0.02" />
                      </linearGradient>
                    </defs>
                    <line
                      x1={spPad}
                      y1={spH - spPad}
                      x2={spW - spPad}
                      y2={spH - spPad}
                      stroke={darkTheme ? '#1E293B' : '#E2E8F0'}
                      strokeWidth="1"
                    />
                    <polygon points={spArea} fill="url(#previewSparkGrad)" />
                    <polyline
                      points={spCoords.join(' ')}
                      fill="none"
                      stroke={darkTheme ? '#2DD4BF' : '#0F766E'}
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <div className={`md:col-span-5 border rounded-2xl p-5 space-y-3 ${cardCls}`}>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">{tr('phases')}</h3>
                    <span className={`text-xs ${mutedCls}`}>
                      {tr('current')} / {tr('voltage')}
                    </span>
                  </div>
                  <div className={`divide-y text-sm ${darkTheme ? 'divide-slate-800' : 'divide-slate-100'}`}>
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="py-2.5 flex items-center justify-between">
                        <span className={mutedCls}>L{i + 1}</span>
                        <span className="font-mono text-xs tabular-nums">
                          {fmt(activeCharger.currents[i], 1)} A · {fmt(activeCharger.voltages[i], 0)} V
                        </span>
                      </div>
                    ))}
                    <div className="py-2.5 flex items-center justify-between">
                      <span className={mutedCls}>{tr('grid_current')}</span>
                      <span className="font-mono text-xs tabular-nums">
                        {activeCharger.gridCurrents
                          .map((v) => (v === null ? '—' : fmt(v, 1)))
                          .join(' / ')}{' '}
                        A
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'history' && (
            <div className={`border rounded-2xl p-5 space-y-4 ${cardCls}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold">{tr('history_title')}</h3>
                  <p className={`text-xs mt-0.5 ${mutedCls}`}>{tr('history_subtitle')}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className={`inline-flex items-center gap-1 p-1 rounded-lg ${segWrapCls}`}>
                    {([7, 30, 90] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setHistoryDays(d)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          historyDays === d
                            ? darkTheme
                              ? 'bg-slate-950 text-white shadow-sm'
                              : 'bg-white text-slate-900 shadow-sm'
                            : darkTheme
                              ? 'text-slate-300'
                              : 'text-slate-600'
                        }`}
                      >
                        {tr(`days_${d}`)}
                      </button>
                    ))}
                  </div>

                  {multiMode && (
                    <select
                      value={historyFilter}
                      onChange={(e) => setHistoryFilter(e.target.value)}
                      className={`text-xs border rounded-lg px-2.5 py-1.5 cursor-pointer ${
                        darkTheme
                          ? 'bg-slate-950 border-slate-700 text-slate-200'
                          : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      <option value="all">{tr('all_chargers')}</option>
                      {visibleChargers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: tr('sessions_count'), value: `${filteredSessions.length}` },
                  { label: tr('total_energy'), value: `${fmt(histEnergy, 2)} kWh` },
                  { label: tr('total_cost'), value: `${fmt(histCost, 2)} €` },
                  { label: tr('avg_duration'), value: fmtDuration(histAvgDur) },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className={`border rounded-xl px-4 py-3 ${
                      darkTheme ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50/70'
                    }`}
                  >
                    <div className={`text-xs ${mutedCls}`}>{stat.label}</div>
                    <div className="mt-1 text-base font-bold font-mono tabular-nums">{stat.value}</div>
                  </div>
                ))}
              </div>

              <input
                type="search"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder={tr('history_search')}
                className={`w-full max-w-sm text-xs border rounded-lg px-3 py-2 outline-none ${
                  darkTheme
                    ? 'bg-slate-950 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-teal-400'
                    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-teal-700'
                }`}
              />

              {filteredSessions.length === 0 ? (
                <div className={`py-8 text-center text-xs ${mutedCls}`}>{tr('history_empty')}</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className={`border-b ${dividerCls} ${mutedCls}`}>
                        <th className="py-2.5 px-3 text-left font-medium">{tr('col_date')}</th>
                        <th className="py-2.5 px-3 text-left font-medium">{tr('col_charger')}</th>
                        <th className="py-2.5 px-3 text-left font-medium">{tr('col_user')}</th>
                        <th className="py-2.5 px-3 text-right font-medium">{tr('col_duration')}</th>
                        <th className="py-2.5 px-3 text-right font-medium">{tr('col_energy')}</th>
                        <th className="py-2.5 px-3 text-right font-medium">{tr('col_cost')}</th>
                        <th className="py-2.5 px-3 text-right font-medium">{tr('col_status')}</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${darkTheme ? 'divide-slate-800' : 'divide-slate-100'}`}>
                      {filteredSessions.map((s) => (
                        <tr key={s.id}>
                          <td className="py-2.5 px-3 font-mono tabular-nums whitespace-nowrap">
                            {new Date(s.startIso).toLocaleString(locale, {
                              dateStyle: 'short',
                              timeStyle: 'short',
                            })}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">{s.chargerName}</td>
                          <td className={`py-2.5 px-3 whitespace-nowrap ${mutedCls}`}>{s.user}</td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-right whitespace-nowrap">
                            {fmtDuration(s.durationMin)}
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-right whitespace-nowrap">
                            {fmt(s.energyKwh, 2)} kWh
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-right whitespace-nowrap">
                            {fmt(s.cost, 2)} €
                          </td>
                          <td
                            className={`py-2.5 px-3 text-right whitespace-nowrap font-medium ${
                              s.status === 'active'
                                ? darkTheme
                                  ? 'text-teal-400'
                                  : 'text-teal-700'
                                : mutedCls
                            }`}
                          >
                            {s.status === 'active' ? tr('status_active') : tr('status_completed')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'simulator' && (
            <DashboardSimulatorTab
              chargers={visibleChargers.map((c) => ({
                id: c.id,
                name: c.name,
                voltages: c.voltages,
                limitKw: c.limitKw,
              }))}
              sessions={SIM_SESSIONS.map((s) => ({
                chargerId: s.chargerId,
                energyKwh: s.energyKwh,
                durationMin: s.durationMin,
                status: s.status,
              }))}
              activeChargerId={activeCharger.id}
              darkTheme={darkTheme}
              lang={lang}
              locale={locale}
            />
          )}

          {tab === 'diagnostics' && (
            <div className={`border rounded-2xl divide-y ${cardCls} ${darkTheme ? 'divide-slate-800' : 'divide-slate-100'}`}>
              <div className="px-5 py-3.5 flex items-center justify-between">
                <span className="text-sm font-semibold">{tr('diagnostics_title')}</span>
                <span className={`text-xs ${mutedCls}`}>{activeCharger.name}</span>
              </div>
              {[
                { label: tr('case_temp'), value: `${fmt(activeCharger.caseTemp, 1)} °C`, status: tr('ok') },
                { label: tr('board_temp'), value: `${fmt(activeCharger.boardTemp, 1)} °C`, status: tr('ok') },
                { label: tr('fan'), value: tr('status_standby'), status: tr('available') },
                { label: tr('wifi'), value: tr('connected'), status: tr('ok') },
                { label: tr('system'), value: tr('no_error'), status: tr('ok') },
                {
                  label: tr('grid_current'),
                  value: `${activeCharger.gridCurrents
                    .map((v) => (v === null ? '—' : fmt(v, 1)))
                    .join(' / ')} A`,
                  status: '',
                },
                { label: tr('session_id'), value: activeCharger.sessionId, status: '' },
                { label: tr('session_user'), value: activeCharger.user, status: '' },
              ].map((row) => (
                <div key={row.label} className="px-5 py-3 flex items-center justify-between gap-4 text-sm">
                  <span className={mutedCls}>{row.label}</span>
                  <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                    <span>{row.value}</span>
                    {row.status && (
                      <span className={darkTheme ? 'text-teal-400' : 'text-teal-700'}>
                        {row.status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'info' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`border rounded-2xl p-5 space-y-3 ${cardCls}`}>
                <div className="text-sm font-semibold">{tr('info_title')}</div>
                <div className={`divide-y text-sm ${darkTheme ? 'divide-slate-800' : 'divide-slate-100'}`}>
                  {[
                    {
                      k: tr('tariff'),
                      v: `${fmt(activeTariff.price, 4)} €/kWh${activeTariff.tag ? ` (${activeTariff.tag})` : ''}`,
                    },
                    { k: tr('firmware'), v: '2.0.1' },
                    { k: tr('software'), v: '2.7.1' },
                    { k: tr('eco_mode'), v: tr('enabled') },
                    { k: tr('dlm'), v: tr('enabled') },
                    { k: tr('solar'), v: tr('disabled') },
                    { k: tr('integration'), v: 'daze_home · v1.3.15' },
                  ].map((item) => (
                    <div key={item.k} className="py-2 flex items-center justify-between">
                      <span className={mutedCls}>{item.k}</span>
                      <span className="font-mono text-xs tabular-nums">{item.v}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className={`border rounded-2xl p-5 space-y-3 ${cardCls}`}>
                <div className="text-sm font-semibold">{tr('preferences_title')}</div>
                <p className={`text-xs leading-relaxed ${mutedCls}`}>{tr('preferences_note')}</p>
                <div className={`pt-2 border-t text-xs space-y-1.5 ${dividerCls} ${mutedCls}`}>
                  <div>Icônes locales : <span className="font-mono">custom_components/daze_home/brand/</span> (8 PNG RGBA clairs + sombres)</div>
                  <div>Historique natif : <span className="font-mono">daze_home/dashboard_history</span> (Recorder)</div>
                  <div>Carte Lovelace : <span className="font-mono">custom:daze-home-card</span> (auto-enregistrée)</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      )}

      {/* Couverture des 6 langues */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          Fichiers de traduction et intégration embarquée
        </h2>
        <div className="border border-slate-200 rounded-xl bg-white divide-y divide-slate-100">
          {DASHBOARD_LANGUAGES.map((item) => (
            <div
              key={item.code}
              className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-semibold text-slate-700 w-10">
                  {item.shortLabel}
                </span>
                <span className="font-medium text-slate-900">{item.label}</span>
                <span className="text-xs text-slate-500 font-mono">
                  {Object.keys(DASHBOARD_I18N[item.code]).length} clés UI
                </span>
              </div>
              <button
                type="button"
                onClick={() => onOpenFile(item.haTranslationFile)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:text-teal-900 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileCode2 className="w-3.5 h-3.5" />
                {item.haTranslationFile}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
