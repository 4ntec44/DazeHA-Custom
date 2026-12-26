# DAZE Dazebox Home — Intégration Home Assistant

[![hacs_badge](https://img.shields.io/badge/HACS-Custom-orange.svg)](https://github.com/hacs/integration)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Intégration personnalisée Home Assistant pour piloter les bornes de recharge **DAZE (Dazebox Home)** avec le tableau de bord latéral intégré.

## Fonctionnalités

- **Pilotage complet** : interrupteur de charge intelligent (`startcharge` / `playcharge` / `stopcharge`), boutons unitaires, état optimiste avec expiration `async_call_later`.
- **Télémétrie complète** : puissance, énergie de session (`lastEnergy` et `deliveredEnergyAsWattHour`), courants et tensions L1/L2/L3, températures carte/boîtier, durée, ID et utilisateur de session, tarif réseau dynamique.
- **Nouveaux capteurs binaires** : charge en cours, pause, pause programmée, pause tarif intelligent, anomalie système, connectivité borne, mode éco/solaire, délestage dynamique (DPM), site photovoltaïque.
- **Tableau de bord latéral intégré** : aucune seconde intégration à installer, activable/configurable sans YAML dans **Options**.
- **6 langues** : Français (`fr`), Anglais (`en`), Italien (`it`), Espagnol (`es`), Chinois simplifié (`zh-Hans` / `zh`) et Japonais (`ja`).
- **Sécurité & fiabilité** : aucun mot de passe stocké en clair (migration v1 → v2), verrou `asyncio.Lock` sur le refresh Cognito, tolérance aux pannes partielles et `entry.runtime_data`.

## Arborescence

```text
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
```

## Installation

### Via HACS (dépôt personnalisé)
1. Si une autre intégration utilisant le dossier `custom_components/daze` est déjà installée, supprimez-la dans HACS, effacez `/config/custom_components/daze_home` puis redémarrez Home Assistant.
2. HACS → menu `⋮` → **Dépôts personnalisés**.
3. Ajouter `https://github.com/4ntec44/Daze-Prev` avec la catégorie **Intégration**.
4. Installer **Daze** puis redémarrer Home Assistant.

### Manuelle
1. Copier `custom_components/daze` dans `/config/custom_components/daze_home`.
2. Redémarrer Home Assistant.

## Configuration
**Paramètres → Appareils et services → Ajouter une intégration → Daze**, puis saisir vos identifiants `webportal.dazeservice.com`.

## Licence
MIT — voir [LICENSE](LICENSE).
