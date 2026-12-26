import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  getSimulatedEntities,
  SCENARIO_LABELS,
  type ChargerScenario,
  type SimEntity,
} from '../data/haSimulation';

type DomainFilter = 'all' | 'sensor' | 'binary_sensor' | 'control';

const DOMAIN_LABELS: Record<SimEntity['domain'], string> = {
  sensor: 'Capteur',
  binary_sensor: 'Binaire',
  switch: 'Interrupteur',
  button: 'Bouton',
};

const SCOPE_LABELS: Record<SimEntity['scope'], string> = {
  network: 'Réseau (testnet)',
  evse: 'Borne (Dazebox DS02)',
  socket: 'Prise (TEST0000001)',
};

export function EntitiesView() {
  const [scenario, setScenario] = useState<ChargerScenario>('charging');
  const [domainFilter, setDomainFilter] = useState<DomainFilter>('all');
  const [query, setQuery] = useState('');

  const entities = useMemo(() => getSimulatedEntities(scenario), [scenario]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entities.filter((entity) => {
      if (domainFilter === 'sensor' && entity.domain !== 'sensor') return false;
      if (domainFilter === 'binary_sensor' && entity.domain !== 'binary_sensor') return false;
      if (
        domainFilter === 'control' &&
        entity.domain !== 'switch' &&
        entity.domain !== 'button'
      ) {
        return false;
      }
      if (!q) return true;
      return (
        entity.name.toLowerCase().includes(q) ||
        entity.entityId.toLowerCase().includes(q) ||
        entity.value.toLowerCase().includes(q)
      );
    });
  }, [entities, domainFilter, query]);

  const newCount = useMemo(() => entities.filter((e) => e.isNew).length, [entities]);

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Entités Home Assistant exposées
        </h1>
        <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
          Projection fidèle aux fixtures JSON réelles du dépôt (<span className="font-mono text-slate-800">networks.json</span>, <span className="font-mono text-slate-800">evses.json</span>, <span className="font-mono text-slate-800">remote_info_charging.json</span>). Changez le scénario pour vérifier le comportement de l’interrupteur, des boutons et des {newCount} nouvelles entités ajoutées.
        </p>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 py-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-medium text-slate-500">État simulé</span>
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

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'all', label: 'Toutes' },
                { id: 'sensor', label: 'Capteurs' },
                { id: 'binary_sensor', label: 'Binaires' },
                { id: 'control', label: 'Commandes' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDomainFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  domainFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <label className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher une entité…"
              className="pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700 w-56"
            />
          </label>
        </div>
      </div>

      <div className="border border-slate-200 rounded-xl bg-white overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <th className="py-3 px-4">Entité</th>
              <th className="py-3 px-4">Appareil</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4 text-right">Valeur simulée</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-10 px-4 text-center text-sm text-slate-500">
                  Aucune entité ne correspond à « {query} ».
                </td>
              </tr>
            ) : (
              filtered.map((entity) => (
                <tr key={entity.entityId} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap items-center gap-x-2">
                      <span className="font-medium text-slate-900">{entity.name}</span>
                      {entity.isNew && (
                        <span className="text-xs font-medium text-teal-700">· Ajout v0.4</span>
                      )}
                    </div>
                    <div className="mt-0.5 text-xs font-mono text-slate-500">
                      {entity.entityId}
                    </div>
                    {entity.note && (
                      <div className="mt-0.5 text-xs text-slate-500">{entity.note}</div>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                    {SCOPE_LABELS[entity.scope]}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                    {DOMAIN_LABELS[entity.domain]}
                    {entity.category === 'diagnostic' && (
                      <span className="text-slate-400"> · diagnostic</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs text-slate-900 tabular-nums whitespace-nowrap">
                    {entity.value}
                    {entity.unit ? ` ${entity.unit}` : ''}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
