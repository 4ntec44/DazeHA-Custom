import { useMemo, useState } from 'react';
import { Download, FileCode2, Moon, Sun } from 'lucide-react';
import {
  DASHBOARD_I18N,
  DASHBOARD_LANGUAGES,
  type DashboardLang,
} from '../data/dashboardI18n';
import { SCENARIO_LABELS, type ChargerScenario } from '../data/haSimulation';
import { downloadDashboardPanelJs } from '../utils/downloadPackage';

type PanelTab = 'overview' | 'diagnostics' | 'info';

interface DashboardPreviewViewProps {
  onOpenFile: (fileId: string) => void;
}

export function DashboardPreviewView({ onOpenFile }: DashboardPreviewViewProps) {
  const [lang, setLang] = useState<DashboardLang>('fr');
  const [scenario, setScenario] = useState<ChargerScenario>('charging');
  const [tab, setTab] = useState<PanelTab>('overview');
  const [darkTheme, setDarkTheme] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [downloadingJs, setDownloadingJs] = useState(false);

  const locale = useMemo(
    () => DASHBOARD_LANGUAGES.find((l) => l.code === lang)?.locale ?? 'fr-FR',
    [lang]
  );

  const tr = (key: string) => DASHBOARD_I18N[lang]?.[key] ?? DASHBOARD_I18N.en[key] ?? key;

  const isCharging = scenario === 'charging';
  const isPaused = scenario === 'paused';

  const powerKw = isCharging ? 6.74 : 0;
  const maxLimitKw = 7.36;
  const progressPct = Math.round((powerKw / maxLimitKw) * 100);
  const sessionKwh = isCharging ? 7.36 : isPaused ? 4.12 : 0;
  const tariff = 0.251;
  const costFormatted = (sessionKwh * tariff).toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const handleSimulatedAction = (nextScenario: ChargerScenario) => {
    setScenario(nextScenario);
    setActionMsg(tr('Comando inviato'));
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

  const surface = darkTheme
    ? 'bg-slate-950 text-slate-100 border-slate-800'
    : 'bg-white text-slate-900 border-slate-200';
  const subSurface = darkTheme
    ? 'bg-slate-900/90 border-slate-800 text-slate-200'
    : 'bg-slate-50 border-slate-200 text-slate-700';
  const mutedText = darkTheme ? 'text-slate-400' : 'text-slate-500';

  const statusText = isCharging
    ? tr('Ricarica attiva')
    : isPaused
      ? tr('Auto collegata')
      : tr('In attesa');

  const statusColor = isCharging
    ? darkTheme
      ? 'text-amber-400'
      : 'text-amber-700'
    : isPaused
      ? darkTheme
        ? 'text-sky-400'
        : 'text-sky-700'
      : mutedText;

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <div className="text-xs font-medium text-slate-500">
          Source intégrée : 4ntec44/DazeDashboard-Prev → custom_components/daze/frontend/daze-dashboard-panel.js
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Tableau de bord intégré et 6 langues
        </h1>
        <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
          Le panneau latéral de <span className="font-mono text-slate-800">DazeDashboard-Prev</span> est désormais embarqué directement dans <span className="font-mono text-slate-800">custom_components/daze</span> (sans seconde intégration à installer), raccordé via <span className="font-mono text-slate-800">panel.py</span> et <span className="font-mono text-slate-800">entity_map.py</span>, et traduit en français, anglais, italien, espagnol, chinois et japonais.
        </p>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 py-4">
        <div className="flex flex-wrap items-center gap-3">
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
            {(['standby', 'charging', 'paused'] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setScenario(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  scenario === key
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {SCENARIO_LABELS[key]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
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
            onClick={handleDownloadJs}
            disabled={downloadingJs}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            daze-dashboard-panel.js
          </button>
        </div>
      </div>

      {/* Aperçu interactif du panneau DAZE Dashboard */}
      <div className={`border rounded-2xl overflow-hidden transition-colors ${surface}`}>
        <div
          className={`px-5 py-4 border-b flex flex-wrap items-center justify-between gap-4 ${
            darkTheme ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-slate-50'
          }`}
        >
          <div>
            <div className="text-base font-bold tracking-tight">DAZE Dashboard</div>
            <div className={`text-xs ${mutedText}`}>
              {tr('Wallbox · Charge Center')} · v0.5.1
            </div>
          </div>

          <div
            className={`inline-flex items-center gap-1 p-1 rounded-lg ${
              darkTheme ? 'bg-slate-800' : 'bg-slate-200/70'
            }`}
          >
            {(
              [
                { id: 'overview', label: tr('Panoramica') },
                { id: 'diagnostics', label: tr('Diagnostica') },
                { id: 'info', label: tr('Informazioni') },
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
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Bandeau principal (Hero) */}
          <div className={`rounded-xl border p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center ${subSurface}`}>
            <div className="md:col-span-7 space-y-3">
              <div className={`text-xs font-semibold ${statusColor}`}>{statusText}</div>
              <h2 className="text-2xl font-bold tracking-tight">
                {tr('Energia in tempo reale')}
              </h2>
              <p className={`text-xs ${mutedText}`}>
                {tr('Wallbox DAZE · aggiornamento live da Home Assistant')}
              </p>

              <div className="grid grid-cols-3 gap-4 pt-2">
                <div>
                  <div className={`text-xs ${mutedText}`}>{tr('Energia sessione')}</div>
                  <div className="mt-0.5 text-lg font-bold font-mono tabular-nums">
                    {sessionKwh.toLocaleString(locale, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{' '}
                    <span className={`text-xs font-normal ${mutedText}`}>kWh</span>
                  </div>
                </div>
                <div>
                  <div className={`text-xs ${mutedText}`}>{tr('Durata')}</div>
                  <div className="mt-0.5 text-lg font-bold font-mono tabular-nums">
                    {isCharging ? '01:05' : isPaused ? '00:38' : '—'}
                  </div>
                </div>
                <div>
                  <div className={`text-xs ${mutedText}`}>{tr('Costo stimato')}</div>
                  <div className="mt-0.5 text-lg font-bold font-mono tabular-nums">
                    {costFormatted}{' '}
                    <span className={`text-xs font-normal ${mutedText}`}>€</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-5 space-y-3">
              <div className="flex items-baseline justify-between">
                <span className={`text-xs font-medium ${mutedText}`}>{tr('Potenza')}</span>
                <span className="text-2xl font-bold font-mono tabular-nums">
                  {powerKw.toLocaleString(locale, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{' '}
                  <span className={`text-xs font-normal ${mutedText}`}>kW</span>
                </span>
              </div>
              <div
                className={`h-2.5 rounded-full overflow-hidden ${
                  darkTheme ? 'bg-slate-800' : 'bg-slate-200'
                }`}
              >
                <div
                  className="h-full bg-teal-600 transition-transform duration-300 origin-left"
                  style={{ transform: `scaleX(${progressPct / 100})` }}
                />
              </div>
              <div className={`flex items-center justify-between text-xs font-mono tabular-nums ${mutedText}`}>
                <span>0%</span>
                <span>
                  {progressPct}% {tr('del limite')}
                </span>
                <span>100%</span>
              </div>
            </div>
          </div>

          {tab === 'overview' && (
            <div className="space-y-5">
              <div className={`rounded-xl border p-5 flex flex-wrap items-center justify-between gap-4 ${subSurface}`}>
                <div>
                  <div className="text-sm font-semibold">{tr('Controllo ricarica')}</div>
                  <div className={`text-xs mt-0.5 ${mutedText}`}>
                    {actionMsg ?? tr('Stato operativo della presa')}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSimulatedAction('charging')}
                    className="px-3.5 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isPaused ? tr('Riprendi ricarica') : tr('Avvia ricarica')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSimulatedAction('paused')}
                    className={`px-3.5 py-2 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      darkTheme
                        ? 'border-slate-700 text-slate-200 hover:bg-slate-800'
                        : 'border-slate-300 text-slate-700 bg-white hover:bg-slate-100'
                    }`}
                  >
                    {tr('Ferma ricarica')}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  {
                    label: tr('Potenza ricarica'),
                    value: `${powerKw.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kW`,
                  },
                  {
                    label: tr('Carico contatore'),
                    value: isCharging ? '7.10 kW' : '0.37 kW',
                  },
                  {
                    label: tr('Limite ricarica'),
                    value: `${maxLimitKw.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kW`,
                  },
                  {
                    label: tr('Errore sistema'),
                    value: tr('Nessun errore'),
                  },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className={`rounded-xl border p-4 ${
                      darkTheme ? 'border-slate-800 bg-slate-900/50' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className={`text-xs ${mutedText}`}>{metric.label}</div>
                    <div className="mt-1 text-base font-semibold font-mono tabular-nums">
                      {metric.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'diagnostics' && (
            <div className={`rounded-xl border divide-y ${darkTheme ? 'border-slate-800 divide-slate-800' : 'border-slate-200 divide-slate-100'}`}>
              <div className="px-5 py-3 text-sm font-semibold">
                {tr('Diagnostica intelligente')}
              </div>
              {[
                { label: tr('Temperatura case'), value: isCharging ? '38,0 °C' : '32,0 °C', status: 'OK' },
                { label: tr('Temperatura scheda'), value: isCharging ? '42,0 °C' : '34,0 °C', status: 'OK' },
                { label: tr('Ventola'), value: tr('In attesa'), status: tr('Disponibile') },
                { label: tr('Wi-Fi'), value: tr('Connesso'), status: 'OK' },
                { label: tr('Sistema'), value: tr('Nessun errore'), status: 'OK' },
                { label: tr('ID sessione'), value: isCharging || isPaused ? '1784747643733' : '—', status: '' },
              ].map((row) => (
                <div key={row.label} className="px-5 py-3 flex items-center justify-between gap-4 text-sm">
                  <span className={mutedText}>{row.label}</span>
                  <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                    <span>{row.value}</span>
                    {row.status && <span className="text-teal-600">{row.status}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'info' && (
            <div className="space-y-4">
              <div className={`rounded-xl border p-5 space-y-3 ${subSurface}`}>
                <div className="text-sm font-semibold">{tr('Informazioni DAZE')}</div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <div className={`text-xs ${mutedText}`}>{tr('Tariffa energetica')}</div>
                    <div className="font-mono font-semibold tabular-nums mt-0.5">
                      {tariff.toLocaleString(locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 })} €
                    </div>
                  </div>
                  <div>
                    <div className={`text-xs ${mutedText}`}>{tr('Firmware')}</div>
                    <div className="font-mono font-semibold tabular-nums mt-0.5">2.0.1</div>
                  </div>
                  <div>
                    <div className={`text-xs ${mutedText}`}>{tr('Software')}</div>
                    <div className="font-mono font-semibold tabular-nums mt-0.5">2.7.1</div>
                  </div>
                  <div>
                    <div className={`text-xs ${mutedText}`}>{tr('Integrazione')}</div>
                    <div className="font-mono font-semibold mt-0.5">daze</div>
                  </div>
                </div>
              </div>
              <div className={`rounded-xl border p-5 space-y-2 ${subSurface}`}>
                <div className="text-sm font-semibold">{tr('Preferenze pannello')}</div>
                <p className={`text-xs leading-relaxed ${mutedText}`}>
                  {tr('Modifica queste preferenze da Impostazioni → Dispositivi e servizi → DAZE Dashboard → Configura. Nessun YAML richiesto.')}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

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
