import { useMemo, useState } from 'react';
import { ArrowRight, Check, Copy } from 'lucide-react';
import { AUDIT_FINDINGS, REPO_META, type AuditFinding, type Severity } from '../data/auditFindings';

interface AuditViewProps {
  onOpenFile: (fileId: string) => void;
}

const SEVERITY_LABEL: Record<Severity, string> = {
  critical: 'Critique',
  important: 'Importante',
  enhancement: 'Amélioration',
};

const SEVERITY_TEXT_CLASS: Record<Severity, string> = {
  critical: 'text-red-700',
  important: 'text-amber-700',
  enhancement: 'text-teal-700',
};

type FilterValue = 'all' | Severity;

export function AuditView({ onOpenFile }: AuditViewProps) {
  const [filter, setFilter] = useState<FilterValue>('all');
  const [expandedId, setExpandedId] = useState<string>(AUDIT_FINDINGS[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const counts = useMemo(
    () => ({
      all: AUDIT_FINDINGS.length,
      critical: AUDIT_FINDINGS.filter((f) => f.severity === 'critical').length,
      important: AUDIT_FINDINGS.filter((f) => f.severity === 'important').length,
      enhancement: AUDIT_FINDINGS.filter((f) => f.severity === 'enhancement').length,
    }),
    []
  );

  const filteredFindings = useMemo(() => {
    if (filter === 'all') return AUDIT_FINDINGS;
    return AUDIT_FINDINGS.filter((f) => f.severity === filter);
  }, [filter]);

  const handleCopyAfter = async (finding: AuditFinding) => {
    try {
      await navigator.clipboard.writeText(finding.afterCode);
      setCopiedId(finding.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === finding.id ? null : prev)), 1800);
    } catch {
      // Clipboard API peut être restreinte dans certains navigateurs
    }
  };

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <div className="text-xs font-medium text-slate-500">
          Dépôt analysé : 4ntec44/DazeHA-Custom · commit {REPO_META.commit} · v{REPO_META.versionOriginal} → v{REPO_META.versionProposed}
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 text-balance max-w-3xl">
          Audit technique et corrections pour Home Assistant
        </h1>
        <p className="text-base text-slate-600 max-w-3xl leading-relaxed">
          La base clonée est saine et bien testée ({REPO_META.testLines} lignes de tests répartis sur {REPO_META.testFiles} fichiers, aucune dépendance Python externe). Dix corrections et améliorations ciblent la sécurité des identifiants, la concurrence Cognito, la compatibilité Home Assistant 2024.12+, la résilience du polling et la traduction française.
        </p>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-5 border-y border-slate-200">
        <div>
          <div className="text-xs text-slate-500">Points critiques</div>
          <div className="mt-1 text-2xl font-bold text-red-700 tabular-nums">{counts.critical}</div>
          <div className="mt-0.5 text-xs text-slate-500">Sécurité, auth, compatibilité</div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Points importants</div>
          <div className="mt-1 text-2xl font-bold text-amber-700 tabular-nums">{counts.important}</div>
          <div className="mt-0.5 text-xs text-slate-500">API, résilience, commandes</div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Améliorations</div>
          <div className="mt-1 text-2xl font-bold text-teal-700 tabular-nums">{counts.enhancement}</div>
          <div className="mt-0.5 text-xs text-slate-500">Binary sensors, FR, HA moderne</div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Suite de tests existante</div>
          <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">{REPO_META.testLines}</div>
          <div className="mt-0.5 text-xs text-slate-500">lignes · {REPO_META.testFiles} fichiers pytest</div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
          role="tablist"
          aria-label="Filtrer par sévérité"
        >
          {(
            [
              { id: 'all', label: `Tous (${counts.all})` },
              { id: 'critical', label: `Critiques (${counts.critical})` },
              { id: 'important', label: `Importants (${counts.important})` },
              { id: 'enhancement', label: `Améliorations (${counts.enhancement})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-500">
          Cliquez sur un point pour comparer l’avant / après
        </div>
      </div>

      <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
        {filteredFindings.map((finding, index) => {
          const isOpen = expandedId === finding.id;
          return (
            <article key={finding.id} className="transition-colors">
              <button
                type="button"
                onClick={() => setExpandedId(isOpen ? '' : finding.id)}
                className="w-full text-left px-5 py-4 hover:bg-slate-50 transition-colors cursor-pointer flex flex-col gap-1.5"
                aria-expanded={isOpen}
              >
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                  <span className="font-mono tabular-nums text-slate-400">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className={`font-semibold ${SEVERITY_TEXT_CLASS[finding.severity]}`}>
                    {SEVERITY_LABEL[finding.severity]}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{finding.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-slate-600">{finding.file}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{finding.lineRange}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-base font-semibold text-slate-900">{finding.title}</h2>
                  <span className="text-xs font-medium text-teal-700 whitespace-nowrap shrink-0">
                    {isOpen ? 'Masquer' : 'Voir le diff'}
                  </span>
                </div>
              </button>

              {isOpen && (
                <div className="px-5 pb-5 pt-1 space-y-4 bg-slate-50/60 border-t border-slate-100">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 text-sm">
                    <div>
                      <div className="text-xs font-semibold text-slate-700 mb-1">Constat</div>
                      <p className="text-slate-600 leading-relaxed">{finding.summary}</p>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-700 mb-1">Impact</div>
                      <p className="text-slate-600 leading-relaxed">{finding.impact}</p>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-700 mb-1">Correction proposée</div>
                      <p className="text-slate-600 leading-relaxed">{finding.fixSummary}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                    <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                      <div className="px-3.5 py-2 border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                        Avant (4ntec44/DazeHA-Custom)
                      </div>
                      <pre className="p-3.5 text-xs font-mono text-slate-700 overflow-x-auto leading-relaxed">
                        <code>{finding.beforeCode}</code>
                      </pre>
                    </div>

                    <div className="rounded-lg border border-teal-200 bg-white overflow-hidden">
                      <div className="px-3.5 py-2 border-b border-teal-100 bg-teal-50/60 flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-teal-900">
                          Après (version corrigée)
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyAfter(finding)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:text-teal-900 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {copiedId === finding.id ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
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
                      <pre className="p-3.5 text-xs font-mono text-slate-800 overflow-x-auto leading-relaxed">
                        <code>{finding.afterCode}</code>
                      </pre>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => onOpenFile(finding.targetFileId)}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Ouvrir {finding.targetFileId} complet
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
