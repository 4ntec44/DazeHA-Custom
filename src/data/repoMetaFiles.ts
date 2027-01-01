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
    summary: 'Présentation bilingue (FR / EN) avec liens de bascule de toutes les fonctionnalités de Daze Home v1.3.17.',
    content: `# Daze Home — Home Assistant Integration

[![hacs_badge](https://img.shields.io/badge/HACS-Custom-orange.svg)](https://github.com/hacs/integration)
[![Version](https://img.shields.io/badge/Version-1.3.17-0F766E.svg)](DOCUMENTATION.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=4ntec44&repository=DazeHA-Custom&category=integration)

**Langue / Language :** [**Français**](#fr) · [**English**](#en)

---

<a id="fr"></a>

## Version française

> [🇬🇧 Switch to English version](#en)

Intégration personnalisée Home Assistant (**domaine : \`daze_home\`**) permettant de superviser et piloter les bornes de recharge de véhicule électrique **DAZE Dazebox Home** avec tarification personnalisée, tableau de bord latéral intégré et carte Lovelace native, entièrement configurables sans YAML.

> Projet non officiel. Cette intégration n'est ni affiliée à, ni approuvée ou prise en charge par Daze. Elle a été conçue par rétro-ingénierie du trafic réseau du portail web public, Daze ne proposant pas d'API publique. Son fonctionnement pourrait être interrompu sans préavis si Daze venait à modifier son backend.

### Captures d’écran

> Toutes les données affichées ci-dessous (sites, bornes, puissances, sessions, conducteurs, entités et tarifs) sont **purement fictives** et fournies uniquement à titre d’illustration.

#### Panneau latéral — Vue Bornes (temps réel & multi-bornes)
![Tableau de bord Daze Home — Vue Bornes](docs/screenshots/dashboard-overview.jpg)

#### Panneau latéral — Historique des sessions et coûts
![Tableau de bord Daze Home — Historique des sessions](docs/screenshots/dashboard-history.jpg)

#### Panneau latéral — Simulateur multi-bornes (HC/HP, Fixe & EDF Tempo)
![Tableau de bord Daze Home — Simulateur multi-bornes](docs/screenshots/dashboard-simulator.jpg)

#### Carte Lovelace native recto-verso (\`custom:daze-home-card\`)
![Carte Lovelace Daze Home — Recto et Verso](docs/screenshots/lovelace-card.jpg)

#### Paramétrage — Options générales de l’intégration
![Options générales Daze Home](docs/screenshots/settings-general.jpg)

#### Paramétrage — Tarification EDF Tempo et plages Heures Creuses
![Paramétrage tarifaire Tempo EDF Daze Home](docs/screenshots/settings-tariff-tempo.jpg)

### Fonctionnalités

#### Pilotage intelligent de la charge
- **Interrupteur de charge (\`switch\`) — « Charge (pause / reprise) »** qui choisit automatiquement entre démarrage (\`startcharge\`) et reprise (\`playcharge\`) selon l’état réel de la session, et met la session en pause (\`stopcharge\`) sans la fermer.
- **Boutons de commande unitaires (\`button\`)** : démarrer, reprendre et **mettre la charge en pause** (\`stop_charge\`).
- **État optimiste fiable** avec expiration planifiée (\`async_call_later\`) pour masquer la latence cloud (10–16 s) sans jamais figer l’interface.
- **Erreurs explicites** dans Home Assistant et les automatisations (\`HomeAssistantError\`).

#### Tarification personnalisée (API, Fixe, HP/HC, EDF Tempo)
Remplacez à tout moment le tarif issu de l’API cloud Daze sur le capteur réseau (\`tariff\` / \`reseau_tarif_energie\`) directement depuis **Configurer** :
- **Tarif API Daze** : tarif automatique remonté par le cloud Daze (comportement par défaut).
- **Tarif fixe manuel** : saisie directe du prix au kWh et de la devise (\`EUR\`, \`CHF\`, \`GBP\`, \`USD\`, \`JPY\`, \`CNY\`).
- **Heures Pleines / Heures Creuses (HP / HC)** : prix HP et HC distincts avec plage horaire principale (supporte le passage à minuit, ex. \`22:00\` → \`06:00\`) et seconde plage HC optionnelle (ex. \`12:30\` → \`14:30\`). Chaque horaire de début et de fin peut être saisi manuellement **ou lié à une entité Home Assistant** (\`input_datetime\`, \`time\`, \`sensor\`) pour centraliser vos plages horaires entre intégration, automatisations et scripts.
- **Tarif EDF Tempo** : saisie des 6 tarifs (**Bleu HC/HP**, **Blanc HC/HP**, **Rouge HC/HP**), plages HC 1 et 2 configurables manuellement ou via des entités Home Assistant, liaison optionnelle à une entité de couleur du jour (ex. intégration RTE Tempo) avec respect de la journée Tempo **06:00 → 06:00** (couleur de la veille conservée entre \`00:00\` et \`05:59\`) et couleur par défaut de repli.
- **Basculement automatique à l’heure exacte & persistance** : l’entité tarif se met à jour en temps réel à chaque transition HP/HC, changement d’entité horaire ou changement de couleur Tempo ; la couleur Tempo de la journée (\`06:00 → 06:00\`) est **persistée sur disque (\`.storage/daze_home.tempo_colors\`)** et restaurée après redémarrage, et les coûts de l’historique sont calculés **par tranche horaire** tout au long de la session sans recalculer les sessions passées après modification des réglages.

#### Télémétrie complète et capteurs binaires
- **Par prise** : puissance instantanée (W), énergie de session (\`lastEnergy\` et \`deliveredEnergyAsWattHour\` en kWh, cette dernière étant désactivée par défaut pour éviter les doublons \`unknown\`), courants et tensions par phase (L1, et L2/L3 en triphasé), courant max., températures carte et boîtier, ventilateur, statut, état EVSE, code d’erreur système, commande autorisée, ID, début, durée et utilisateur de session.
- **Par borne** : SSID Wi-Fi, versions logicielle et firmware, courant réseau par phase (L1/L2/L3).
- **Par site (réseau)** : tarif énergétique avec unité dynamique (ex. \`EUR/kWh\`), piloté par l’API ou par la tarification personnalisée configurée (sans répétition « Tarif Tarif énergie » si l’appareil est nommé « Tarif »).
- **9 capteurs binaires natifs (\`binary_sensor\`)** : charge en cours, charge en pause, pause programmée, pause tarif intelligent, problème détecté, connectivité borne, mode éco / solaire, délestage dynamique (DPM) et installation photovoltaïque.

#### Tableau de bord latéral moderne, multi-bornes et historique
- **Panneau dédié dans la barre latérale** (\`Daze Home\`), embarqué directement dans l’intégration sans second composant à installer.
- **Vue multi-bornes** : supervisez et pilotez plusieurs Dazebox Home sur le même écran (puissance agrégée, bornes actives, commandes **Démarrer / Reprendre / Mettre en pause** par borne).
- **Historique des sessions** : consultation des recharges sur 7, 30 ou 90 jours reconstruites depuis le Recorder Home Assistant (filtre par borne, recherche, énergie totale, coût estimé et durée moyenne).
- **Cinq vues** : Aperçu (jauge SVG, courbe 30 min préchargée depuis le Recorder, phases L1/L2/L3 et courant réseau), Historique, **Simulateur** multi-bornes (durée et coût selon frise 24 h HC/HP, tarifs réels pré-remplis, modes HP/HC / Fixe / EDF Tempo, sélection par borne ou tout le parc et **paramètres sauvegardés après redémarrage** dans \`.storage/daze_home.simulator_config\`), Diagnostics avancés et Informations.
- **Icônes locales complètes** : pack \`brand/\` light et dark (\`icon\`, \`dark_icon\`, \`logo\`, \`dark_logo\` + \`@2x\`) pour Home Assistant 2026.3+.
- **Thème adaptable** (auto, clair, sombre) et préférences modifiables directement dans **Options**, sans YAML.

#### Carte Lovelace native recto-verso (\`custom:daze-home-card\`)
- **Enregistrement automatique** dans Lovelace via \`add_extra_js_url\` : aucun ajout manuel de ressource requis.
- **Éditeur visuel intégré** (\`<daze-home-card-editor>\`) pour choisir le titre, la borne cible (\`auto\` avec sélecteur multi-bornes intégré ou borne dédiée), la langue et les options d’affichage (\`compact\`, \`show_controls\`, \`show_chart\`, \`show_phases\`, \`show_history\`).
- **Recto (pilotage et temps réel)** : jauge circulaire SVG de puissance, courbe temps réel sur 30 min réelles (préchargée depuis le Recorder), énergie de session, durée, coût estimé, courant réseau, phases L1/L2/L3, températures, erreur système et boutons **Démarrer / Reprendre / Mettre en pause**.
- **Verso (historique des sessions et coûts)** : bascule directe depuis le lien **Historique** avec sélecteur 7 / 30 / 90 jours, totaux (nombre de sessions, énergie kWh et coût total) et détail des recharges.

#### Multilingue (6 langues)
Interface Home Assistant **et** tableau de bord intégralement traduits avec détection automatique :
**Français (\`fr\`)**, **Anglais (\`en\`)**, **Italien (\`it\`)**, **Espagnol (\`es\`)**, **Chinois simplifié (\`zh-Hans\` / \`zh\`)** et **Japonais (\`ja\`)**.

#### Sécurité et fiabilité
- **Aucun mot de passe stocké en clair** : seuls les jetons de session Cognito sont conservés (migration automatique v1 → v2 et flux \`reauth\` intégré).
- **Rafraîchissement de token protégé** par verrou \`asyncio.Lock\`, déduplication en cas d’appels concurrents et sans rechargement intempestif des options.
- **Commandes fiables et sécurisées** : aucune nouvelle tentative sur les requêtes \`POST\` en timeout, erreur explicite sur HTTP 404, contrôle des permissions \`POLICY_CONTROL\` et contexte utilisateur propagé depuis le panneau.
- **Tolérance aux pannes partielles** : un timeout isolé sur une prise conserve les dernières valeurs connues, les nouvelles bornes ajoutées sur le compte sont découvertes dynamiquement sans rechargement, et l’interrupteur affiche « éteint » en veille propre tout en renvoyant \`unknown\` (\`None\`) uniquement en cas de doute réel.
- **Architecture moderne** : \`entry.runtime_data\`, \`config_entry=entry\` sur le coordinateur, \`via_device_id\`, \`OptionsFlow\` compatible Home Assistant 2026.8+, décodage JSON défensif et encodage strict des URL.
- **Domaine indépendant \`daze_home\`** : installable proprement sans conflit avec d’autres intégrations.

### Installation rapide

#### Via HACS
1. Ouvrez **HACS** et recherchez **Daze Home** dans le catalogue par défaut.
2. Cliquez sur **Télécharger**, puis redémarrez Home Assistant.

> **Dépôt personnalisé (repli avant ajout au catalogue par défaut)** : dans **HACS** → menu \`⋮\` → **Dépôts personnalisés**, ajoutez \`https://github.com/4ntec44/DazeHA-Custom\` avec la catégorie **Intégration**, puis recherchez et installez **Daze Home**.

#### Manuelle
1. Copiez \`custom_components/daze_home\` dans \`/config/custom_components/daze_home\`.
2. Redémarrez Home Assistant.

#### Configuration
**Paramètres → Appareils et services → Ajouter une intégration → Daze Home**, puis renseignez vos identifiants \`webportal.dazeservice.com\`.

### Prérequis
- **Home Assistant** \`2026.8.0\` ou supérieur (Python \`>= 3.12\`, requis pour \`via_device_id\`).
- Un compte DAZE actif (\`webportal.dazeservice.com\`).

### Documentation complète
Consultez [**DOCUMENTATION.md**](DOCUMENTATION.md) pour la référence exhaustive des entités, les options de configuration, les API WebSocket du panneau, les subtilités de la Dazebox Home, les automatisations YAML et le guide de dépannage.

### Crédits
Ce projet s’appuie sur deux projets open source sous licence MIT :
- [**rdndnl/ha-daze**](https://github.com/rdndnl/ha-daze) — Daniele Arduini (\`auth.py\`, \`models.py\`, \`sensor.py\`, \`api.py\`, \`coordinator.py\`).
- [**fabiovit/daze-dashboard**](https://github.com/fabiovit/daze-dashboard) — Fabio Vittori (logique de correspondance dans \`entity_map.py\` et commandes WebSocket dans \`panel.py\`).

### Licence
Distribué sous licence MIT — voir [LICENSE](LICENSE) (incluant les notices de copyright des projets sources ci-dessus).

---

<a id="en"></a>

## English Version

> [🇫🇷 Passer à la version française](#fr)

Custom Home Assistant integration (**domain: \`daze_home\`**) to monitor and control **DAZE Dazebox Home** EV chargers with custom electricity tariffs, an embedded sidebar dashboard, and a native Lovelace card — fully configurable from the UI without YAML.

> Unofficial project. This integration is not affiliated with, endorsed by, or supported by Daze. It was built by reverse-engineering the network traffic of the public web portal, as Daze does not offer a public API. It may stop working without notice if Daze changes its backend.

### Screenshots

> All data shown below (sites, chargers, power values, sessions, drivers, entities, and tariffs) is **purely fictional** and provided for illustration purposes only.

#### Sidebar Panel — Chargers Overview (real-time & multi-charger)
![Daze Home Dashboard — Chargers Overview](docs/screenshots/dashboard-overview.jpg)

#### Sidebar Panel — Charging History & Costs
![Daze Home Dashboard — Charging History](docs/screenshots/dashboard-history.jpg)

#### Sidebar Panel — Multi-Charger Simulator (TOU, Fixed & EDF Tempo)
![Daze Home Dashboard — Multi-Charger Simulator](docs/screenshots/dashboard-simulator.jpg)

#### Native Two-Sided Lovelace Card (\`custom:daze-home-card\`)
![Daze Home Lovelace Card — Front and Back](docs/screenshots/lovelace-card.jpg)

#### Settings — General Integration Options
![Daze Home General Options](docs/screenshots/settings-general.jpg)

#### Settings — EDF Tempo Tariff & Off-Peak Windows
![Daze Home EDF Tempo Tariff Settings](docs/screenshots/settings-tariff-tempo.jpg)

### Features

#### Smart Charging Control
- **Charging switch (\`switch\`) — "Charging (pause / resume)"** that automatically selects between starting (\`startcharge\`) and resuming (\`playcharge\`) based on the actual session state, and pauses the session (\`stopcharge\`) without closing it.
- **Individual control buttons (\`button\`)**: start, resume, and **pause charging** (\`stop_charge\`).
- **Reliable optimistic state** with scheduled expiration (\`async_call_later\`) to mask cloud latency (10–16 s) without freezing the UI.
- **Explicit errors** surfaced in Home Assistant and automations (\`HomeAssistantError\`).

#### Custom Tariffs (API, Fixed, TOU Peak/Off-Peak, EDF Tempo)
Override the tariff returned by the Daze cloud API on the network sensor (\`tariff\` / \`reseau_tarif_energie\`) anytime from **Configure**:
- **Daze API tariff**: automatic rate retrieved from the Daze cloud (default behavior).
- **Manual fixed tariff**: enter your kWh price and currency (\`EUR\`, \`CHF\`, \`GBP\`, \`USD\`, \`JPY\`, \`CNY\`).
- **Peak / Off-Peak (TOU)**: separate peak and off-peak rates with a main off-peak window (supports midnight rollover, e.g. \`22:00\` → \`06:00\`) and an optional second off-peak window (e.g. \`12:30\` → \`14:30\`). Each start/end time can be set manually **or linked to a Home Assistant entity** (\`input_datetime\`, \`time\`, \`sensor\`) to share schedules across the integration, automations, and scripts.
- **EDF Tempo tariff**: configure all 6 rates (**Blue Off-Peak/Peak**, **White Off-Peak/Peak**, **Red Off-Peak/Peak**), off-peak windows 1 and 2 manually or via Home Assistant entities, optional binding to a daily color entity (e.g. RTE Tempo integration) respecting the **06:00 → 06:00** Tempo day (previous day's color kept between \`00:00\` and \`05:59\`), and a fallback default color.
- **Exact-time switching & persistence**: the tariff entity updates in real time on every peak/off-peak transition, schedule entity change, or Tempo color change; the daily Tempo color (\`06:00 → 06:00\`) is **persisted to disk (\`.storage/daze_home.tempo_colors\`)** and restored after restarts, and history costs are calculated **per time slot** across the session without recalculating past sessions when settings change.

#### Full Telemetry & Binary Sensors
- **Per socket**: live power (W), session energy (\`lastEnergy\` and \`deliveredEnergyAsWattHour\` in kWh, with the latter disabled by default to avoid \`unknown\` duplicates), per-phase current and voltage (L1, plus L2/L3 on three-phase), max current, board and case temperatures, fan, status, EVSE state, system error code, authorized command, session ID, start time, duration, and user.
- **Per charger**: Wi-Fi SSID, software and firmware versions, grid current per phase (L1/L2/L3).
- **Per site (network)**: energy tariff with dynamic unit (e.g. \`EUR/kWh\`), driven by the API or your custom tariff settings (without repeating "Tariff Energy tariff" when the device is named "Tariff").
- **9 native binary sensors (\`binary_sensor\`)**: charging, paused, scheduled pause, smart tariff pause, problem detected, charger connectivity, eco / solar mode, dynamic load management (DPM), and photovoltaic installation.

#### Modern Multi-Charger Sidebar Dashboard & History
- **Dedicated sidebar panel** (\`Daze Home\`), bundled directly inside the integration with no second component required.
- **Multi-charger fleet view**: monitor and control multiple Dazebox Home units from a single screen (aggregate power, active chargers, **Start / Resume / Pause** controls per charger).
- **Session history**: browse sessions over 7, 30, or 90 days reconstructed from the Home Assistant Recorder (charger filter, search, total energy, estimated cost, and average duration).
- **Five views**: Overview (SVG gauge, 30-min power chart preloaded from Recorder, L1/L2/L3 phases, and grid current), History, multi-charger **Simulator** (duration and cost from an interactive 24-hour off-peak/peak timeline, prefilled real tariffs, TOU / Fixed / EDF Tempo modes, per-charger or whole-fleet selection, and **settings persisted across restarts** in \`.storage/daze_home.simulator_config\`), Diagnostics, and Information.
- **Complete local icons**: \`brand/\` light and dark pack (\`icon\`, \`dark_icon\`, \`logo\`, \`dark_logo\` + \`@2x\`) for Home Assistant 2026.3+.
- **Adaptive theme** (auto, light, dark) and preferences editable directly in **Options**, without YAML.

#### Native Two-Sided Lovelace Card (\`custom:daze-home-card\`)
- **Automatic registration** in Lovelace via \`add_extra_js_url\`: no manual resource setup needed.
- **Built-in visual editor** (\`<daze-home-card-editor>\`) to configure the title, target charger (\`auto\` with built-in multi-charger selector or a specific charger), language, and display toggles (\`compact\`, \`show_controls\`, \`show_chart\`, \`show_phases\`, \`show_history\`).
- **Front (live control)**: SVG circular power gauge, real 30-minute power chart (preloaded from Recorder), session energy, duration, estimated cost, grid current, L1/L2/L3 phases, temperatures, system error, and **Start / Resume / Pause** buttons.
- **Back (history & costs)**: flip directly from the **History** link with 7 / 30 / 90-day range selector, totals (session count, energy kWh, and total cost), and per-session breakdown.

#### Multilingual (6 Languages)
Both the Home Assistant UI **and** the sidebar dashboard are fully translated with automatic detection:
**French (\`fr\`)**, **English (\`en\`)**, **Italian (\`it\`)**, **Spanish (\`es\`)**, **Simplified Chinese (\`zh-Hans\` / \`zh\`)**, and **Japanese (\`ja\`)**.

#### Security & Reliability
- **No plaintext passwords stored**: only Cognito session tokens are saved (automatic v1 → v2 migration and built-in \`reauth\` flow).
- **Protected token refresh** with \`asyncio.Lock\`, concurrent request deduplication, and no unnecessary option reloads.
- **Safe & reliable commands**: no retries on \`POST\` timeouts, explicit error on HTTP 404, \`POLICY_CONTROL\` permission checks, and user context propagation from the panel.
- **Partial fault tolerance**: an isolated timeout on a socket keeps the last known values, newly added chargers are discovered dynamically without reload, and the switch cleanly reports \`off\` in standby while returning \`unknown\` (\`None\`) only when genuinely uncertain.
- **Modern architecture**: \`entry.runtime_data\`, \`config_entry=entry\` on the coordinator, \`via_device_id\`, Home Assistant 2026.8+ compatible \`OptionsFlow\`, defensive JSON decoding, and strict URL encoding.
- **Independent \`daze_home\` domain**: installs cleanly without conflicting with other integrations.

### Quick Installation

#### Via HACS
1. Open **HACS** and search for **Daze Home** in the default catalog.
2. Click **Download**, then restart Home Assistant.

> **Custom repository (fallback before default catalog listing)**: in **HACS** → \`⋮\` menu → **Custom repositories**, add \`https://github.com/4ntec44/DazeHA-Custom\` with category **Integration**, then search for and install **Daze Home**.

#### Manual
1. Copy \`custom_components/daze_home\` into \`/config/custom_components/daze_home\`.
2. Restart Home Assistant.

#### Configuration
Go to **Settings → Devices & Services → Add Integration → Daze Home**, then enter your \`webportal.dazeservice.com\` credentials.

### Requirements
- **Home Assistant** \`2026.8.0\` or newer (Python \`>= 3.12\`, required for \`via_device_id\`).
- An active DAZE account (\`webportal.dazeservice.com\`).

### Full Documentation
See [**DOCUMENTATION.md**](DOCUMENTATION.md) for the complete entity reference, configuration options, panel WebSocket APIs, Dazebox Home specifics, YAML automations, and troubleshooting guide.

### Credits
This project builds on two MIT-licensed open-source projects:
- [**rdndnl/ha-daze**](https://github.com/rdndnl/ha-daze) — Daniele Arduini (\`auth.py\`, \`models.py\`, \`sensor.py\`, \`api.py\`, \`coordinator.py\`).
- [**fabiovit/daze-dashboard**](https://github.com/fabiovit/daze-dashboard) — Fabio Vittori (mapping logic in \`entity_map.py\` and WebSocket commands in \`panel.py\`).

### License
Distributed under the MIT License — see [LICENSE](LICENSE) (including copyright notices from the upstream projects above).

---

[↑ Français](#fr) · [↑ English](#en)
`,
  },
  {
    id: 'DOCUMENTATION.md',
    path: 'DOCUMENTATION.md',
    language: 'toml',
    status: 'added',
    summary: 'Documentation exhaustive de l’intégration Daze Home v1.3.17 (architecture, tarification personnalisée avec entités horaires HA, entités, panneau multi-bornes, simulateur persistant, carte Lovelace recto-verso, historique, icônes, illustrations, YAML, dépannage).',
    content: `# Documentation complète — Daze Home (v1.3.17)

> Intégration personnalisée Home Assistant pour les bornes de recharge **DAZE Dazebox Home**.
> Domaine : \`daze_home\` · Version : \`1.3.17\` · Classe IoT : \`cloud_polling\` · Licence : MIT

---

## Sommaire

1. [Présentation et architecture](#1-présentation-et-architecture)
2. [Prérequis et compatibilité](#2-prérequis-et-compatibilité)
3. [Installation et mise à jour](#3-installation-et-mise-à-jour)
4. [Configuration initiale et options](#4-configuration-initiale-et-options)
5. [Hiérarchie des appareils et référence des entités](#5-hiérarchie-des-appareils-et-référence-des-entités)
6. [Tableau de bord latéral et carte Lovelace intégrés](#6-tableau-de-bord-latéral-et-carte-lovelace-intégrés)
7. [Traductions et gestion des langues](#7-traductions-et-gestion-des-langues)
8. [Comportements spécifiques de la Dazebox Home](#8-comportements-spécifiques-de-la-dazebox-home)
9. [Exemples d’automatisations YAML](#9-exemples-dautomatisations-yaml)
10. [Sécurité, authentification et résilience](#10-sécurité-authentification-et-résilience)
11. [Développement, tests et validation HACS / hassfest](#11-développement-tests-et-validation-hacs--hassfest)
12. [Dépannage et FAQ](#12-dépannage-et-faq)
13. [Journal des modifications](#13-journal-des-modifications)

---

## 1. Présentation et architecture

**Daze Home** (\`daze_home\`) communique avec le backend cloud utilisé par le portail web officiel (\`https://webapi.dazeservice.com\`) via une authentification AWS Cognito directe (\`USER_PASSWORD_AUTH\` / \`REFRESH_TOKEN_AUTH\`). L’intégration n’embarque aucune dépendance Python externe : elle s’appuie uniquement sur les bibliothèques déjà fournies par Home Assistant (\`aiohttp\`, \`voluptuous\`).

Principes d’architecture :
- **Un coordinateur par compte Daze** (\`DazeCoordinator\`), typé via \`entry.runtime_data\` (\`DazeConfigEntry = ConfigEntry[DazeCoordinator]\`).
- **Concurrency maîtrisée** : un sémaphore unique (\`MAX_CONCURRENT_SOCKET_REQUESTS = 5\`) borne les appels parallèles vers \`/remoteInfo\` et \`/commandAuthorizations\`.
- **Tolérance aux pannes partielles** : si un endpoint secondaire (\`remoteInfo\` ou \`commandAuthorizations\`) échoue sur une prise ou une borne, les dernières valeurs valides sont conservées et l’erreur est journalisée en avertissement. Seules les erreurs d’authentification (\`ConfigEntryAuthFailed\`) déclenchent le flux de ré-authentification.
- **Panneau latéral et carte Lovelace intégrés** : \`panel.py\` enregistre les ressources statiques (\`/daze_home_static\` et \`/daze_home_static/brand\`), le panneau latéral (\`daze-home-panel\`), la carte Lovelace auto-chargée (\`/daze_home_static/daze-home-card.js\` via \`add_extra_js_url\`) et les commandes WebSocket (\`daze_home/dashboard_subscribe\`, \`daze_home/dashboard_action\`, \`daze_home/dashboard_history\`, \`daze_home/dashboard_save_simulator\`).
- **Domaine dédié \`daze_home\`** : évite toute collision de dossier ou de cache avec d’autres intégrations nommées \`daze\`.

---

## 2. Prérequis et compatibilité

| Composant | Version minimale | Notes |
| --- | --- | --- |
| Home Assistant | \`2026.8.0\` | Requis pour \`via_device_id\`, \`OptionsFlow\` moderne et \`entry.runtime_data\`. |
| Python | \`3.12+\` | Compatible 3.12, 3.13 et 3.14 (aucune syntaxe exclusive à 3.14). |
| HACS (optionnel) | \`1.34+\` | Compatible dépôt personnalisé de catégorie *Intégration*. |
| Compte DAZE | Actif | Identifiants identiques à \`webportal.dazeservice.com\` / application mobile. |

Dépendances internes Home Assistant déclarées dans \`manifest.json\` : \`frontend\`, \`http\`, \`panel_custom\`.

---

## 3. Installation et mise à jour

### 3.1 Via HACS
1. Ouvrez **HACS** et recherchez **Daze Home** dans le catalogue par défaut.
2. Cliquez sur **Télécharger**.
3. Redémarrez Home Assistant.

> **Dépôt personnalisé (solution de repli)** : ouvrez **HACS** → menu \`⋮\` (en haut à droite) → **Dépôts personnalisés**, saisissez \`https://github.com/4ntec44/DazeHA-Custom\` avec la catégorie **Intégration**, puis installez **Daze Home**.

### 3.2 Installation manuelle
1. Copiez le dossier \`custom_components/daze_home\` dans \`/config/custom_components/daze_home\`.
2. Vérifiez que les fichiers \`frontend/daze-home-panel.js\`, \`frontend/daze-home-card.js\`, \`brand/\`, \`strings.json\` et \`translations/\` sont bien présents.
3. Redémarrez Home Assistant.

### 3.3 Migration depuis une ancienne entrée v1
Si une entrée de configuration existait avec \`VERSION = 1\` (contenant \`CONF_PASSWORD\`), \`async_migrate_entry\` supprime automatiquement le mot de passe stocké en clair et passe l’entrée en \`VERSION = 2\` au démarrage, sans perte d’historique.

---

## 4. Configuration initiale et options

### 4.1 Assistant d’ajout
Accédez à **Paramètres → Appareils et services → Ajouter une intégration → Daze Home**.
- **E-mail** : normalisé automatiquement (\`.strip()\`), validé via le sélecteur \`EMAIL\`.
- **Mot de passe** : masqué via le sélecteur \`PASSWORD\`. Il sert **uniquement** à obtenir les jetons initiaux et n’est jamais persisté.
- **Identifiant unique** : \`identityId\` retourné par \`/v3/users/{email}/\`, empêchant la double configuration du même compte.

### 4.2 Ré-authentification (\`reauth\`)
Si le \`refresh_token\` expire ou est révoqué (HTTP 401 persistant après un renouvellement), Home Assistant affiche une notification de ré-authentification. L’utilisateur ressaisit uniquement son mot de passe, le profil est vérifié (\`wrong_account\` en cas de compte différent), puis l’intégration recharge ses jetons.

### 4.3 Options modifiables à chaud (sans YAML)
Depuis **Paramètres → Appareils et services → Daze Home → Configurer** :

| Clé | Type | Défaut | Plage / Valeurs | Effet |
| --- | --- | --- | --- | --- |
| \`scan_interval\` | entier (s) | \`60\` | \`30\` à \`300\` | Fréquence d’interrogation du backend cloud. Appliquée à chaud sans recharger les entités. |
| \`tariff_mode\` | choix | \`api\` | \`api\`, \`fixed\`, \`tou\`, \`tempo\` | Source de calcul du capteur tarif réseau (\`tariff\` / \`reseau_tarif_energie\`) et des coûts estimés. |
| \`show_dashboard\` | booléen | \`true\` | \`true\` / \`false\` | Active ou retire dynamiquement le panneau latéral **Daze Home**. |
| \`show_chart\` | booléen | \`true\` | \`true\` / \`false\` | Affiche le graphique de puissance temps réel (30 min). |
| \`show_session_stats\` | booléen | \`true\` | \`true\` / \`false\` | Affiche les cartes de statistiques de session. |
| \`show_diagnostics\` | booléen | \`true\` | \`true\` / \`false\` | Affiche l’onglet Diagnostics avancés. |
| \`dashboard_theme\` | choix | \`auto\` | \`auto\`, \`dark\`, \`light\` | Thème du panneau latéral. |
| \`dashboard_language\` | choix | \`auto\` | \`auto\`, \`fr\`, \`en\`, \`it\`, \`es\`, \`zh\`, \`ja\` | Langue par défaut du panneau latéral. |

![Options générales de l’intégration Daze Home](docs/screenshots/settings-general.jpg)

### 4.4 Tarification personnalisée (\`Fixed\`, \`HP/HC\`, \`EDF Tempo\`)
Lorsque \`tariff_mode\` n’est pas \`api\`, l’assistant de configuration passe automatiquement à l’étape correspondant au mode choisi :

- **Mode \`fixed\` (Tarif fixe manuel)** :
  - \`tariff_currency\` (\`EUR\`, \`CHF\`, \`GBP\`, \`USD\`, \`JPY\`, \`CNY\`) et \`tariff_fixed_price\` (pas \`0.0001\`).
- **Mode \`tou\` (Heures Pleines / Heures Creuses)** :
  - \`tariff_currency\`, \`tariff_hp_price\`, \`tariff_hc_price\`.
  - Plage HC principale : \`tariff_hc_start\` → \`tariff_hc_end\` (défaut \`22:00:00\` → \`06:00:00\`, gestion native du passage à minuit) et entités horaires optionnelles \`tariff_hc_start_entity\` / \`tariff_hc_end_entity\` (\`input_datetime\`, \`time\` ou \`sensor\`).
  - Seconde plage HC optionnelle : \`tariff_hc2_enabled\`, \`tariff_hc2_start\` → \`tariff_hc2_end\` (défaut \`12:30:00\` → \`14:30:00\`) et entités optionnelles \`tariff_hc2_start_entity\` / \`tariff_hc2_end_entity\`.

![Paramétrage tarifaire Heures Pleines / Heures Creuses](docs/screenshots/settings-tariff-tou.jpg)

- **Mode \`tempo\` (Tarif EDF Tempo)** :
  - \`tariff_tempo_color_entity\` *(optionnel)* : sélecteur d’entité (\`sensor\` ou \`input_select\`, ex. \`sensor.rte_tempo_couleur_actuelle\`) reconnaissant automatiquement \`bleu\`/\`blue\`, \`blanc\`/\`white\` et \`rouge\`/\`red\`.
  - \`tariff_tempo_default_color\` : couleur de repli si l’entité est absente ou indisponible (\`blue\`, \`white\`, \`red\`).
  - Plage HC 1 et plage HC 2 optionnelle identiques au mode \`tou\` : \`tariff_hc_start\` / \`tariff_hc_end\`, \`tariff_hc_start_entity\` / \`tariff_hc_end_entity\`, \`tariff_hc2_enabled\`, \`tariff_hc2_start\` / \`tariff_hc2_end\`, \`tariff_hc2_start_entity\` / \`tariff_hc2_end_entity\`.
  - 6 tarifs configurables : \`tariff_tempo_blue_hc\`, \`tariff_tempo_blue_hp\`, \`tariff_tempo_white_hc\`, \`tariff_tempo_white_hp\`, \`tariff_tempo_red_hc\`, \`tariff_tempo_red_hp\`.

![Paramétrage tarifaire EDF Tempo et plages Heures Creuses](docs/screenshots/settings-tariff-tempo.jpg)

Lorsqu’une entité horaire (\`input_datetime\`, \`time\`, \`sensor\`) est renseignée et disponible, son état remplace automatiquement l’horaire manuel correspondant tout en conservant ce dernier comme valeur de repli si l’entité devient \`unknown\` ou \`unavailable\`. L’entité \`sensor.*_tariff\` (\`reseau_tarif_energie\`) programme dynamiquement des rappels à chaque minute de bascule HP/HC (\`async_track_time_change\`) et s’abonne aux changements des entités horaires et Tempo (\`async_track_state_change_event\`) afin de refléter le bon prix dès la modification d’un helper. Elle expose en attributs : \`tariff_mode\`, \`tariff_period\` (\`hp\` / \`hc\`), \`tempo_color\`, \`tariff_source\` (\`api\` / \`custom\`) et \`api_price_energy\` (valeur brute API conservée à titre informatif).

---

## 5. Hiérarchie des appareils et référence des entités

Home Assistant crée d’abord les appareils parents dans \`device_registry\` puis lie les enfants via \`via_device_id\` (\`sync_ensure_devices\`), et découvre dynamiquement toute nouvelle borne ajoutée sans rechargement :
1. **Réseau** (*site / installation physique*)
2. **Borne (EVSE)** (*Dazebox Home*, rattachée au réseau par \`via_device_id\`)
3. **Prise (Socket)** (*connecteur de charge*, rattaché à la borne par \`via_device_id\`)

### 5.1 Commandes (niveau Prise)

| Plateforme | Clé | Rôle | Comportement |
| --- | --- | --- | --- |
| \`switch\` | \`charging\` | Charge (pause / reprise) | Affiche \`off\` (\`False\`) lorsque la borne est en veille sans session active ni puissance mesurée, et renvoie \`None\` (\`unknown\`) uniquement en cas de doute réel. Envoie \`playcharge\` si la session est en pause (\`is_paused\` ou \`available_charge_command == 3\`), sinon \`startcharge\`. \`turn_off\` envoie \`stopcharge\` (met en pause sans fermer la session). État optimiste 45 s avec timer \`async_call_later\`. |
| \`button\` | \`start_charge\` | Démarrer la charge | Envoie \`POST /commands/startcharge\` (ouvre une session et arme la fenêtre d’autorisation ~60 s). |
| \`button\` | \`resume_charge\` | Reprendre la charge | Envoie \`POST /commands/playcharge\` (reprend une session en pause). |
| \`button\` | \`stop_charge\` | Mettre la charge en pause | Envoie \`POST /commands/stopcharge\` (met la session en pause sans la fermer). |

### 5.2 Capteurs (\`sensor\`)

#### Niveau Prise
| Clé | Unité | Device class / State class | Catégorie | Source API |
| --- | --- | --- | --- | --- |
| \`power\` | \`W\` | \`POWER\` / \`MEASUREMENT\` | principale | \`lastPower\` |
| \`session_energy\` | \`kWh\` | \`ENERGY\` / \`TOTAL_INCREASING\` | principale | \`lastEnergy / 1000\` |
| \`session_energy_remote\` | \`kWh\` | \`ENERGY\` / \`TOTAL_INCREASING\` | diagnostic *(désactivé par défaut)* | \`chargeSession.deliveredEnergyAsWattHour / 1000\` |
| \`charging_current_l1\` | \`A\` | \`CURRENT\` / \`MEASUREMENT\` | principale | \`lastChargingCurrentInstantL1 / 1000\` |
| \`charging_current_l2\` | \`A\` | \`CURRENT\` / \`MEASUREMENT\` | principale (triphasé) | \`lastChargingCurrentInstantL2 / 1000\` |
| \`charging_current_l3\` | \`A\` | \`CURRENT\` / \`MEASUREMENT\` | principale (triphasé) | \`lastChargingCurrentInstantL3 / 1000\` |
| \`voltage_l1\` | \`V\` | \`VOLTAGE\` / \`MEASUREMENT\` | principale | \`lastACVoltageL1\` |
| \`voltage_l2\` | \`V\` | \`VOLTAGE\` / \`MEASUREMENT\` | principale (triphasé) | \`lastACVoltageL2\` |
| \`voltage_l3\` | \`V\` | \`VOLTAGE\` / \`MEASUREMENT\` | principale (triphasé) | \`lastACVoltageL3\` |
| \`board_temperature\` | \`°C\` | \`TEMPERATURE\` / \`MEASUREMENT\` | diagnostic | \`lastBoardL1Temperature\` |
| \`case_temperature\` | \`°C\` | \`TEMPERATURE\` / \`MEASUREMENT\` | diagnostic | \`lastCaseTemperature\` |
| \`max_charging_current\` | \`A\` | \`CURRENT\` | diagnostic | \`lastMaxChargingCurrent / 1000\` |
| \`status\` | enum | \`ENUM\` | principale | \`lastStatus\` |
| \`evse_state\` | enum | \`ENUM\` | principale | \`remoteInfo.evseState\` |
| \`system_error\` | enum | \`ENUM\` | principale | \`remoteInfo.evseSystemError\` |
| \`fan_status\` | brute | — | diagnostic | \`lastFanStatus\` |
| \`available_charge_command\` | enum | \`ENUM\` (\`stop\` / \`play\`) | diagnostic | \`commandAuthorizations\` |
| \`session_id\` | texte | — | diagnostic | \`chargeSession.sessionId\` |
| \`session_start\` | horodatage | \`TIMESTAMP\` | principale | \`chargeSession.startTime\` |
| \`session_duration\` | \`min\` | \`DURATION\` | principale | \`chargeSession.chargeTime\` (\`HH:MM:SS\`) |
| \`session_user\` | texte | — | diagnostic | \`chargeSession.user\` |

#### Niveau Borne (EVSE)
| Clé | Unité | Device class / State class | Catégorie |
| --- | --- | --- | --- |
| \`wifi_ssid\` | texte | — | diagnostic |
| \`software_version\` | texte | — | diagnostic |
| \`firmware_version\` | texte | — | diagnostic |
| \`grid_current_l1\` | \`A\` | \`CURRENT\` / \`MEASUREMENT\` | diagnostic |
| \`grid_current_l2\` | \`A\` | \`CURRENT\` / \`MEASUREMENT\` (triphasé) | diagnostic |
| \`grid_current_l3\` | \`A\` | \`CURRENT\` / \`MEASUREMENT\` (triphasé) | diagnostic |

#### Niveau Réseau
| Clé | Unité | Attributs | Catégorie |
| --- | --- | --- | --- |
| \`tariff\` | \`<devise>/kWh\` (ex. \`EUR/kWh\`) | \`currency_code\`, \`currency_symbol\`, \`energy_cost\`, \`tariff_mode\`, \`tariff_period\`, \`tempo_color\`, \`tariff_source\`, \`api_price_energy\` | diagnostic |

### 5.3 Capteurs binaires (\`binary_sensor\`)

| Niveau | Clé | Device class | Signification |
| --- | --- | --- | --- |
| Prise | \`charging\` | \`BATTERY_CHARGING\` | \`true\` lorsque \`evseState == 3\`. |
| Prise | \`paused\` | — | Session ouverte et mise en pause (\`isPaused\`). |
| Prise | \`scheduled_paused\` | — | En pause selon un planning (\`isScheduledPaused\`). |
| Prise | \`smart_tariff_paused\` | — | En pause tarif intelligent (\`isSmartTariffPaused\`). |
| Prise | \`problem\` | \`PROBLEM\` | \`true\` si \`evseSystemError > 0\`. |
| Borne | \`online\` | \`CONNECTIVITY\` | Borne active côté cloud (\`active\`). |
| Borne | \`eco_mode\` | — | Mode éco / solaire activé (\`ecoModeEnabled\`). |
| Borne | \`dynamic_load_management\` | — | Délestage dynamique actif (\`isDynamicLoadManagementOn\` ou \`dpm\`). |
| Réseau | \`photovoltaic\` | — | Site déclaré avec installation photovoltaïque (\`isPhotovoltaic\`). |

### 5.4 Valeurs des énumérations

- **États EVSE (\`status\`, \`evse_state\`)** : \`0\` unknown, \`1\` standby, \`2\` ev_connected_wait_auth, \`3\` charging, \`4\` evse_error, \`5\` ev_connected_authorized, \`6\` ev_connected_wait_power, \`7\` preparing, \`8\` unavailable, \`9\` finishing, \`10\` reserved, \`100\` scheduled_pause, \`101\` smart_tariff_pause.
- **Erreurs système (\`system_error\`)** : \`0\` none, \`1\` fault_rcm, \`2\` fault_rcm_test, \`3\` cp_state_e, \`4\` fault_contactor, \`5\` cp_state_invalid, \`6\` overtemperature, \`7\` overcurrent, \`8\` fault_pivot, \`9\` triggered_rcbo, \`10\` evse_not_powered, \`11\` board_l1_overtemp.
- **Commande disponible (\`available_charge_command\`)** : \`2\` \`stop\` (charge en cours), \`3\` \`play\` (session en pause).

---

## 6. Tableau de bord latéral et carte Lovelace intégrés

Le panneau **Daze Home** (\`/daze-home\`) est servi directement depuis \`/daze_home_static/daze-home-panel.js\` et découvre automatiquement les entités de la plateforme \`daze_home\` grâce à \`entity_map.py\`, quels que soient les \`entity_id\` personnalisés par l’utilisateur.

### Carte Lovelace native recto-verso (\`custom:daze-home-card\`)
La carte \`custom:daze-home-card\` (\`/daze_home_static/daze-home-card.js\`) est enregistrée automatiquement via \`frontend.add_extra_js_url\` (même si le panneau latéral \`show_dashboard\` est désactivé).
- **Ajout graphique** : dans n’importe quelle vue Lovelace → *Modifier le tableau de bord* → *Ajouter une carte* → rechercher **Daze Home — Borne de recharge**. L’éditeur visuel (\`<daze-home-card-editor>\`) permet de tout régler sans écrire de YAML.
- **Double face Recto / Verso** :
  - **Recto** : puissance instantanée et barre de limite, énergie, durée, coût estimé, charge réseau, phases L1/L2/L3, températures, code erreur et boutons **Démarrer / Reprendre / Mettre en pause**, avec un lien **Historique** pour retourner la carte.
  - **Verso** : sélecteur de période (\`7 j\` / \`30 j\` / \`90 j\`), synthèse KPI (**Sessions**, **Énergie totale**, **Coût total**) et liste détaillée des sessions (date, statut, durée, utilisateur, coût estimé et kWh) chargées depuis \`daze_home/dashboard_history\`, avec lien **Retour** vers le recto.

![Carte Lovelace Daze Home — Recto et Verso](docs/screenshots/lovelace-card.jpg)

![Éditeur visuel de la carte Lovelace Daze Home](docs/screenshots/lovelace-card-editor.jpg)

- **Options YAML disponibles** :
  - \`type: custom:daze-home-card\` *(obligatoire)*
  - \`title\` : titre personnalisé *(optionnel, par défaut nom de la borne)*
  - \`charger_id\` : \`auto\` (affiche un sélecteur si plusieurs bornes existent) ou l’identifiant précis d’une borne
  - \`show_controls\` : \`true\` / \`false\` (boutons **Démarrer / Reprendre / Mettre en pause**)
  - \`show_phases\` : \`true\` / \`false\` (détail L1/L2/L3, températures carte/boîtier et code erreur)
  - \`show_history\` : \`true\` / \`false\` (lien **Historique** et face verso historique/coûts)
  - \`compact\` : \`true\` / \`false\` (mode dense pour les vues chargées)
  - \`language\` : \`auto\`, \`fr\`, \`en\`, \`it\`, \`es\`, \`zh\`, \`ja\`

\`\`\`yaml
type: custom:daze-home-card
charger_id: auto
show_controls: true
show_phases: true
show_history: true
compact: false
language: auto
\`\`\`

### Commandes WebSocket exposées
- **\`daze_home/dashboard_subscribe\`** : abonne l’interface aux changements d’état temps réel de **toutes** les bornes découvertes (\`chargers: [...]\`, incluant l’\`entity_id\` de puissance pour précharger les 30 dernières minutes depuis le Recorder) et transmet les options d’affichage (\`show_chart\`, \`show_diagnostics\`, \`show_session_stats\`, \`theme\`, \`language\`), la configuration tarifaire active (\`tariff_config\`) ainsi que la dernière configuration sauvegardée du simulateur (\`simulator_config\`).
- **\`daze_home/dashboard_action\`** (\`action\`: \`"start" | "resume" | "stop"\`, \`charger_id?\`: identifiant borne) : vérifie les droits \`POLICY_CONTROL\` de l’utilisateur sur l’entité cible, exécute \`button.press\` avec \`context=connection.context(msg)\` et retourne \`{"success": true, "charger_id": "..."}\`.
- **\`daze_home/dashboard_history\`** (\`charger_id?\`, \`days\`: 1–90) : reconstruit l’historique des sessions de charge à partir du Recorder Home Assistant avec calcul du coût **par tranche horaire** (transitions HP/HC, journée Tempo 06:00 → 06:00 et variations API).
- **\`daze_home/dashboard_save_simulator\`** (\`config\`: dict) : exige un utilisateur authentifié, filtre et valide les paramètres du simulateur (\`tariff\`, \`by_charger\`, \`selected_ids\`) puis les persiste sur disque dans \`.storage/daze_home.simulator_config\` afin qu’ils soient restaurés après chaque redémarrage de Home Assistant.

### Vues du panneau
- **Parc de bornes (multi-bornes) & Aperçu** : synthèse agrégée (puissance totale, bornes actives, énergie en cours, tarif), jauge SVG temps réel, énergie/durée/coût estimé, courbe live sur **30 min réelles** (axe temporel et préchargement Recorder), phases L1/L2/L3, ligne **Courant réseau** (\`L1 / L2 / L3 A\`) et commandes **Démarrer / Reprendre / Mettre en pause**.

![Panneau latéral Daze Home — Vue d’ensemble multi-bornes](docs/screenshots/dashboard-overview.jpg)

- **Historique** : périodes 7 / 30 / 90 jours, filtre par borne, recherche, totaux KPI et tableau détaillé des sessions.

![Panneau latéral Daze Home — Historique des sessions](docs/screenshots/dashboard-history.jpg)

- **Simulateur** : estimation interactive de la durée et du coût de recharge (inspirée du planificateur \`Daze-OCPP-Studio\`), compatible **multi-bornes** (profil indépendant par borne + synthèse **Tout le parc**). Inclut une frise 24 h par tranches de 30 min (cliquer-glisser pour les HC), 4 modes (\`HC uniquement\`, \`HC + départ assuré\`, \`Immédiat\`, \`En pause\`), modes tarifaires **HP/HC**, **Fixe** et **EDF Tempo** (Bleu/Blanc/Rouge + autorisation HP Rouge), curseurs **Batterie actuelle** / **Batterie cible** au pas de **1 %**, rendement estimé en lecture seule depuis l’historique, tarifs simulés pré-remplis depuis la configuration Home Assistant et **persistance automatique après redémarrage** dans \`.storage/daze_home.simulator_config\`.

![Panneau latéral Daze Home — Simulateur multi-bornes](docs/screenshots/dashboard-simulator.jpg)

- **Diagnostics & Informations** : températures boîtier et carte, ventilateur, Wi-Fi, erreur système, courant réseau L1/L2/L3, ID/utilisateur de session, versions firmware/logiciel, modes éco / DLM / photovoltaïque, identifiant \`daze_home\` et préférences actives.

![Panneau latéral Daze Home — Diagnostics et informations](docs/screenshots/dashboard-diagnostics-info.jpg)

### Icônes de marque (\`brand/\`)
Le dossier \`custom_components/daze_home/brand/\` contient les 8 variantes PNG RGBA (\`icon.png\`, \`icon@2x.png\`, \`dark_icon.png\`, \`dark_icon@2x.png\`, \`logo.png\`, \`logo@2x.png\`, \`dark_logo.png\`, \`dark_logo@2x.png\`), également servies dans le panneau et la carte via \`/daze_home_static/brand/\`.
- Sur **Home Assistant 2026.3+**, l’icône locale est servie automatiquement hors ligne après un redémarrage complet et un rechargement forcé du navigateur (\`Ctrl+F5\`).
- Sur **HACS** et les versions antérieures de Home Assistant, l’icône du catalogue est lue depuis \`brands.home-assistant.io\` : une soumission unique du dossier \`custom_integrations/daze_home/\` au dépôt \`home-assistant/brands\` permet d’afficher aussi l’icône dans la boutique HACS.

---

## 7. Traductions et gestion des langues

| Langue | Code panneau | Fichier Home Assistant |
| --- | --- | --- |
| Français | \`fr\` | \`translations/fr.json\` |
| Anglais | \`en\` | \`translations/en.json\` (source de \`strings.json\`) |
| Italien | \`it\` | \`translations/it.json\` |
| Espagnol | \`es\` | \`translations/es.json\` |
| Chinois simplifié | \`zh\` | \`translations/zh-Hans.json\` |
| Japonais | \`ja\` | \`translations/ja.json\` |

En mode \`Auto\`, le panneau applique dans l’ordre :
1. La langue choisie manuellement dans le sélecteur du panneau (mémorisée dans \`localStorage\` sous \`daze-home-language\`).
2. L’option \`dashboard_language\` configurée dans Home Assistant.
3. La langue du profil utilisateur Home Assistant (\`hass.locale.language\`), sinon celle du navigateur (\`navigator.language\`).

---

## 8. Comportements spécifiques de la Dazebox Home

- **\`startcharge\` vs \`playcharge\`** : après un \`stopcharge\`, la session reste ouverte côté borne et \`startcharge\` est ignoré silencieusement. Privilégiez toujours \`switch.turn_on\`, qui sélectionne automatiquement la bonne commande.
- **Fenêtre d’autorisation (~60 s)** : lorsque le câble n’est pas encore branché, l’activation de \`switch.turn_on\` ou \`start_charge\` arme une fenêtre d’environ 60 secondes durant laquelle il faut brancher le véhicule.
- **Latence de propagation cloud (10–16 s)** : le backend renvoie HTTP 200 immédiatement mais les capteurs peuvent mettre jusqu’à 16 secondes à refléter le nouvel état. L’état optimiste de 45 secondes compense ce délai et est annulé automatiquement dès que le coordinateur confirme l’état ou à l’expiration du timer \`async_call_later\`.
- **Énergie de session** : \`lastEnergy\` et \`deliveredEnergyAsWattHour\` mesurent la session courante et reviennent à zéro à chaque nouvelle recharge. Ils sont déclarés en \`SensorStateClass.TOTAL_INCREASING\` (sans \`last_reset\`) afin d’éviter toute valeur négative dans le tableau Énergie de Home Assistant.

---

## 9. Exemples d’automatisations YAML

### Recharge sur surplus photovoltaïque
\`\`\`yaml
alias: "Dazebox — Charge sur surplus solaire"
mode: single
triggers:
  - trigger: numeric_state
    entity_id: sensor.export_reseau_w
    above: 1600
    for: "00:02:00"
    id: start
  - trigger: numeric_state
    entity_id: sensor.import_reseau_w
    above: 800
    for: "00:03:00"
    id: stop
actions:
  - choose:
      - conditions:
          - condition: trigger
            id: start
          - condition: state
            entity_id: switch.dazebox_test0000001_charging
            state: "off"
        sequence:
          - action: switch.turn_on
            target:
              entity_id: switch.dazebox_test0000001_charging
      - conditions:
          - condition: trigger
            id: stop
          - condition: not
            conditions:
              - condition: state
                entity_id: switch.dazebox_test0000001_charging
                state: "off"
        sequence:
          - action: switch.turn_off
            target:
              entity_id: switch.dazebox_test0000001_charging
\`\`\`

### Mise en pause automatique à 06h30 (fin des Heures Creuses)
\`\`\`yaml
alias: "Dazebox — Arrêt 06h30 fin Heures Creuses"
mode: single
triggers:
  - trigger: time
    at: "06:30:00"
conditions:
  - condition: not
    conditions:
      - condition: state
        entity_id: switch.dazebox_test0000001_charging
        state: "off"
actions:
  - action: switch.turn_off
    target:
      entity_id: switch.dazebox_test0000001_charging
\`\`\`

### Alerte erreur borne ou fin de charge
\`\`\`yaml
alias: "Dazebox — Alerte erreur et fin de charge"
triggers:
  - trigger: state
    entity_id: binary_sensor.dazebox_test0000001_problem
    to: "on"
    id: problem
  - trigger: state
    entity_id: binary_sensor.dazebox_test0000001_charging
    from: "on"
    to: "off"
    id: stopped
actions:
  - choose:
      - conditions:
          - condition: trigger
            id: problem
        sequence:
          - action: notify.notify
            data:
              title: "Dazebox : erreur détectée"
              message: "Code : {{ states('sensor.dazebox_test0000001_system_error') }}"
      - conditions:
          - condition: trigger
            id: stopped
        sequence:
          - action: notify.notify
            data:
              title: "Dazebox : charge interrompue"
              message: "Énergie de session : {{ states('sensor.dazebox_test0000001_session_energy') }} kWh"
\`\`\`

---

## 10. Sécurité, authentification et résilience

- **Stockage minimal des secrets** : \`CONF_PASSWORD\` n’est plus persisté dans \`.storage/core.config_entries\`. Seuls \`access_token\`, \`id_token\`, \`refresh_token\` et \`expires_at\` sont sauvegardés.
- **Rafraîchissement anticipé et verrouillé** : un renouvellement Cognito est déclenché 300 s avant expiration sous \`asyncio.Lock\`. Si plusieurs requêtes parallèles reçoivent un HTTP 401, un seul \`REFRESH_TOKEN_AUTH\` est émis grâce au paramètre \`failed_token\`.
- **Décodage HTTP défensif** : les réponses \`204 No Content\`, corps vides ou pages HTML de maintenance lèvent proprement \`DazeCannotConnectError\` sans casser le coordinateur.
- **Encodage d’URL strict** : tous les segments dynamiques (e-mail, UID réseau, numéros de série) sont encodés via \`quote(..., safe="")\`.

---

## 11. Développement, tests et validation HACS / hassfest

Commandes utiles en local :
\`\`\`bash
# Installer l'environnement de développement (Python 3.12+)
uv sync

# Vérification syntaxique Python, panneau et carte Lovelace JS
python3 -m py_compile custom_components/daze_home/*.py
node --check custom_components/daze_home/frontend/daze-home-panel.js
node --check custom_components/daze_home/frontend/daze-home-card.js

# Linter et tests
uv run ruff check custom_components/daze_home
uv run python -m pytest tests/ -q
\`\`\`

Le workflow GitHub Actions \`.github/workflows/validate.yml\` exécute automatiquement :
- \`home-assistant/actions/hassfest\` (ordre strict de \`manifest.json\`, présence de \`strings.json\`, validité des traductions et icônes).
- \`hacs/action\` (catégorie \`integration\`).
- \`pytest\` (\`pytest-homeassistant-custom-component\`) et \`ruff check\` sur \`custom_components/daze_home\` et \`tests/\`.

---

## 12. Dépannage et FAQ

### Le panneau latéral n’apparaît pas après installation
1. Vérifiez que l’option **Activer le panneau latéral** (\`show_dashboard\`) est cochée dans les options de **Daze Home**.
2. Videz le cache du navigateur (\`Ctrl+Shift+R\`) et redémarrez Home Assistant.

### « Aucune entité Daze compatible détectée »
Le panneau recherche les entités appartenant au domaine \`daze_home\`. Vérifiez que l’intégration est bien configurée et active dans **Paramètres → Appareils et services**.

### La commande « Démarrer la charge » ne reprend pas une charge en pause
C’est un comportement natif de la Dazebox : utilisez le bouton **Reprendre la charge** ou l’interrupteur **Charge** (\`switch.turn_on\`).

### Erreur de connexion ou demande de ré-authentification fréquente
Vérifiez la stabilité réseau vers \`cognito-idp.eu-central-1.amazonaws.com\` et \`webapi.dazeservice.com\`. Vous pouvez augmenter \`scan_interval\` (ex. \`90\` ou \`120\` s) dans les options pour limiter les requêtes cloud.

### Des clés techniques (\`tariff_currency\`, \`tariff_hp_price\`) apparaissent dans les options après mise à jour
Home Assistant met en cache les fichiers \`translations/*.json\` côté serveur et navigateur. Effectuez un **redémarrage complet** de Home Assistant puis un rechargement forcé du navigateur (\`Ctrl+F5\` / \`Cmd+Shift+R\`) pour afficher les libellés et descriptions en français.

---

## 13. Journal des modifications

### v1.3.17 — Persistance du Simulateur, libellés Pause/Reprise et illustrations complètes
- **Persistance du Simulateur (\`panel.py\`, \`daze-home-panel.js\`)** : ajout de la commande WebSocket \`daze_home/dashboard_save_simulator\` et sauvegarde des réglages du simulateur (\`tariff\`, \`by_charger\`, \`selected_ids\`) sur disque dans \`.storage/daze_home.simulator_config\` (via \`Store\`), avec restauration automatique après redémarrage de Home Assistant.
- **Libellés Pause / Reprise fidèles à l’API (\`strings.json\`, 6 traductions, \`switch.py\`, \`daze-home-panel.js\`, \`daze-home-card.js\`)** : la commande \`stopcharge\` mettant la session en pause sans la fermer, le bouton \`stop_charge\` est renommé **« Mettre la charge en pause »** (FR et équivalents dans les 6 langues) et l’interrupteur \`charging\` devient **« Charge (pause / reprise) »**, y compris dans les messages d’erreur (\`switch.py\`), sans modifier aucune clé interne (\`stop_charge\`, \`charging\`), \`unique_id\`, \`entity_id\` ni appel API.
- **Illustrations (\`README.md\`, \`DOCUMENTATION.md\`, \`docs/screenshots/\`)** : ajout de la capture du **Simulateur** dans le README et enrichissement de la documentation avec une illustration pour chaque paramétrage et vue (Aperçu, Historique, Simulateur, Diagnostics/Informations, Carte Lovelace recto/verso, Éditeur visuel, Options générales, Tarification HP/HC et EDF Tempo).
- **Tests (\`tests/test_tariff_and_panel.py\`)** : ajout de tests couvrant la persistance du simulateur au redémarrage, la validation/sécurité de \`daze_home/dashboard_save_simulator\` et la cohérence des libellés Pause/Reprise dans tous les fichiers de traduction.

### v1.3.16 — Correction de la continuité du secours HP dans le Simulateur
- **Simulateur (\`daze-home-panel.js\`)** : en mode **HC + départ assuré**, les créneaux de **secours HP** sont désormais alloués dans la continuité directe de la fin des heures creuses (puis juste avant les HC si nécessaire), supprimant les trous à \`0 A\` entre la fin des HC et le secours HP (ex. \`06h30–07h00\`).

### v1.3.15 — Simulateur affiné, rendement auto depuis l’historique et conformité ruff
- **Simulateur (\`daze-home-panel.js\`)** : suppression des curseurs **Courant HC** et **Courant secours HP** ; passage de **Rendement charge** en lecture seule, démarrant à **100 %** sans session enregistrée puis estimé dynamiquement à partir de l’historique Recorder de chaque borne (chargé automatiquement à l’ouverture de l’onglet).
- **Modes de charge réactifs (\`daze-home-panel.js\`)** : les modes **HC uniquement**, **HC + départ assuré**, **Immédiat** et **En pause (0 A)** mettent désormais à jour l’ensemble des bornes sélectionnées, l’état des réglages (figés et à \`0 A / 0 kWh\` en pause, départ optionnel avec fin estimée en immédiat, échéance mise en avant en HC + départ assuré) et la barre de **niveau atteint**.
- **Qualité code (\`panel.py\`)** : reformatage de 4 lignes Tempo pour respecter la limite \`E501\` (100 caractères) de \`ruff\`.

### v1.3.14 — Onglet Simulateur multi-bornes, courant réseau dans Aperçu et courbes 30 min réelles
- **Nouvel onglet \`Simulateur\` (\`daze-home-panel.js\`, \`panel.py\`)** : ajout juste après **Historique** d’un simulateur inspiré du planificateur \`Daze-OCPP-Studio\` — frise interactive 24 h (cliquer-glisser pour les HC), 4 modes de charge (\`HC uniquement\`, \`HC + départ assuré\`, \`Immédiat\`, \`En pause\`), modes **HP/HC**, **Fixe** et **EDF Tempo** (Bleu/Blanc/Rouge + autorisation HP Rouge), gestion **multi-bornes** avec profils individuels et vue globale **Tout le parc**, libellés **Batterie** (curseurs **Batterie actuelle** / **Batterie cible** au pas de **1 %**), et tarifs simulés pré-remplis depuis \`tariff_config\` dans \`panel.py\` (tout en restant modifiables).
- **Courbes de puissance sur 30 min réelles (\`daze-home-panel.js\`, \`daze-home-card.js\`, \`panel.py\`)** : suppression du plafonnement prématuré (\`.slice(-360)\` sur les événements de toutes les entités), échantillonnage intelligent, axe horizontal proportionnel au temps réel sur \`[maintenant - 30 min, maintenant]\` et préchargement automatique des 30 dernières minutes depuis le Recorder Home Assistant (\`history/history_during_period\` via l’\`entity_id\` de puissance exposé par \`panel.py\`).
- **Courant réseau dans l’onglet \`Aperçu\` (\`daze-home-panel.js\`)** : ajout de la ligne **Courant réseau** (\`L1 / L2 / L3 A\`) dans le bloc **Phases** de l’onglet **Aperçu**, identique à l’affichage de l’onglet **Diagnostics**.

### v1.3.13 — Notices de copyright MIT, crédits et instructions HACS
- **\`LICENSE\`** : ajout des notices de copyright MIT originales de \`rdndnl/ha-daze\` (Daniele Arduini) et \`fabiovit/daze-dashboard\` (Fabio Vittori).
- **\`README.md\` & \`DOCUMENTATION.md\`** : ajout de la section **Crédits** vers les deux dépôts sources et mise à jour de l’installation HACS (recherche directe **Daze Home**, avec \`https://github.com/4ntec44/DazeHA-Custom\` en dépôt personnalisé de repli).

### v1.3.12 — Centrage de la jauge du parc sur le panneau latéral
- **\`daze-home-panel.js\`** : encapsulation de \`.charger-card\` dans \`.charger-card-wrap\` pour que la requête CSS \`@container (min-width: 600px)\` s’applique bien à la carte elle-même et centre parfaitement la jauge entre les deux colonnes latérales symétriques.

### v1.3.11 — Jauge circulaire, courbe 30 min Lovelace & conformité Marketplace
- **\`daze-home-panel.js\`** : remplacement de la barre horizontale de puissance par une jauge circulaire SVG dimensionnée sur toute la hauteur des cartes du parc (modes 1 borne et multi-bornes) et graphique de puissance étendu aux 30 dernières minutes.
- **\`daze-home-card.js\`** : remplacement de la barre de puissance par une jauge circulaire SVG accompagnée de la courbe de puissance des 30 dernières minutes juste en dessous (avec option \`show_chart\` dans l’éditeur visuel).
- **\`manifest.json\` & \`README.md\`** : ajout de \`"connectivity": ["cloud"]\` pour la validation Home Assistant Marketplace, ajout du badge officiel d’ouverture dans le Marketplace et mise à jour des captures d’écran fictives.

### v1.3.10 — Compatibilité Home Assistant 2027.12 (\`DeviceInfo\` dataclass)
- **\`entity.py\`** : transmission de \`via_device_id\` (ou \`via_device\` sur les versions antérieures) directement au constructeur de \`DeviceInfo\` dans \`evse_device_info()\` et \`socket_device_info()\`, afin de supprimer l’affectation par clé \`info["via_device_id"]\` dépréciée dans Home Assistant \`2027.12.0\`.

### v1.3.9 — Compatibilité Home Assistant 2027.8 (\`device_registry\`)
- **\`sensor.py\`** : remplacement de l’appel déprécié \`DeviceRegistry.async_get_device()\` (supprimé dans Home Assistant \`2027.8.0\`) par une recherche scopée sur l’entrée de configuration via \`dr.async_entries_for_config_entry(dev_reg, self._entry.entry_id)\`.
- **Tests (\`tests/ha_compat.py\` & \`tests/test_ha_integration_real.py\`)** : ajout de \`async_entries_for_config_entry\` au registre simulé et corrections de compatibilité CI \`pytest-homeassistant-custom-component\` (jetons WebSocket, fuseau UTC, \`MockUser\`, \`FakeConfigEntry\`, \`async_write_ha_state\`).

### v1.3.8 — Prix du kWh en temps réel sur le tableau de bord et la carte Lovelace
- **\`daze-home-panel.js\`** : affichage permanent du prix en temps réel du kWh (à 4 décimales) dans l’aperçu principal, aussi bien en mode une seule borne qu’en multi-bornes et même si les statistiques de session sont masquées, avec alignement à 4 décimales sur la barre de synthèse du parc et étiquettes traduites (API, Fixe, HP/HC, couleurs Tempo) dans les 6 langues.
- **\`daze-home-card.js\`** : ajout d’un bandeau dédié affichant le prix en temps réel du kWh (à 4 décimales) et le mode/période tarifaire actif directement sur le recto de la carte Lovelace, y compris en mode compact, avec traductions complètes dans les 6 langues.

### v1.3.7 — Veille switch propre, nom du tarif, persistance Tempo et coûts historiques figés
- **\`switch.py\`** : lorsque la borne est en veille (\`evse_state == 1\`) sans session ouverte ni puissance active et sans commande connue, l’interrupteur affiche \`off\` (\`False\`) au lieu de \`unknown\`, tout en conservant \`None\` (\`unknown\`) en cas de doute réel.
- **\`sensor.py\`** : désactivation par défaut de \`session_energy_remote\` (\`entity_registry_enabled_default=False\`) pour éviter l’entité \`unknown\` en double à côté de \`session_energy\` ; suppression automatique du préfixe répété « Tarif Tarif énergie » lorsque l’appareil réseau est déjà nommé « Tarif » ; ajout de \`RestoreEntity\` sur \`DazeNetworkTariffSensor\` pour restaurer la couleur Tempo au redémarrage.
- **\`tariff.py\` & \`__init__.py\`** : persistance de la couleur Tempo journalière (\`06:00 → 06:00\`) dans \`.storage/daze_home.tempo_colors\` via \`Store\` (jusqu’à 90 jours) chargée au démarrage et sauvegardée au déchargement.
- **\`panel.py\`** : \`calculate_session_cost\` privilégie systématiquement les états historiques du tarif enregistrés au moment de la recharge, afin que les changements ultérieurs de réglage tarifaire ne modifient plus le coût des anciennes sessions.
- **Tests & CI** : ajout de \`tests/conftest.py\` et \`tests/test_ha_integration_real.py\` s’appuyant sur \`pytest-homeassistant-custom-component\` (registres d’entités/appareils, permissions utilisateurs, WebSockets, \`OptionsFlow\` et persistance \`Store\`) et ajout du job \`pytest\` + \`ruff\` dans \`.github/workflows/validate.yml\`.

### v1.3.6 — Entités horaires Home Assistant et 2e plage HC pour HP/HC et Tempo EDF
- **\`config_flow.py\` & traductions (6 langues)** : ajout des sélecteurs d’entités Home Assistant optionnels (\`input_datetime\`, \`time\`, \`sensor\`) pour le début et la fin des plages Heures Creuses (\`tariff_hc_start_entity\`, \`tariff_hc_end_entity\`, \`tariff_hc2_start_entity\`, \`tariff_hc2_end_entity\`) et activation de la 2e plage HC optionnelle aussi bien en mode **EDF Tempo** qu’en mode **Heures Pleines / Heures Creuses**.
- **\`tariff.py\`, \`sensor.py\` & \`panel.py\`** : résolution prioritaire de l’horaire depuis l’entité Home Assistant sélectionnée avec repli automatique sur la saisie manuelle si l’entité est \`unknown\` ou \`unavailable\` ; abonnement dynamique de \`DazeNetworkTariffSensor\` aux changements de ces entités horaires avec reprogrammation immédiate des déclencheurs quotidiens, et prise en compte dans le calcul des coûts par tranche horaire (\`calculate_session_cost\`).

### v1.3.5 — Fiabilité, sécurité WebSocket, tarification par tranche, Tempo 6 h–6 h et ajout dynamique
- **\`switch.py\` & automatisations** : \`DazeChargingSwitch.is_on\` renvoie \`None\` (\`unknown\`) lorsque \`available_charge_command\` est inconnu au lieu de \`False\` ; exemples d’automatisation (dont l’arrêt à 06h30) adaptés avec \`condition: not\` sur \`state: "off"\`.
- **\`api.py\`** : limitation des nouvelles tentatives après timeout aux requêtes \`GET\` uniquement (aucun rejeu sur \`POST\`), et levée de \`DazeCannotConnectError\` sur HTTP \`404\` lors d’un \`POST\`.
- **\`panel.py\` & \`daze-home-card.js\`** : vérification des droits \`POLICY_CONTROL\` sur l’entité cible (\`ERR_UNAUTHORIZED\`) et transmission de \`connection.context(msg)\` dans \`websocket_action\`; calcul du coût des sessions **par tranche horaire** (\`calculate_session_cost\`); échappement HTML complet de \`c.name\` via \`_esc()\` dans l’éditeur de carte.
- **\`sensor.py\`** : passage de \`session_energy\` et \`session_energy_remote\` à \`SensorStateClass.TOTAL_INCREASING\` (sans \`last_reset\`) pour éviter les valeurs négatives dans le tableau Énergie, et import de \`Any\`.
- **\`tariff.py\`** : gestion de la journée EDF Tempo de \`06:00\` à \`06:00\` (conservation de la couleur de la veille entre \`00:00\` et \`05:59\`) et suppression des imports inutilisés.
- **\`entity.py\`, plateformes & \`hacs.json\`** : création hiérarchique préalable des appareils parents puis liaison par \`via_device_id\`, ajout dynamique des entités de nouvelles bornes sans rechargement, et relèvement de la version minimale Home Assistant à \`2026.8.0\`.
- **\`__init__.py\`, \`coordinator.py\` & \`manifest.json\`** : passage de \`config_entry=entry\` à \`DazeCoordinator\`, filtrage de \`_async_update_listener\` lors du simple renouvellement des jetons, liens publics mis à jour vers \`4ntec44/DazeHA-Custom\` et ajout d’une suite de tests avec API Daze simulée (\`tests/\`).

### v1.3.4 — Menu Home Assistant rétabli en vue mobile
- Ajout du bouton menu hamburger natif (\`hass-toggle-menu\`) dans l’en-tête du panneau \`daze-home-panel.js\` en vue mobile / écran étroit (\`narrow\`, \`max-width: 870px\`) ou lorsque la barre latérale est masquée (\`dockedSidebar === "always_hidden"\`), permettant de rouvrir le tiroir Home Assistant et de changer de tableau de bord depuis un smartphone ou l’application Companion.
- Adaptation de la barre d’en-tête mobile (\`env(safe-area-inset-top)\` et défilement horizontal des onglets sur petits écrans).

### v1.3.3 — Libellés conviviaux, aides contextuelles et sélecteurs enrichis
- Ajout des descriptions d’aide (\`data_description\`) sur l’ensemble des champs des 4 étapes d’options (\`init\`, \`tariff_fixed\`, \`tariff_tou\`, \`tariff_tempo\`) dans les 6 langues (\`fr\`, \`en\`, \`it\`, \`es\`, \`zh-Hans\`, \`ja\`).
- Amélioration des sélecteurs dans \`config_flow.py\` : affichage explicite de \`/kWh\` dans les champs de prix, libellés de devises enrichis (\`EUR (€)\`, \`GBP (£)\`, etc.) et sélecteurs traduits pour le thème et la langue du panneau.

### v1.3.2 — Correctif sélecteur numérique de prix (\`config_flow\`)
- Correction de l’import de \`config_flow.py\` sous Home Assistant (\`probatio\` / \`NumberSelector\`) en remplaçant \`step=0.0001\` par \`step="any"\` sur \`PRICE_SELECTOR\`, permettant la saisie libre des prix à 4 décimales sans erreur de validation.

### v1.3.1 — Tarification personnalisée (Fixe, Heures Pleines / Creuses et EDF Tempo)
- Ajout du module \`tariff.py\` et d’un assistant d’options multi-étapes dans \`config_flow.py\` pour remplacer le tarif cloud API (\`sensor.*_tariff\` / \`reseau_tarif_energie\`) par un tarif personnalisé : **Fixe**, **Heures Pleines / Heures Creuses (HP/HC)** avec 1 ou 2 plages horaires configurables (dont passage à minuit) ou **EDF Tempo** (6 tarifs Bleu/Blanc/Rouge × HC/HP, horaires HC et entité Home Assistant de couleur du jour optionnelle).
- Mise à jour instantanée de \`DazeNetworkTariffSensor\` aux heures exactes de transition HP/HC (\`async_track_time_change\`), sur changement d’entité Tempo (\`async_track_state_change_event\`) et dès la validation des options sans recharger l’intégration.
- Prise en compte du tarif personnalisé dans les coûts estimés du panneau latéral, de l’historique \`daze_home/dashboard_history\` et de la carte Lovelace \`custom:daze-home-card\`, avec traductions complètes dans les 6 langues.

### v1.3.0 — Carte Lovelace recto-verso (historique des sessions et coûts)
- Ajout d'un lien **Historique** sur la carte \`custom:daze-home-card\` basculant vers une face **Verso** dédiée aux sessions et aux coûts (avec bouton **Retour** vers le recto).
- Affichage au verso des KPI par borne (**Sessions**, **Énergie totale**, **Coût total**), du filtre temporel **7 j / 30 j / 90 j** et du détail par session (date, durée, utilisateur, kWh et coût estimé via \`daze_home/dashboard_history\`).
- Ajout de l'option \`show_history\` dans l'éditeur visuel \`<daze-home-card-editor>\` et traduction dans les 6 langues.

### v1.2.0 — Carte Lovelace native (\`custom:daze-home-card\`)
- Ajout de la carte Lovelace personnalisée \`custom:daze-home-card\` (\`frontend/daze-home-card.js\`) enregistrée automatiquement dans Home Assistant via \`add_extra_js_url\`, même si le panneau latéral est désactivé.
- Éditeur visuel intégré (\`<daze-home-card-editor>\`) avec sélecteur de borne (\`auto\` multi-bornes ou borne dédiée), titre, langue (6 langues) et options \`compact\`, \`show_controls\`, \`show_phases\`.
- Affichage temps réel de la puissance, barre de limite, énergie de session, durée, coût estimé, courant réseau, détail des phases L1/L2/L3, températures, erreur système et boutons **Démarrer / Reprendre / Arrêter**.

### v1.1.0 — Tableau de bord moderne, multi-bornes, historique et pack d’icônes complet
- Refonte complète du panneau latéral **Daze Home** (\`daze-home-panel.js\`) au design moderne, unifié sous la marque **Daze Home**.
- Support **multi-bornes** temps réel (découverte via \`device_registry\` dans \`entity_map.py\`, vue parc, totaux agrégés et commandes ciblées par \`charger_id\`).
- Ajout de l’**historique des sessions de charge** via Recorder (\`daze_home/dashboard_history\`, périodes 7/30/90 j, filtres et recherche).
- Pack complet des **8 icônes/logos RGBA** dans \`brand/\` (versions claires et sombres + \`@2x\`) et exposition statique \`/daze_home_static/brand/\`.

### v1.0.0 — Premier déploiement officiel
- Domaine indépendant \`daze_home\` (**Daze Home**) prêt pour HACS et conforme \`hassfest\`.
- Correctifs complets de sécurité, concurrence Cognito (\`asyncio.Lock\`), migration \`VERSION = 2\`, tolérance aux pannes partielles du coordinateur, \`entry.runtime_data\` et \`OptionsFlow\` moderne.
- Ajout des 9 \`binary_sensor\` natifs, de \`session_energy_remote\` et de l’unité dynamique sur le tarif réseau.
- Intégration directe du tableau de bord latéral multilingue (WebSocket \`daze_home/dashboard_*\`, \`daze-home-panel.js\`).
- Traductions complètes en **6 langues** : \`fr\`, \`en\`, \`it\`, \`es\`, \`zh-Hans\`, \`ja\`.
- Documentation complète (\`README.md\` et \`DOCUMENTATION.md\`).
`,
  },
  {
    id: 'LICENSE',
    path: 'LICENSE',
    language: 'toml',
    status: 'added',
    summary: 'Licence MIT standard à la racine du dépôt.',
    content: `MIT License

Copyright (c) 2026 Contributors to Daze Home Home Assistant integration
Copyright (c) 2026 Daniele Arduini
Copyright (c) 2026 Fabio Vittori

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
      - uses: actions/checkout@v6
      - uses: home-assistant/actions/hassfest@master

  hacs:
    name: HACS validation
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: hacs/action@main
        with:
          category: integration

  tests:
    name: Pytest (pytest-homeassistant-custom-component) & Ruff
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-python@v6
        with:
          python-version: "3.13"
      - name: Install dependencies
        run: |
          python -m pip install --upgrade pip
          python -m pip install pytest pytest-asyncio pytest-homeassistant-custom-component ruff
      - name: Lint with ruff
        run: ruff check custom_components/daze_home tests/
      - name: Run test suite
        run: pytest tests/ -v
`,
  },
];
