import { useState } from 'react';
import { Check, Copy, Download, FileCode2, FileJson, FileText } from 'lucide-react';
import { ALL_FIXED_FILES, type FixedFile } from '../data/fixedFiles';
import { downloadSingleFile } from '../utils/downloadPackage';

interface FilesViewProps {
  selectedFileId: string;
  onSelectFile: (fileId: string) => void;
}

function fileIcon(language: FixedFile['language']) {
  if (language === 'json') return <FileJson className="w-4 h-4 text-slate-400 shrink-0" />;
  if (language === 'toml') return <FileText className="w-4 h-4 text-slate-400 shrink-0" />;
  return <FileCode2 className="w-4 h-4 text-slate-400 shrink-0" />;
}

export function FilesView({ selectedFileId, onSelectFile }: FilesViewProps) {
  const [copied, setCopied] = useState(false);

  const activeFile =
    ALL_FIXED_FILES.find((f) => f.id === selectedFileId) ?? ALL_FIXED_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API non disponible
    }
  };

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Fichiers du composant corrigé
        </h1>
        <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
          Chaque fichier ci-dessous intègre l’ensemble des correctifs d’audit. Vous pouvez les copier individuellement ou télécharger l’archive ZIP prête à extraire dans{' '}
          <span className="font-mono text-slate-800">/config/custom_components/daze_home_home/</span>.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 border border-slate-200 rounded-xl bg-white overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
            Arborescence ({ALL_FIXED_FILES.length} fichiers)
          </div>
          <nav className="divide-y divide-slate-100" aria-label="Fichiers du composant">
            {ALL_FIXED_FILES.map((file) => {
              const isSelected = file.id === activeFile.id;
              return (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => {
                    onSelectFile(file.id);
                    setCopied(false);
                  }}
                  className={`w-full text-left px-4 py-3 flex items-start gap-2.5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-teal-50/70 text-teal-900'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {fileIcon(file.language)}
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-mono font-medium truncate">
                      {file.id}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {file.status === 'added' ? 'Nouveau fichier' : 'Modifié'} ·{' '}
                      <span className="tabular-nums">
                        {file.content.split('\n').length} lignes
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>
        </aside>

        <section className="lg:col-span-8 border border-slate-200 rounded-xl bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="font-mono text-sm font-semibold text-slate-900 truncate">
                {activeFile.path}
              </div>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed max-w-2xl">
                {activeFile.summary}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-teal-700" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copié' : 'Copier'}
              </button>
              <button
                type="button"
                onClick={() => downloadSingleFile(activeFile)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Télécharger
              </button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[68vh] bg-slate-950 text-slate-100">
            <pre className="p-5 text-xs font-mono leading-relaxed">
              <code>
                {activeFile.content.split('\n').map((line, i) => (
                  <div key={i} className="flex">
                    <span className="select-none w-10 pr-4 text-right text-slate-500 tabular-nums shrink-0">
                      {i + 1}
                    </span>
                    <span className="whitespace-pre">{line || ' '}</span>
                  </div>
                ))}
              </code>
            </pre>
          </div>
        </section>
      </div>
    </div>
  );
}
