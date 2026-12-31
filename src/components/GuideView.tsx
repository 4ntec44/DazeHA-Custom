import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { AUTOMATION_EXAMPLES } from '../data/fixedFiles';

const INSTALL_COMMANDS = [
  {
    id: 'clone-and-copy',
    title: '01. Déployer l’arborescence conforme HACS / Home Assistant',
    description:
      'La racine du dépôt (et le ZIP v1.3.15) embarque les 8 icônes/logos brand/ clairs et sombres, la tarification personnalisée (Fixe, HP/HC, Tempo EDF avec entités horaires HA), le tableau de bord multi-bornes, l’historique Recorder, le simulateur et la carte Lovelace recto-verso custom:daze-home-card.',
    code: `# Option A : copie manuelle directe dans Home Assistant
rm -rf /config/custom_components/daze_home
unzip daze-home-v1.3.15.zip -d /tmp/daze-ha
cp -r /tmp/daze-ha/custom_components/daze_home /config/custom_components/daze_home

# Option B : dépôt GitHub ajouté comme "Dépôt personnalisé" dans HACS (catégorie Intégration)`,
  },
  {
    id: 'verify-tests',
    title: '02. Adapter et exécuter les tests pytest + ruff',
    description:
      'Avec requires-python = ">=3.12", la suite de tests tourne sur les versions de Python utilisées par Home Assistant. Mettez à jour les assertions qui vérifiaient CONF_PASSWORD dans entry.data et hass.data[DOMAIN].',
    code: `uv sync
uv run python -m pytest tests/ -q
uv run ruff check custom_components/daze_home tests/`,
  },
  {
    id: 'restart-ha',
    title: '03. Activer dans Home Assistant et vérifier la migration',
    description:
      'Redémarrez Home Assistant. Si l’intégration existait en v0.3.1 (VERSION = 1), async_migrate_entry supprime automatiquement CONF_PASSWORD et passe l’entrée en VERSION = 2.',
    code: `# Paramètres → Appareils et services → Ajouter une intégration → Daze Home
# Saisissez vos identifiants webportal.dazeservice.com
# Ajustez ensuite scan_interval (30 à 300 s) via Configurer`,
  },
];

export function GuideView() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard API non disponible
    }
  };

  return (
    <div className="space-y-10">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Guide d’intégration et automatisations
        </h1>
        <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
          Étapes concrètes pour intégrer proprement le composant personnalisé dans votre instance Home Assistant, vérifier la migration v1 → v2 et piloter votre Dazebox Home.
        </p>
      </section>

      <section className="space-y-5">
        <h2 className="text-lg font-semibold text-slate-900">Déploiement étape par étape</h2>
        <div className="space-y-4">
          {INSTALL_COMMANDS.map((step) => (
            <div
              key={step.id}
              className="border border-slate-200 rounded-xl bg-white overflow-hidden"
            >
              <div className="px-5 py-4 flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1 max-w-2xl">
                  <h3 className="text-base font-semibold text-slate-900">{step.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{step.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(step.id, step.code)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === step.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-teal-700" />
                      Copié
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copier
                    </>
                  )}
                </button>
              </div>
              <pre className="px-5 py-4 bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                <code>{step.code}</code>
              </pre>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4 border-t border-slate-200 pt-8">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-slate-900">
            Points d’attention spécifiques à la Dazebox Home
          </h2>
          <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
            Détails confirmés dans le code source et les fixtures du dépôt lors de l’audit :
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div className="border border-slate-200 rounded-xl bg-white p-5 space-y-1.5">
            <h3 className="font-semibold text-slate-900">startcharge vs playcharge</h3>
            <p className="text-slate-600 leading-relaxed">
              Après un <span className="font-mono text-slate-800">stopcharge</span>, la session reste ouverte et la borne ignore silencieusement <span className="font-mono text-slate-800">startcharge</span>. Utilisez toujours <span className="font-mono text-slate-800">switch.turn_on</span> qui sélectionne automatiquement <span className="font-mono text-slate-800">playcharge</span> ou <span className="font-mono text-slate-800">startcharge</span>.
            </p>
          </div>
          <div className="border border-slate-200 rounded-xl bg-white p-5 space-y-1.5">
            <h3 className="font-semibold text-slate-900">Fenêtre d’autorisation ~60 s</h3>
            <p className="text-slate-600 leading-relaxed">
              Si aucun câble n’est branché, activer l’interrupteur arme une autorisation d’environ 60 secondes. Le câble doit être branché dans ce délai pour que la charge démarre.
            </p>
          </div>
          <div className="border border-slate-200 rounded-xl bg-white p-5 space-y-1.5">
            <h3 className="font-semibold text-slate-900">Latence cloud 10–16 s</h3>
            <p className="text-slate-600 leading-relaxed">
              Le backend Daze répond HTTP 200 immédiatement puis propage le changement d’état en 10 à 16 secondes. L’état optimiste de 45 s (désormais expiré proprement via <span className="font-mono text-slate-800">async_call_later</span>) évite l’effet ressort dans l’UI.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-5 border-t border-slate-200 pt-8">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-slate-900">
            Exemples d’automatisations YAML
          </h2>
          <p className="text-sm text-slate-600">
            Adaptez les <span className="font-mono text-slate-800">entity_id</span> selon le numéro de série de votre Dazebox Home.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {AUTOMATION_EXAMPLES.map((example) => (
            <div
              key={example.id}
              className="border border-slate-200 rounded-xl bg-white overflow-hidden flex flex-col"
            >
              <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-900">{example.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {example.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(example.id, example.yaml)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === example.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-teal-700" />
                      Copié
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copier
                    </>
                  )}
                </button>
              </div>
              <pre className="p-5 bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed flex-1">
                <code>{example.yaml}</code>
              </pre>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
