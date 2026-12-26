import { useState } from 'react';
import {
  BookOpen,
  Download,
  FileCode2,
  LayoutDashboard,
  ListChecks,
  Menu,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AuditView } from './components/AuditView';
import { DashboardPreviewView } from './components/DashboardPreviewView';
import { EntitiesView } from './components/EntitiesView';
import { FilesView } from './components/FilesView';
import { GuideView } from './components/GuideView';
import { ALL_FIXED_FILES } from './data/fixedFiles';
import { downloadComponentZip } from './utils/downloadPackage';

type SectionId = 'dashboard' | 'audit' | 'files' | 'entities' | 'guide';

const NAV_ITEMS: { id: SectionId; label: string; icon: typeof ListChecks }[] = [
  { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { id: 'audit', label: 'Audit & diffs', icon: ListChecks },
  { id: 'files', label: 'Fichiers corrigés', icon: FileCode2 },
  { id: 'entities', label: 'Entités HA', icon: SlidersHorizontal },
  { id: 'guide', label: 'Guide & YAML', icon: BookOpen },
];

const SECTION_TITLES: Record<SectionId, string> = {
  dashboard: 'Tableau de bord multilingue',
  audit: 'Audit & correctifs',
  files: 'Composant personnalisé',
  entities: 'Entités simulées',
  guide: 'Guide d’intégration',
};

export default function App() {
  const [section, setSection] = useState<SectionId>('dashboard');
  const [selectedFileId, setSelectedFileId] = useState<string>(ALL_FIXED_FILES[0].id);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleOpenFile = (fileId: string) => {
    setSelectedFileId(fileId);
    setSection('files');
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (next: SectionId) => {
    setSection(next);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadZip = async () => {
    setDownloading(true);
    try {
      await downloadComponentZip();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {mobileNavOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-30 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="h-16 px-6 flex items-center justify-between border-b border-slate-200">
            <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
              Dazebox HA
            </span>
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-md cursor-pointer"
              aria-label="Fermer le menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1" aria-label="Navigation principale">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-teal-50 text-teal-800'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-teal-700' : 'text-slate-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-slate-200 space-y-1.5 text-xs text-slate-500">
          <div className="font-medium text-slate-700">Sources intégrées</div>
          <div className="font-mono text-slate-600 break-all">4ntec44/Daze-Prev</div>
          <div className="font-mono text-slate-600 break-all">4ntec44/DazeDashboard-Prev</div>
          <div>v0.5.1 · HACS / hassfest · 6 langues</div>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md cursor-pointer"
              aria-label="Ouvrir le menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-500 truncate">
              <span className="hidden sm:inline">custom_components/daze</span>
              <span className="hidden sm:inline mx-2 text-slate-300">/</span>
              <span className="font-medium text-slate-900">{SECTION_TITLES[section]}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={downloading}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {downloading ? 'Génération…' : 'Télécharger le ZIP'}
          </button>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-8 max-w-6xl w-full mx-auto">
          {section === 'dashboard' && <DashboardPreviewView onOpenFile={handleOpenFile} />}
          {section === 'audit' && <AuditView onOpenFile={handleOpenFile} />}
          {section === 'files' && (
            <FilesView
              selectedFileId={selectedFileId}
              onSelectFile={setSelectedFileId}
            />
          )}
          {section === 'entities' && <EntitiesView />}
          {section === 'guide' && <GuideView />}
        </main>
      </div>
    </div>
  );
}
