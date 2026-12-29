import JSZip from 'jszip';
import { ALL_FIXED_FILES, type FixedFile } from '../data/fixedFiles';

const BRAND_FILES = [
  'icon.png',
  'icon@2x.png',
  'dark_icon.png',
  'dark_icon@2x.png',
  'logo.png',
  'logo@2x.png',
  'dark_logo.png',
  'dark_logo@2x.png',
];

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
  const response = await fetch('/daze_home/daze-home-panel.js');
  if (!response.ok) throw new Error('Impossible de charger daze-home-panel.js');
  const blob = await response.blob();
  triggerDownload(blob, 'daze-home-panel.js');
}

export async function downloadLovelaceCardJs(): Promise<void> {
  const response = await fetch('/daze_home/daze-home-card.js');
  if (!response.ok) throw new Error('Impossible de charger daze-home-card.js');
  const blob = await response.blob();
  triggerDownload(blob, 'daze-home-card.js');
}

export async function downloadComponentZip(): Promise<void> {
  const zip = new JSZip();

  for (const file of ALL_FIXED_FILES) {
    zip.file(file.path, file.content);
  }

  // Panneau latéral & carte Lovelace multilingues (FR, EN, IT, ES, ZH, JA)
  const panelRes = await fetch('/daze_home/daze-home-panel.js');
  if (panelRes.ok) {
    const panelCode = await panelRes.text();
    zip.file('custom_components/daze_home/frontend/daze-home-panel.js', panelCode);
  }

  const cardRes = await fetch('/daze_home/daze-home-card.js');
  if (cardRes.ok) {
    const cardCode = await cardRes.text();
    zip.file('custom_components/daze_home/frontend/daze-home-card.js', cardCode);
  }

  // Icônes officielles brand/
  for (const asset of BRAND_FILES) {
    const res = await fetch(`/daze_home/brand/${asset}`);
    if (res.ok) {
      const buf = await res.arrayBuffer();
      zip.file(`custom_components/daze_home/brand/${asset}`, buf);
    }
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(blob, 'daze-home-v1.3.10.zip');
}
