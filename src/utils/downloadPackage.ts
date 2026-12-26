import JSZip from 'jszip';
import { ALL_FIXED_FILES, type FixedFile } from '../data/fixedFiles';

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadSingleFile(file: FixedFile): void {
  const baseName = file.path.split('/').pop() ?? file.id;
  const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
  triggerDownload(blob, baseName);
}

export async function downloadDashboardPanelJs(): Promise<void> {
  const response = await fetch('/daze/daze-dashboard-panel.js');
  if (!response.ok) throw new Error('Impossible de charger daze-dashboard-panel.js');
  const blob = await response.blob();
  triggerDownload(blob, 'daze-dashboard-panel.js');
}

export async function downloadComponentZip(): Promise<void> {
  const zip = new JSZip();
  for (const file of ALL_FIXED_FILES) {
    zip.file(file.path, file.content);
  }

  // Inclure le panneau latéral multilingue (FR, EN, IT, ES, ZH, JA)
  const panelRes = await fetch('/daze/daze-dashboard-panel.js');
  if (panelRes.ok) {
    const panelCode = await panelRes.text();
    zip.file('custom_components/daze/frontend/daze-dashboard-panel.js', panelCode);
  }

  const readmeNote = `# Dazebox Home — Intégration Home Assistant + Tableau de bord multilingue (v0.5.0)

Ce paquet unifie :
- Le composant corrigé issu de https://github.com/4ntec44/Daze-Prev (v0.3.1 → v0.5.0)
- Le panneau latéral intégré issu de https://github.com/4ntec44/DazeDashboard-Prev
- Les traductions complètes en 6 langues : Français (fr), Anglais (en), Italien (it),
  Espagnol (es), Chinois simplifié (zh / zh-Hans) et Japonais (ja).

## Installation manuelle
1. Copiez le dossier \`custom_components/daze\` dans \`/config/custom_components/\`.
2. Conservez le dossier \`brand/\` existant si vous fusionnez avec votre clone.
3. Redémarrez Home Assistant.
4. Ajoutez ou rechargez **Daze** dans Paramètres → Appareils et services.
5. Le panneau **DAZE** apparaît automatiquement dans la barre latérale (configurable sans YAML dans Options).
`;
  zip.file('INSTALLATION.md', readmeNote);
  const blob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(blob, 'daze-homeassistant-v0.5.0.zip');
}
