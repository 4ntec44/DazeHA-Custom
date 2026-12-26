import type { FixedFile } from './fixedCoreFiles';
import { HA_MULTILANG_TRANSLATIONS } from './haTranslations';

const EN_TRANSLATION =
  HA_MULTILANG_TRANSLATIONS.find((f) => f.id === 'translations/en.json')?.content ?? '{}';

export const REPO_META_FILES: FixedFile[] = [
  {
    id: 'strings.json',
    path: 'custom_components/daze_home/strings.json',
    language: 'json',
    status: 'added',
    summary: 'Fichier strings.json racine exigé par hassfest (aligné sur translations/en.json, incluant les nouveaux binary_sensor et options du tableau de bord).',
    content: EN_TRANSLATION,
  },
  {
    id: 'README.md',
    path: 'README.md',
    language: 'toml',
    status: 'added',
    summary: 'Documentation racine requise par HACS lorsque render_readme est activé.',
    content: `# DAZE Dazebox Home — Intégration Home Assistant

[![hacs_badge](https://img.shields.io/badge/HACS-Custom-orange.svg)](https://github.com/hacs/integration)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Intégration personnalisée Home Assistant pour piloter les bornes de recharge **DAZE (Dazebox Home)** avec le tableau de bord latéral intégré.

## Fonctionnalités

- **Pilotage complet** : interrupteur de charge intelligent (\`startcharge\` / \`playcharge\` / \`stopcharge\`), boutons unitaires, état optimiste avec expiration \`async_call_later\`.
- **Télémétrie complète** : puissance, énergie de session (\`lastEnergy\` et \`deliveredEnergyAsWattHour\`), courants et tensions L1/L2/L3, températures carte/boîtier, durée, ID et utilisateur de session, tarif réseau dynamique.
- **Nouveaux capteurs binaires** : charge en cours, pause, pause programmée, pause tarif intelligent, anomalie système, connectivité borne, mode éco/solaire, délestage dynamique (DPM), site photovoltaïque.
- **Tableau de bord latéral intégré** : aucune seconde intégration à installer, activable/configurable sans YAML dans **Options**.
- **6 langues** : Français (\`fr\`), Anglais (\`en\`), Italien (\`it\`), Espagnol (\`es\`), Chinois simplifié (\`zh-Hans\` / \`zh\`) et Japonais (\`ja\`).
- **Sécurité & fiabilité** : aucun mot de passe stocké en clair (migration v1 → v2), verrou \`asyncio.Lock\` sur le refresh Cognito, tolérance aux pannes partielles et \`entry.runtime_data\`.

## Arborescence

\`\`\`text
.
├── .github/workflows/validate.yml
├── custom_components/
│   └── daze_home/
│       ├── __init__.py
│       ├── api.py
│       ├── auth.py
│       ├── binary_sensor.py
│       ├── brand/
│       │   ├── icon.png
│       │   ├── icon@2x.png
│       │   ├── logo.png
│       │   └── logo@2x.png
│       ├── button.py
│       ├── config_flow.py
│       ├── const.py
│       ├── coordinator.py
│       ├── entity.py
│       ├── entity_map.py
│       ├── exceptions.py
│       ├── frontend/
│       │   └── daze-home-panel.js
│       ├── icons.json
│       ├── manifest.json
│       ├── models.py
│       ├── panel.py
│       ├── sensor.py
│       ├── strings.json
│       ├── switch.py
│       └── translations/
│           ├── en.json
│           ├── es.json
│           ├── fr.json
│           ├── it.json
│           ├── ja.json
│           └── zh-Hans.json
├── hacs.json
├── LICENSE
├── pyproject.toml
└── README.md
\`\`\`

## Installation

### Via HACS (dépôt personnalisé)
1. Si une autre intégration utilisant le dossier \`custom_components/daze\` est déjà installée, supprimez-la dans HACS, effacez \`/config/custom_components/daze_home\` puis redémarrez Home Assistant.
2. HACS → menu \`⋮\` → **Dépôts personnalisés**.
3. Ajouter \`https://github.com/4ntec44/Daze-Prev\` avec la catégorie **Intégration**.
4. Installer **Daze** puis redémarrer Home Assistant.

### Manuelle
1. Copier \`custom_components/daze\` dans \`/config/custom_components/daze_home\`.
2. Redémarrer Home Assistant.

## Configuration
**Paramètres → Appareils et services → Ajouter une intégration → Daze**, puis saisir vos identifiants \`webportal.dazeservice.com\`.

## Licence
MIT — voir [LICENSE](LICENSE).
`,
  },
  {
    id: 'LICENSE',
    path: 'LICENSE',
    language: 'toml',
    status: 'added',
    summary: 'Licence MIT standard à la racine du dépôt.',
    content: `MIT License

Copyright (c) 2026 Contributors to Daze Home Assistant integration

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`,
  },
  {
    id: '.github/workflows/validate.yml',
    path: '.github/workflows/validate.yml',
    language: 'yaml',
    status: 'added',
    summary: 'Workflow GitHub Actions officiel exécutant hassfest et hacs/action à chaque push / PR.',
    content: `name: Validate Home Assistant & HACS

on:
  push:
    branches: [main, master]
  pull_request:
  schedule:
    - cron: "0 0 * * *"

jobs:
  hassfest:
    name: Home Assistant hassfest
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: home-assistant/actions/hassfest@master

  hacs:
    name: HACS validation
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: hacs/action@main
        with:
          category: integration
`,
  },
];
