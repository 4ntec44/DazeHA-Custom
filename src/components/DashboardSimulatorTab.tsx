import { useMemo, useState } from 'react';
import type { DashboardLang } from '../data/dashboardI18n';

export interface SimulatorChargerInfo {
  id: string;
  name: string;
  voltages: [number, number, number];
  limitKw: number;
}

interface ChargerSimProfile {
  batteryKwh: number;
  currentSoc: number;
  targetSoc: number;
  efficiency: number;
  plugIn: string;
  departure: string;
  phases: 'mono' | 'tri';
  voltage: number;
  hcAmps: number;
  hpAmps: number;
  mode: 'hc_only' | 'hc_deadline' | 'immediate' | 'paused';
}

type TariffMode = 'tou' | 'tempo' | 'fixed';
type TempoColor = 'blue' | 'white' | 'red';

export interface SimulatorSessionInfo {
  chargerId: string;
  energyKwh: number;
  durationMin: number;
  status: 'active' | 'completed';
}

interface DashboardSimulatorTabProps {
  chargers: SimulatorChargerInfo[];
  sessions: SimulatorSessionInfo[];
  activeChargerId: string;
  darkTheme: boolean;
  lang: DashboardLang;
  locale: string;
}

function estimateEfficiency(
  sessions: SimulatorSessionInfo[],
  chargerId: string
): { efficiency: number; count: number; avgPowerKw: number } {
  const mine = sessions.filter((s) => s.chargerId === chargerId);
  const completed = mine.filter(
    (s) => s.status !== 'active' && s.energyKwh > 0.2 && s.durationMin >= 5
  );
  const valid = completed.length
    ? completed
    : mine.filter((s) => s.energyKwh >= 0.5 && s.durationMin >= 10);
  if (!valid.length) {
    return { efficiency: 100, count: 0, avgPowerKw: 0 };
  }
  let totalEnergy = 0;
  let totalHours = 0;
  for (const s of valid) {
    const h = s.durationMin / 60;
    if (s.energyKwh > 0 && h > 0) {
      totalEnergy += s.energyKwh;
      totalHours += h;
    }
  }
  if (totalEnergy <= 0 || totalHours <= 0) {
    return { efficiency: 100, count: 0, avgPowerKw: 0 };
  }
  const avgPowerKw = totalEnergy / totalHours;
  const rawEff = ((avgPowerKw * 0.96 - 0.25) / avgPowerKw) * 100;
  return {
    efficiency: Math.max(75, Math.min(100, Math.round(rawEff))),
    count: valid.length,
    avgPowerKw,
  };
}

function timeToSlot(hhmm: string): number {
  const [hRaw, mRaw] = String(hhmm || '00:00').split(':');
  const h = Math.max(0, Math.min(23, Number(hRaw) || 0));
  const m = Math.max(0, Math.min(59, Number(mRaw) || 0));
  return (h * 2 + (m >= 30 ? 1 : 0)) % 48;
}

function slotToTime(idx: number): string {
  const norm = ((idx % 48) + 48) % 48;
  return `${String(Math.floor(norm / 2)).padStart(2, '0')}:${norm % 2 === 0 ? '00' : '30'}`;
}

function makeSlots(ranges: Array<[number, number]>): boolean[] {
  const arr = new Array<boolean>(48).fill(false);
  for (const [start, end] of ranges) {
    if (start < end) {
      for (let i = start; i < end; i++) arr[i % 48] = true;
    } else if (start > end) {
      for (let i = start; i < 48; i++) arr[i] = true;
      for (let i = 0; i < end; i++) arr[i] = true;
    }
  }
  return arr;
}

function deriveWindows(slots: boolean[]): string[] {
  const res: Array<{ start: number; end: number }> = [];
  let i = 0;
  while (i < 48) {
    if (!slots[i]) {
      i += 1;
      continue;
    }
    const start = i;
    while (i < 48 && slots[i]) i += 1;
    res.push({ start, end: i % 48 });
  }
  if (res.length > 1 && res[0].start === 0 && res[res.length - 1].end === 0) {
    res[res.length - 1].end = res[0].end;
    res.shift();
  }
  return res.map((w) => `${slotToTime(w.start)}–${slotToTime(w.end)}`);
}

function formatDuration(minutes: number): string {
  if (minutes <= 0) return '0 min';
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} h`;
  return `${h} h ${String(m).padStart(2, '0')}`;
}

function defaultProfileFor(charger: SimulatorChargerInfo): ChargerSimProfile {
  const isTri = charger.voltages[1] > 50 && charger.voltages[2] > 50;
  const voltage = Math.max(110, Math.min(260, Math.round(charger.voltages[0] || 230)));
  const maxA = Math.max(6, Math.min(32, Math.round((charger.limitKw * 1000) / (voltage * (isTri ? 3 : 1)))));
  return {
    batteryKwh: 60,
    currentSoc: charger.id === 'carport' ? 40 : 25,
    targetSoc: 80,
    efficiency: 90,
    plugIn: charger.id === 'carport' ? '18:30' : '19:00',
    departure: '07:30',
    phases: isTri ? 'tri' : 'mono',
    voltage,
    hcAmps: maxA,
    hpAmps: Math.max(6, Math.min(maxA, 16)),
    mode: 'hc_deadline',
  };
}

export function DashboardSimulatorTab({
  chargers,
  sessions,
  activeChargerId,
  darkTheme,
  lang,
  locale,
}: DashboardSimulatorTabProps) {
  const isEn = lang === 'en';
  const [tariffMode, setTariffMode] = useState<TariffMode>('tou');
  const [preset, setPreset] = useState<string>('nuit');
  const [hcSlots, setHcSlots] = useState<boolean[]>(() => makeSlots([[44, 12]]));
  const [dragVal, setDragVal] = useState<boolean | null>(null);
  const [fixedPrice, setFixedPrice] = useState(0.2016);
  const [hcPrice, setHcPrice] = useState(0.1696);
  const [hpPrice, setHpPrice] = useState(0.2146);
  const [tempoColor, setTempoColor] = useState<TempoColor>('blue');
  const [tempoAllowRedHp, setTempoAllowRedHp] = useState(false);
  const [tempoPrices, setTempoPrices] = useState({
    blueHc: 0.1296,
    blueHp: 0.1609,
    whiteHc: 0.1486,
    whiteHp: 0.1894,
    redHc: 0.1568,
    redHp: 0.7562,
  });

  const [profiles, setProfiles] = useState<Record<string, ChargerSimProfile>>(() => {
    const init: Record<string, ChargerSimProfile> = {};
    for (const c of chargers) init[c.id] = defaultProfileFor(c);
    return init;
  });
  const [selectedIds, setSelectedIds] = useState<string[]>(() => chargers.map((c) => c.id));

  const getProfile = (c: SimulatorChargerInfo): ChargerSimProfile =>
    profiles[c.id] ?? defaultProfileFor(c);

  const updateActiveProfile = (charger: SimulatorChargerInfo, patch: Partial<ChargerSimProfile>) => {
    setProfiles((prev) => ({
      ...prev,
      [charger.id]: { ...(prev[charger.id] ?? defaultProfileFor(charger)), ...patch },
    }));
  };

  const activePrices = useMemo(() => {
    if (tariffMode === 'fixed') return { hc: fixedPrice, hp: fixedPrice };
    if (tariffMode === 'tempo') {
      if (tempoColor === 'red') return { hc: tempoPrices.redHc, hp: tempoPrices.redHp };
      if (tempoColor === 'white') return { hc: tempoPrices.whiteHc, hp: tempoPrices.whiteHp };
      return { hc: tempoPrices.blueHc, hp: tempoPrices.blueHp };
    }
    return { hc: hcPrice, hp: hpPrice };
  }, [tariffMode, fixedPrice, hcPrice, hpPrice, tempoColor, tempoPrices]);

  const redHpBlocked = tariffMode === 'tempo' && tempoColor === 'red' && !tempoAllowRedHp;

  const simulateOne = (cfg: ChargerSimProfile, chargerId: string) => {
    const effInfo = estimateEfficiency(sessions, chargerId);
    const eff = Math.max(0.5, Math.min(1, effInfo.efficiency / 100));
    const socDelta = Math.max(0, cfg.targetSoc - cfg.currentSoc);
    const batteryKwh = (cfg.batteryKwh * socDelta) / 100;
    const gridKwh = batteryKwh / eff;
    const mult = cfg.phases === 'tri' ? 3 : 1;
    const nominalKw = (cfg.hcAmps * cfg.voltage * mult) / 1000;
    const start = timeToSlot(cfg.plugIn);
    const end = timeToSlot(cfg.departure);
    const windowSlots: number[] = [];
    if (cfg.mode === 'immediate' || start === end) {
      for (let i = 0; i < 48; i++) windowSlots.push((start + i) % 48);
    } else {
      let cur = start;
      while (cur !== end && windowSlots.length < 48) {
        windowSlots.push(cur);
        cur = (cur + 1) % 48;
      }
    }
    const inWin = new Set(windowSlots);
    const allocs = Array.from({ length: 48 }, (_, idx) => ({
      idx,
      isHc: Boolean(hcSlots[idx]),
      inWindow: cfg.mode !== 'paused' && inWin.has(idx),
      charging: false,
      usedHp: false,
      kwh: 0,
      amps: 0,
    }));

    let rem = gridKwh;
    let hcKwh = 0;
    let hpKwh = 0;
    if (cfg.mode !== 'paused' && rem > 0.001) {
      if (cfg.mode === 'immediate') {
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
        if (cfg.mode === 'hc_deadline' && !redHpBlocked && rem > 0.001) {
          let firstHcPos = -1;
          let lastHcPos = -1;
          for (let p = 0; p < windowSlots.length; p++) {
            if (allocs[windowSlots[p]].isHc) {
              if (firstHcPos === -1) firstHcPos = p;
              lastHcPos = p;
            }
          }
          const hpOrder: number[] = [];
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

    const delivered = cfg.mode === 'paused' ? 0 : hcKwh + hpKwh;
    const shortfallKwh = Math.max(0, gridKwh - delivered);
    let firstSlot: string | null = null;
    let lastSlot: string | null = null;
    for (const s of windowSlots) {
      if (allocs[s].charging) {
        if (firstSlot === null) firstSlot = slotToTime(s);
        lastSlot = slotToTime((s + 1) % 48);
      }
    }
    const effectiveKw = cfg.mode === 'paused' ? 0 : nominalKw;
    const effectiveAmps = cfg.mode === 'paused' ? 0 : cfg.hcAmps;
    const durationMin = Math.round(effectiveKw > 0 ? (delivered / effectiveKw) * 60 : 0);
    const costPlanned = hcKwh * activePrices.hc + hpKwh * activePrices.hp;
    const costImmediateHp = delivered * activePrices.hp;
    const savings = delivered > 0 ? Math.max(0, costImmediateHp - costPlanned) : 0;
    const savingsPct = costImmediateHp > 0 ? (savings / costImmediateHp) * 100 : 0;
    const addedSoc = cfg.batteryKwh > 0 ? ((delivered * eff) / cfg.batteryKwh) * 100 : 0;
    const achievedSoc =
      cfg.mode === 'paused'
        ? cfg.currentSoc
        : Math.min(cfg.targetSoc, Math.round(cfg.currentSoc + addedSoc));
    return {
      batteryKwh,
      gridKwh: cfg.mode === 'paused' ? 0 : gridKwh,
      hcKw: effectiveKw,
      effectiveAmps,
      hcKwh,
      hpKwh,
      shortfallKwh,
      durationMin,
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
  };

  const activeCharger = chargers.find((c) => c.id === activeChargerId) ?? chargers[0];
  const activeCfg = getProfile(activeCharger);
  const activeSim = simulateOne(activeCfg, activeCharger.id);

  const includedChargers = chargers.filter((c) => selectedIds.includes(c.id));
  const simRows = (includedChargers.length ? includedChargers : [activeCharger]).map((c) => {
    const cfg = getProfile(c);
    return { charger: c, cfg, sim: simulateOne(cfg, c.id) };
  });

  const isFleet = simRows.length > 1;
  const fleetGridKwh = simRows.reduce((s, r) => s + r.sim.gridKwh, 0);
  const fleetCost = simRows.reduce((s, r) => s + r.sim.costPlanned, 0);
  const fleetCostHp = simRows.reduce((s, r) => s + r.sim.costImmediateHp, 0);
  const fleetSavings = simRows.reduce((s, r) => s + r.sim.savings, 0);
  const fleetSavingsPct = fleetCostHp > 0 ? (fleetSavings / fleetCostHp) * 100 : 0;
  const fleetDurationMin = simRows.reduce((m, r) => Math.max(m, r.sim.durationMin), 0);

  const hcHours = hcSlots.filter(Boolean).length * 0.5;
  const windows = deriveWindows(hcSlots);

  const fmt = (n: number, d: number) =>
    n.toLocaleString(locale, { minimumFractionDigits: d, maximumFractionDigits: d });

  const cardCls = darkTheme
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900';
  const mutedCls = darkTheme ? 'text-slate-400' : 'text-slate-500';
  const segWrapCls = darkTheme ? 'bg-slate-800' : 'bg-slate-100';
  const inputCls = darkTheme
    ? 'bg-slate-950 border-slate-700 text-slate-100'
    : 'bg-white border-slate-300 text-slate-900';

  const applyPreset = (id: string) => {
    setPreset(id);
    if (id === 'nuit') {
      setTariffMode('tou');
      setHcSlots(makeSlots([[44, 12]]));
      setHcPrice(0.1696);
      setHpPrice(0.2146);
    } else if (id === 'meridienne') {
      setTariffMode('tou');
      setHcSlots(makeSlots([[25, 29], [3, 15]]));
      setHcPrice(0.1696);
      setHpPrice(0.2146);
    } else if (id === 'tempo') {
      setTariffMode('tempo');
      setHcSlots(makeSlots([[44, 12]]));
    } else if (id === 'fixed') {
      setTariffMode('fixed');
    }
  };

  const toggleSlot = (idx: number, val: boolean) => {
    setPreset('custom');
    setHcSlots((prev) => prev.map((v, i) => (i === idx ? val : v)));
  };

  const isPaused = activeCfg.mode === 'paused';
  const isImmediate = activeCfg.mode === 'immediate';
  const isDeadline = activeCfg.mode === 'hc_deadline';
  const modeHint = isPaused
    ? isEn
      ? 'Paused (0 A) — charging controls suspended'
      : 'En pause (0 A) — réglages de charge figés'
    : isImmediate
      ? `${isEn ? 'Immediate charge upon plug-in' : 'Charge immédiate dès le branchement'}${
          activeSim.lastSlot ? ` · ${isEn ? 'Est. end' : 'Fin estimée'} ${activeSim.lastSlot}` : ''
        }`
      : activeCfg.mode === 'hc_only'
        ? isEn
          ? 'Off-peak only — peak fallback disabled'
          : 'HC uniquement — secours HP désactivé'
        : isEn
          ? 'Off-peak first — peak fallback ready before departure'
          : 'HC prioritaires — secours HP prêt avant le départ';
  const effInfo = activeSim.effInfo;
  const effNote =
    effInfo.count === 0
      ? isEn
        ? 'No recorded sessions — initial value'
        : 'Aucune session enregistrée — valeur initiale'
      : isEn
        ? `Estimated from ${effInfo.count} session${effInfo.count > 1 ? 's' : ''} (avg. ${fmt(effInfo.avgPowerKw, 1)} kW)`
        : `Estimé sur ${effInfo.count} session${effInfo.count > 1 ? 's' : ''} (moy. ${fmt(effInfo.avgPowerKw, 1)} kW)`;
  const socNowPct = Math.max(0, Math.min(100, activeCfg.currentSoc));
  const socAddPct = Math.max(0, Math.min(100 - socNowPct, activeSim.achievedSoc - socNowPct));
  const socMissPct = Math.max(
    0,
    Math.min(100 - socNowPct - socAddPct, activeCfg.targetSoc - activeSim.achievedSoc)
  );

  const statusText =
    activeCfg.mode === 'paused'
      ? isEn
        ? 'Charging paused (0 A) · No energy delivered'
        : 'Charge en pause (0 A) · Aucune énergie délivrée'
      : activeSim.shortfallKwh >= 0.05
        ? isEn
          ? `Shortfall ${fmt(activeSim.shortfallKwh, 1)} kWh before ${activeCfg.departure}`
          : `Manque ${fmt(activeSim.shortfallKwh, 1)} kWh avant ${activeCfg.departure}`
        : activeSim.firstSlot
          ? `${isEn ? 'Target reached' : 'Cible atteinte'} · ${activeSim.firstSlot} → ${activeSim.lastSlot}`
          : isEn
            ? 'No charging needed'
            : 'Aucune charge nécessaire';

  return (
    <div
      className="space-y-4 select-none"
      onPointerUp={() => setDragVal(null)}
      onPointerLeave={() => setDragVal(null)}
    >
      <div className={`border rounded-2xl p-5 space-y-3 select-text ${cardCls}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold">
              {isEn ? 'Charging simulator' : 'Simulateur de recharge'}
            </h3>
            <p className={`text-xs mt-0.5 ${mutedCls}`}>
              {isEn
                ? 'Estimate charging time and cost across one or more chargers based on your tariffs.'
                : 'Estimez la durée et le coût de recharge sur une ou plusieurs bornes selon vos tarifs.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={preset}
              onChange={(e) => applyPreset(e.target.value)}
              className={`border rounded-lg px-2.5 py-1.5 text-xs font-medium cursor-pointer ${inputCls}`}
            >
              <option value="nuit">{isEn ? 'Night off-peak (22:00–06:00)' : 'EDF HC Nuit (22h–06h)'}</option>
              <option value="meridienne">{isEn ? 'Midday + Night off-peak' : 'HC Méridiennes + Nuit'}</option>
              <option value="tempo">EDF Tempo (22h–06h)</option>
              <option value="fixed">{isEn ? 'Fixed tariff' : 'Tarif fixe'}</option>
              <option value="custom">{isEn ? 'Custom slots' : 'Personnalisé'}</option>
            </select>
            {chargers.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setSelectedIds(chargers.map((c) => c.id))}
                  className={`border rounded-lg px-2.5 py-1.5 text-xs font-medium cursor-pointer ${inputCls}`}
                >
                  {isEn ? 'All chargers' : 'Tout le parc'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIds([activeCharger.id])}
                  className={`border rounded-lg px-2.5 py-1.5 text-xs font-medium cursor-pointer ${inputCls}`}
                >
                  {isEn ? 'Active charger' : 'Borne active'}
                </button>
              </>
            )}
          </div>
        </div>
        {chargers.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {chargers.map((c) => {
              const checked = selectedIds.includes(c.id);
              return (
                <label
                  key={c.id}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 border rounded-lg text-xs font-medium cursor-pointer ${
                    checked
                      ? darkTheme
                        ? 'border-teal-500 bg-teal-950/30 text-teal-200'
                        : 'border-teal-600 bg-teal-50 text-teal-900'
                      : darkTheme
                        ? 'border-slate-700 bg-slate-800 text-slate-300'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedIds((prev) => (prev.includes(c.id) ? prev : [...prev, c.id]));
                      } else if (selectedIds.length > 1) {
                        setSelectedIds((prev) => prev.filter((id) => id !== c.id));
                      }
                    }}
                    className="accent-teal-600"
                  />
                  <span>{c.name}</span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 select-text">
        <div className={`border rounded-xl p-4 ${cardCls}`}>
          <div className={`text-xs ${mutedCls}`}>
            {isEn ? 'Grid energy' : 'Énergie à prélever'}
            {isFleet ? ` (${simRows.length})` : ''}
          </div>
          <div className="font-mono text-lg font-bold tabular-nums mt-1">
            {fmt(isFleet ? fleetGridKwh : activeSim.gridKwh, 1)}{' '}
            <span className={`text-xs font-normal ${mutedCls}`}>kWh</span>
          </div>
          <div className={`text-xs mt-0.5 ${mutedCls}`}>
            {isFleet
              ? isEn
                ? 'Fleet total'
                : 'Total du parc simulé'
              : isPaused
                ? '0 A · —'
                : `+${fmt(activeSim.batteryKwh, 1)} kWh (${activeCfg.currentSoc}% → ${activeSim.achievedSoc}%)`}
          </div>
        </div>
        <div className={`border rounded-xl p-4 ${cardCls}`}>
          <div className={`text-xs ${mutedCls}`}>{isEn ? 'Estimated duration' : 'Durée estimée'}</div>
          <div className="font-mono text-lg font-bold tabular-nums mt-1">
            {formatDuration(isFleet ? fleetDurationMin : activeSim.durationMin)}
          </div>
          <div className={`text-xs mt-0.5 ${mutedCls}`}>
            {fmt(activeSim.hcKw, 1)} kW ({activeSim.effectiveAmps} A · {activeCfg.phases === 'tri' ? 'Tri' : 'Mono'})
          </div>
        </div>
        <div className={`border rounded-xl p-4 ${cardCls}`}>
          <div className={`text-xs ${mutedCls}`}>{isEn ? 'Planned cost' : 'Coût estimé planifié'}</div>
          <div className="font-mono text-lg font-bold tabular-nums mt-1">
            {fmt(isFleet ? fleetCost : activeSim.costPlanned, 2)}{' '}
            <span className={`text-xs font-normal ${mutedCls}`}>€</span>
          </div>
          <div className={`text-xs mt-0.5 ${mutedCls}`}>
            {isEn ? 'vs peak' : 'vs HP'} : {fmt(isFleet ? fleetCostHp : activeSim.costImmediateHp, 2)} €
          </div>
        </div>
        <div className={`border rounded-xl p-4 ${cardCls}`}>
          <div className={`text-xs ${mutedCls}`}>{isEn ? 'Estimated savings' : 'Économie estimée'}</div>
          <div className={`font-mono text-lg font-bold tabular-nums mt-1 ${darkTheme ? 'text-teal-400' : 'text-teal-700'}`}>
            {fmt(isFleet ? fleetSavings : activeSim.savings, 2)}{' '}
            <span className={`text-xs font-normal ${mutedCls}`}>€</span>
          </div>
          <div className={`text-xs mt-0.5 ${mutedCls}`}>
            {fmt(isFleet ? fleetSavingsPct : activeSim.savingsPct, 0)} % {isEn ? 'tariff gap' : 'd’écart tarifaire'}
          </div>
        </div>
      </div>

      <div className={`border rounded-2xl p-5 space-y-4 ${cardCls}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 select-text">
          <div>
            <h3 className="text-sm font-semibold">
              {isEn ? 'Interactive 24h timeline (click-drag for off-peak)' : 'Frise interactive 24 h (cliquer-glisser pour les HC)'}
            </h3>
            <p className={`text-xs mt-0.5 ${mutedCls}`}>
              {fmt(hcHours, 1)} h {isEn ? 'off-peak' : 'en Heures Creuses'} ·{' '}
              {windows.length ? windows.join(' · ') : isEn ? 'No off-peak slots' : 'Aucun créneau HC'}
            </p>
          </div>
          <div className={`inline-flex items-center gap-1 p-1 rounded-lg ${segWrapCls}`}>
            {(
              [
                ['tou', isEn ? 'Off-peak / Peak' : 'HP / HC'],
                ['tempo', 'EDF Tempo'],
                ['fixed', isEn ? 'Fixed' : 'Fixe'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTariffMode(id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  tariffMode === id
                    ? darkTheme
                      ? 'bg-slate-950 text-white shadow-sm'
                      : 'bg-white text-slate-900 shadow-sm'
                    : mutedCls
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {tariffMode === 'tempo' && (
          <div
            className={`rounded-lg border px-3 py-2.5 flex flex-wrap items-center justify-between gap-3 select-text ${
              darkTheme ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-xs ${mutedCls}`}>Tempo (06h → 06h) :</span>
              {(
                [
                  ['blue', isEn ? 'Blue' : 'Bleu', 'bg-blue-600 border-blue-600 text-white'],
                  ['white', isEn ? 'White' : 'Blanc', 'bg-slate-700 border-slate-700 text-white'],
                  ['red', isEn ? 'Red' : 'Rouge', 'bg-rose-600 border-rose-600 text-white'],
                ] as const
              ).map(([col, lbl, activeCls]) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => setTempoColor(col)}
                  className={`border rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    tempoColor === col ? activeCls : inputCls
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={tempoAllowRedHp}
                onChange={(e) => setTempoAllowRedHp(e.target.checked)}
                className="accent-rose-600"
              />
              <span>{isEn ? 'Allow peak on Red days' : 'Autoriser HP les jours Rouges'}</span>
            </label>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 select-text">
          {(
            [
              ['hc_only', isEn ? 'Off-peak only' : 'HC uniquement', isEn ? 'Off-peak slots only' : 'Charge en HC uniquement'],
              ['hc_deadline', isEn ? 'Off-peak + deadline' : 'HC + départ assuré', isEn ? 'Peak fallback if needed' : 'Secours HP si besoin'],
              ['immediate', isEn ? 'Immediate' : 'Immédiat', isEn ? 'Charge right away' : 'Dès le branchement'],
              ['paused', isEn ? 'Paused (0 A)' : 'En pause (0 A)', isEn ? 'Charging suspended (0 A)' : 'Charge suspendue (0 A)'],
            ] as const
          ).map(([id, label, desc]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                const targetIds = selectedIds.length ? selectedIds : [activeCharger.id];
                setProfiles((prev) => {
                  const next = { ...prev };
                  for (const c of chargers) {
                    if (targetIds.includes(c.id)) {
                      next[c.id] = { ...(next[c.id] ?? defaultProfileFor(c)), mode: id };
                    }
                  }
                  return next;
                });
              }}
              className={`border rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                activeCfg.mode === id
                  ? darkTheme
                    ? 'border-teal-500 bg-teal-950/30'
                    : 'border-teal-600 bg-teal-50'
                  : darkTheme
                    ? 'border-slate-800 hover:border-slate-700'
                    : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="text-xs font-semibold">{label}</div>
              <div className={`text-[11px] mt-0.5 ${mutedCls}`}>{desc}</div>
            </button>
          ))}
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="min-w-[660px] space-y-2">
            <div className={`text-xs ${mutedCls}`}>
              {isEn ? 'Tariff (click or drag: green = off-peak, gray = peak)' : 'Tarif (cliquer ou glisser : vert = HC, gris = HP)'}
            </div>
            <div className="grid grid-cols-[repeat(48,minmax(0,1fr))] gap-0.5">
              {hcSlots.map((isHc, idx) => (
                <button
                  key={idx}
                  type="button"
                  title={`${slotToTime(idx)}–${slotToTime(idx + 1)}`}
                  onPointerDown={() => {
                    const next = !isHc;
                    setDragVal(next);
                    toggleSlot(idx, next);
                  }}
                  onPointerEnter={() => {
                    if (dragVal !== null) toggleSlot(idx, dragVal);
                  }}
                  className={`h-7 rounded-xs cursor-pointer transition-colors ${
                    isHc
                      ? 'bg-teal-600 hover:bg-teal-700'
                      : redHpBlocked
                        ? 'bg-rose-200 hover:bg-rose-300'
                        : darkTheme
                          ? 'bg-slate-700 hover:bg-slate-600'
                          : 'bg-slate-200 hover:bg-slate-300'
                  }`}
                />
              ))}
            </div>
            {simRows.map(({ charger, cfg, sim }) => (
              <div key={charger.id} className="space-y-1">
                <div className={`text-xs ${mutedCls}`}>
                  {charger.name} ({cfg.plugIn} → {cfg.departure} · {cfg.currentSoc}% → {cfg.targetSoc}%)
                </div>
                <div className="grid grid-cols-[repeat(48,minmax(0,1fr))] gap-0.5">
                  {sim.allocs.map((a) => {
                    const bg = a.charging
                      ? a.usedHp
                        ? 'bg-amber-500'
                        : 'bg-teal-800'
                      : a.inWindow && !a.isHc && redHpBlocked
                        ? 'bg-rose-100'
                        : a.inWindow
                          ? darkTheme
                            ? 'bg-slate-700'
                            : 'bg-slate-200'
                          : darkTheme
                            ? 'bg-slate-800'
                            : 'bg-slate-100';
                    return (
                      <div
                        key={a.idx}
                        title={`${slotToTime(a.idx)} : ${a.charging ? `${a.amps} A · ${fmt(a.kwh, 2)} kWh` : '0 A'}`}
                        className={`h-5 rounded-xs ${bg}`}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
            <div className={`flex justify-between text-[11px] font-mono ${mutedCls}`}>
              <span>00h</span><span>03h</span><span>06h</span><span>09h</span><span>12h</span><span>15h</span><span>18h</span><span>21h</span><span>24h</span>
            </div>
          </div>
        </div>

        <div className={`pt-3 border-t flex flex-wrap items-center justify-between gap-2 text-xs select-text ${darkTheme ? 'border-slate-800' : 'border-slate-100'}`}>
          <div className={`flex flex-wrap items-center gap-4 ${mutedCls}`}>
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-teal-600" />HC</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-teal-800" />{isEn ? 'Off-peak' : 'Charge HC'} ({fmt(activeSim.hcKwh, 1)} kWh)</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-amber-500" />{isEn ? 'Peak fallback' : 'Secours HP'} ({fmt(activeSim.hpKwh, 1)} kWh)</span>
          </div>
          <span className={`font-semibold ${activeSim.shortfallKwh >= 0.05 ? 'text-amber-600' : darkTheme ? 'text-teal-400' : 'text-teal-700'}`}>
            {statusText}
          </span>
        </div>
      </div>

      {isFleet && (
        <div className={`border rounded-2xl overflow-hidden select-text ${cardCls}`}>
          <div className={`px-5 py-3.5 border-b flex items-center justify-between ${darkTheme ? 'border-slate-800' : 'border-slate-100'}`}>
            <h3 className="text-sm font-semibold">{isEn ? 'Multi-charger simulation' : 'Simulation multi-bornes'}</h3>
            <span className={`text-xs ${mutedCls}`}>{simRows.length}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className={`border-b text-left ${darkTheme ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-500'}`}>
                  <th className="px-4 py-2.5 font-medium">{isEn ? 'Charger' : 'Borne'}</th>
                  <th className="px-4 py-2.5 font-medium">{isEn ? 'Power' : 'Puissance'}</th>
                  <th className="px-4 py-2.5 font-medium">{isEn ? 'Battery' : 'Batterie'}</th>
                  <th className="px-4 py-2.5 font-medium text-right">{isEn ? 'Duration' : 'Durée'}</th>
                  <th className="px-4 py-2.5 font-medium text-right">HC / HP</th>
                  <th className="px-4 py-2.5 font-medium text-right">{isEn ? 'Cost' : 'Coût'}</th>
                  <th className="px-4 py-2.5 font-medium">{isEn ? 'Status' : 'Statut'}</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${darkTheme ? 'divide-slate-800' : 'divide-slate-100'}`}>
                {simRows.map(({ charger, cfg, sim }) => {
                  const ok = cfg.mode === 'paused' || sim.shortfallKwh < 0.05;
                  return (
                    <tr key={charger.id}>
                      <td className="px-4 py-2.5 font-semibold whitespace-nowrap">{charger.name}</td>
                      <td className="px-4 py-2.5 font-mono whitespace-nowrap">{fmt(sim.hcKw, 1)} kW ({sim.effectiveAmps} A)</td>
                      <td className="px-4 py-2.5 font-mono whitespace-nowrap">{cfg.currentSoc}% → {cfg.targetSoc}%</td>
                      <td className="px-4 py-2.5 font-mono text-right whitespace-nowrap">{formatDuration(sim.durationMin)}</td>
                      <td className="px-4 py-2.5 font-mono text-right whitespace-nowrap">{fmt(sim.hcKwh, 1)} / {fmt(sim.hpKwh, 1)} kWh</td>
                      <td className="px-4 py-2.5 font-mono text-right whitespace-nowrap">{fmt(sim.costPlanned, 2)} €</td>
                      <td className={`px-4 py-2.5 font-medium whitespace-nowrap ${ok ? (darkTheme ? 'text-teal-400' : 'text-teal-700') : 'text-amber-600'}`}>
                        {ok ? (isEn ? 'Target reached' : 'Cible atteinte') : `-${fmt(sim.shortfallKwh, 1)} kWh`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 select-text">
        <div className={`md:col-span-7 border rounded-2xl p-5 space-y-3 ${cardCls}`}>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">{isEn ? 'Vehicle & charger' : 'Véhicule & borne'}</h3>
            <span className={`text-xs ${mutedCls}`}>{activeCharger.name}</span>
          </div>
          <div className={`text-xs font-semibold ${isPaused ? 'text-amber-600' : darkTheme ? 'text-teal-400' : 'text-teal-700'}`}>
            {modeHint}
          </div>
          <div className="space-y-3 text-xs">
            <div className={`rounded-xl border p-3 space-y-1.5 ${darkTheme ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex justify-between">
                <span className={mutedCls}>{isEn ? 'Achieved level' : 'Niveau atteint'}</span>
                <span className="font-mono tabular-nums">
                  {activeCfg.currentSoc} % → {activeSim.achievedSoc} %
                  {activeSim.achievedSoc < activeCfg.targetSoc
                    ? ` (${isEn ? 'target' : 'cible'} ${activeCfg.targetSoc} %)`
                    : ''}
                </span>
              </div>
              <div className={`h-2 rounded-full overflow-hidden flex ${darkTheme ? 'bg-slate-800' : 'bg-slate-200'}`}>
                <div className="bg-slate-400/70 h-full transition-all" style={{ width: `${socNowPct}%` }} />
                <div className="bg-teal-600 h-full transition-all" style={{ width: `${socAddPct}%` }} />
                <div className="bg-amber-500/70 h-full transition-all" style={{ width: `${socMissPct}%` }} />
              </div>
            </div>
            <label className={`block space-y-1 ${isPaused ? 'opacity-50' : ''}`}>
              <div className="flex justify-between">
                <span className={mutedCls}>{isEn ? 'Battery capacity' : 'Capacité batterie'}</span>
                <span className="font-mono tabular-nums">{activeCfg.batteryKwh} kWh</span>
              </div>
              <input
                type="range"
                min={20}
                max={120}
                step={2}
                disabled={isPaused}
                value={activeCfg.batteryKwh}
                onChange={(e) => updateActiveProfile(activeCharger, { batteryKwh: Number(e.target.value) })}
                className="w-full accent-teal-600 cursor-pointer disabled:cursor-not-allowed"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className={`block space-y-1 ${isPaused ? 'opacity-50' : ''}`}>
                <div className="flex justify-between">
                  <span className={mutedCls}>{isEn ? 'Current battery' : 'Batterie actuelle'}</span>
                  <span className="font-mono tabular-nums">{activeCfg.currentSoc} %</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={99}
                  step={1}
                  disabled={isPaused}
                  value={activeCfg.currentSoc}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    updateActiveProfile(activeCharger, {
                      currentSoc: next,
                      targetSoc: Math.max(next, activeCfg.targetSoc),
                    });
                  }}
                  className="w-full accent-teal-600 cursor-pointer disabled:cursor-not-allowed"
                />
              </label>
              <label className={`block space-y-1 ${isPaused ? 'opacity-50' : ''}`}>
                <div className="flex justify-between">
                  <span className={mutedCls}>{isEn ? 'Target battery' : 'Batterie cible'}</span>
                  <span className="font-mono tabular-nums">{activeCfg.targetSoc} %</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={100}
                  step={1}
                  disabled={isPaused}
                  value={activeCfg.targetSoc}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    updateActiveProfile(activeCharger, {
                      targetSoc: next,
                      currentSoc: Math.min(next, activeCfg.currentSoc),
                    });
                  }}
                  className="w-full accent-teal-600 cursor-pointer disabled:cursor-not-allowed"
                />
              </label>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label className={`block space-y-1 ${isPaused ? 'opacity-50' : ''}`}>
                <span className={mutedCls}>{isEn ? 'Plug-in' : 'Branchement'}</span>
                <input
                  type="time"
                  disabled={isPaused}
                  value={activeCfg.plugIn}
                  onChange={(e) => updateActiveProfile(activeCharger, { plugIn: e.target.value })}
                  className={`w-full border rounded-lg px-2 py-1.5 font-mono disabled:cursor-not-allowed ${inputCls}`}
                />
              </label>
              <label className={`block space-y-1 ${isPaused || isImmediate ? 'opacity-50' : ''}`}>
                <span className={mutedCls}>
                  {isEn ? 'Departure' : 'Départ'}
                  {isImmediate
                    ? ` (${isEn ? 'optional' : 'optionnel'})`
                    : isDeadline
                      ? ` (${isEn ? 'required' : 'assuré'})`
                      : ''}
                </span>
                <input
                  type="time"
                  disabled={isPaused || isImmediate}
                  value={activeCfg.departure}
                  onChange={(e) => updateActiveProfile(activeCharger, { departure: e.target.value })}
                  className={`w-full border rounded-lg px-2 py-1.5 font-mono disabled:cursor-not-allowed ${inputCls} ${
                    isDeadline ? 'border-teal-600 ring-1 ring-teal-600/25' : ''
                  }`}
                />
              </label>
              <label className={`block space-y-1 ${isPaused ? 'opacity-50' : ''}`}>
                <span className={mutedCls}>{isEn ? 'Supply' : 'Installation'}</span>
                <select
                  disabled={isPaused}
                  value={activeCfg.phases}
                  onChange={(e) => updateActiveProfile(activeCharger, { phases: e.target.value as 'mono' | 'tri' })}
                  className={`w-full border rounded-lg px-2 py-1.5 disabled:cursor-not-allowed ${inputCls}`}
                >
                  <option value="mono">{isEn ? 'Single-phase' : 'Mono'}</option>
                  <option value="tri">{isEn ? 'Three-phase' : 'Tri'}</option>
                </select>
              </label>
              <label className={`block space-y-1 ${isPaused ? 'opacity-50' : ''}`}>
                <span className={mutedCls}>{isEn ? 'Voltage' : 'Tension'} (V)</span>
                <input
                  type="number"
                  min={110}
                  max={260}
                  disabled={isPaused}
                  value={activeCfg.voltage}
                  onChange={(e) =>
                    updateActiveProfile(activeCharger, {
                      voltage: Math.max(110, Math.min(260, Number(e.target.value) || 230)),
                    })
                  }
                  className={`w-full border rounded-lg px-2 py-1.5 font-mono disabled:cursor-not-allowed ${inputCls}`}
                />
              </label>
            </div>
            <div className={`rounded-xl border p-3 space-y-1.5 ${darkTheme ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex justify-between">
                <span className={mutedCls}>{isEn ? 'Charging efficiency' : 'Rendement charge'}</span>
                <span className="font-mono tabular-nums">{effInfo.efficiency} %</span>
              </div>
              <div className={`h-2 rounded-full overflow-hidden ${darkTheme ? 'bg-slate-800' : 'bg-slate-200'}`}>
                <div className="bg-teal-600 h-full rounded-full transition-all" style={{ width: `${effInfo.efficiency}%` }} />
              </div>
              <div className={`text-[11px] ${mutedCls}`}>{effNote}</div>
            </div>
          </div>
        </div>

        <div className={`md:col-span-5 border rounded-2xl p-5 space-y-3 ${cardCls}`}>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">{isEn ? 'Simulated tariffs' : 'Tarifs simulés'}</h3>
            <span className={`font-mono text-xs ${mutedCls}`}>
              {fmt(activePrices.hc, 4)} / {fmt(activePrices.hp, 4)} €
            </span>
          </div>
          {tariffMode === 'fixed' ? (
            <label className="block space-y-1 text-xs">
              <span className={mutedCls}>{isEn ? 'Fixed price (€/kWh)' : 'Prix fixe (€/kWh)'}</span>
              <input
                type="number"
                step={0.0001}
                min={0}
                value={fixedPrice}
                onChange={(e) => setFixedPrice(Math.max(0, Number(e.target.value) || 0))}
                className={`w-full border rounded-lg px-2.5 py-1.5 font-mono ${inputCls}`}
              />
            </label>
          ) : tariffMode === 'tempo' ? (
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {(
                [
                  ['blueHc', isEn ? 'Blue HC' : 'Bleu HC'],
                  ['blueHp', isEn ? 'Blue HP' : 'Bleu HP'],
                  ['whiteHc', isEn ? 'White HC' : 'Blanc HC'],
                  ['whiteHp', isEn ? 'White HP' : 'Blanc HP'],
                  ['redHc', isEn ? 'Red HC' : 'Rouge HC'],
                  ['redHp', isEn ? 'Red HP' : 'Rouge HP'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="block space-y-1">
                  <span className={mutedCls}>{label}</span>
                  <input
                    type="number"
                    step={0.0001}
                    min={0}
                    value={tempoPrices[key]}
                    onChange={(e) =>
                      setTempoPrices((prev) => ({
                        ...prev,
                        [key]: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    className={`w-full border rounded-lg px-2 py-1.5 font-mono ${inputCls}`}
                  />
                </label>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="block space-y-1">
                <span className={mutedCls}>{isEn ? 'Off-peak (€/kWh)' : 'Prix HC (€/kWh)'}</span>
                <input
                  type="number"
                  step={0.0001}
                  min={0}
                  value={hcPrice}
                  onChange={(e) => setHcPrice(Math.max(0, Number(e.target.value) || 0))}
                  className={`w-full border rounded-lg px-2.5 py-1.5 font-mono ${inputCls}`}
                />
              </label>
              <label className="block space-y-1">
                <span className={mutedCls}>{isEn ? 'Peak (€/kWh)' : 'Prix HP (€/kWh)'}</span>
                <input
                  type="number"
                  step={0.0001}
                  min={0}
                  value={hpPrice}
                  onChange={(e) => setHpPrice(Math.max(0, Number(e.target.value) || 0))}
                  className={`w-full border rounded-lg px-2.5 py-1.5 font-mono ${inputCls}`}
                />
              </label>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
