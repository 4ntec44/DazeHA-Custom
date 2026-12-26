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

export async function downloadComponentZip(): Promise<void> {
  const zip = new JSZip();
  for (const file of ALL_FIXED_FILES) {
    zip.file(file.path, file.content);
  }
  const readmeNote = `# Dazebox Home — Intégration Home Assistant corrigée (v0.4.0)

Ce paquet contient l'ensemble des fichiers corrigés issus de l'audit du dépôt
https://github.com/4ntec44/Daze-Prev (commit 0a0b179, v0.3.1).

## Installation manuelle
1. Copiez le dossier \`custom_components/daze\` dans votre dossier Home Assistant \`/config/custom_components/\`.
2. Conservez les fichiers existants \`brand/\`, \`strings.json\` et \`translations/es.json\`, \`it.json\`, \`en.json\` si vous fusionnez avec votre clone.
3. Redémarrez Home Assistant.
4. Ajoutez ou rechargez l'intégration **Daze** dans Paramètres → Appareils et services.
`;
  zip.file('INSTALLATION.md', readmeNote);
  const blob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(blob, 'daze-homeassistant-v0.4.0.zip');
}
