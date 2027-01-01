# Daze Home — Home Assistant Integration

[![hacs_badge](https://img.shields.io/badge/HACS-Custom-orange.svg)](https://github.com/hacs/integration)
[![Version](https://img.shields.io/badge/Version-1.3.17-0F766E.svg)](DOCUMENTATION.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=4ntec44&repository=DazeHA-Custom&category=integration)

**Langue / Language :** [**Français**](#fr) · [**English**](#en)

---

<a id="fr"></a>

## Version française

> [🇬🇧 Switch to English version](#en)

Intégration personnalisée Home Assistant (**domaine : `daze_home`**) permettant de superviser et piloter les bornes de recharge de véhicule électrique **DAZE Dazebox Home** avec tarification personnalisée, tableau de bord latéral intégré et carte Lovelace native, entièrement configurables sans YAML.

> Projet non officiel. Cette intégration n'est ni affiliée à, ni approuvée ou prise en charge par Daze. Elle a été conçue par rétro-ingénierie du trafic réseau du portail web public, Daze ne proposant pas d'API publique. Son fonctionnement pourrait être interrompu sans préavis si Daze venait à modifier son backend.

### Captures d’écran

> Toutes les données affichées ci-dessous (sites, bornes, puissances, sessions, conducteurs, entités et tarifs) sont **purement fictives** et fournies uniquement à titre d’illustration.

#### Panneau latéral — Vue Bornes (temps réel & multi-bornes)
![Tableau de bord Daze Home — Vue Bornes](docs/screenshots/dashboard-overview.jpg)

#### Panneau latéral — Historique des sessions et coûts
![Tableau de bord Daze Home — Historique des sessions](docs/screenshots/dashboard-history.jpg)

#### Panneau latéral — Simulateur multi-bornes (HC/HP, Fixe & EDF Tempo)
![Tableau de bord Daze Home — Simulateur multi-bornes](docs/screenshots/dashboard-simulator.jpg)

#### Carte Lovelace native recto-verso (`custom:daze-home-card`)
![Carte Lovelace Daze Home — Recto et Verso](docs/screenshots/lovelace-card.jpg)

#### Paramétrage — Options générales de l’intégration
![Options générales Daze Home](docs/screenshots/settings-general.jpg)

#### Paramétrage — Tarification EDF Tempo et plages Heures Creuses
![Paramétrage tarifaire Tempo EDF Daze Home](docs/screenshots/settings-tariff-tempo.jpg)

### Fonctionnalités

#### Pilotage intelligent de la charge
- **Interrupteur de charge (`switch`) — « Charge (pause / reprise) »** qui choisit automatiquement entre démarrage (`startcharge`) et reprise (`playcharge`) selon l’état réel de la session, et met la session en pause (`stopcharge`) sans la fermer.
- **Boutons de commande unitaires (`button`)** : démarrer, reprendre et **mettre la charge en pause** (`stop_charge`).
- **État optimiste fiable** avec expiration planifiée (`async_call_later`) pour masquer la latence cloud (10–16 s) sans jamais figer l’interface.
- **Erreurs explicites** dans Home Assistant et les automatisations (`HomeAssistantError`).

#### Tarification personnalisée (API, Fixe, HP/HC, EDF Tempo)
Remplacez à tout moment le tarif issu de l’API cloud Daze sur le capteur réseau (`tariff` / `reseau_tarif_energie`) directement depuis **Configurer** :
- **Tarif API Daze** : tarif automatique remonté par le cloud Daze (comportement par défaut).
- **Tarif fixe manuel** : saisie directe du prix au kWh et de la devise (`EUR`, `CHF`, `GBP`, `USD`, `JPY`, `CNY`).
- **Heures Pleines / Heures Creuses (HP / HC)** : prix HP et HC distincts avec plage horaire principale (supporte le passage à minuit, ex. `22:00` → `06:00`) et seconde plage HC optionnelle (ex. `12:30` → `14:30`). Chaque horaire de début et de fin peut être saisi manuellement **ou lié à une entité Home Assistant** (`input_datetime`, `time`, `sensor`) pour centraliser vos plages horaires entre intégration, automatisations et scripts.
- **Tarif EDF Tempo** : saisie des 6 tarifs (**Bleu HC/HP**, **Blanc HC/HP**, **Rouge HC/HP**), plages HC 1 et 2 configurables manuellement ou via des entités Home Assistant, liaison optionnelle à une entité de couleur du jour (ex. intégration RTE Tempo) avec respect de la journée Tempo **06:00 → 06:00** (couleur de la veille conservée entre `00:00` et `05:59`) et couleur par défaut de repli.
- **Basculement automatique à l’heure exacte & persistance** : l’entité tarif se met à jour en temps réel à chaque transition HP/HC, changement d’entité horaire ou changement de couleur Tempo ; la couleur Tempo de la journée (`06:00 → 06:00`) est **persistée sur disque (`.storage/daze_home.tempo_colors`)** et restaurée après redémarrage, et les coûts de l’historique sont calculés **par tranche horaire** tout au long de la session sans recalculer les sessions passées après modification des réglages.

#### Télémétrie complète et capteurs binaires
- **Par prise** : puissance instantanée (W), énergie de session (`lastEnergy` et `deliveredEnergyAsWattHour` en kWh, cette dernière étant désactivée par défaut pour éviter les doublons `unknown`), courants et tensions par phase (L1, et L2/L3 en triphasé), courant max., températures carte et boîtier, ventilateur, statut, état EVSE, code d’erreur système, commande autorisée, ID, début, durée et utilisateur de session.
- **Par borne** : SSID Wi-Fi, versions logicielle et firmware, courant réseau par phase (L1/L2/L3).
- **Par site (réseau)** : tarif énergétique avec unité dynamique (ex. `EUR/kWh`), piloté par l’API ou par la tarification personnalisée configurée (sans répétition « Tarif Tarif énergie » si l’appareil est nommé « Tarif »).
- **9 capteurs binaires natifs (`binary_sensor`)** : charge en cours, charge en pause, pause programmée, pause tarif intelligent, problème détecté, connectivité borne, mode éco / solaire, délestage dynamique (DPM) et installation photovoltaïque.

#### Tableau de bord latéral moderne, multi-bornes et historique
- **Panneau dédié dans la barre latérale** (`Daze Home`), embarqué directement dans l’intégration sans second composant à installer.
- **Vue multi-bornes** : supervisez et pilotez plusieurs Dazebox Home sur le même écran (puissance agrégée, bornes actives, commandes **Démarrer / Reprendre / Mettre en pause** par borne).
- **Historique des sessions** : consultation des recharges sur 7, 30 ou 90 jours reconstruites depuis le Recorder Home Assistant (filtre par borne, recherche, énergie totale, coût estimé et durée moyenne).
- **Cinq vues** : Aperçu (jauge SVG, courbe 30 min préchargée depuis le Recorder, phases L1/L2/L3 et courant réseau), Historique, **Simulateur** multi-bornes (durée et coût selon frise 24 h HC/HP, tarifs réels pré-remplis, modes HP/HC / Fixe / EDF Tempo, sélection par borne ou tout le parc et **paramètres sauvegardés après redémarrage** dans `.storage/daze_home.simulator_config`), Diagnostics avancés et Informations.
- **Icônes locales complètes** : pack `brand/` light et dark (`icon`, `dark_icon`, `logo`, `dark_logo` + `@2x`) pour Home Assistant 2026.3+.
- **Thème adaptable** (auto, clair, sombre) et préférences modifiables directement dans **Options**, sans YAML.

#### Carte Lovelace native recto-verso (`custom:daze-home-card`)
- **Enregistrement automatique** dans Lovelace via `add_extra_js_url` : aucun ajout manuel de ressource requis.
- **Éditeur visuel intégré** (`<daze-home-card-editor>`) pour choisir le titre, la borne cible (`auto` avec sélecteur multi-bornes intégré ou borne dédiée), la langue et les options d’affichage (`compact`, `show_controls`, `show_chart`, `show_phases`, `show_history`).
- **Recto (pilotage et temps réel)** : jauge circulaire SVG de puissance, courbe temps réel sur 30 min réelles (préchargée depuis le Recorder), énergie de session, durée, coût estimé, courant réseau, phases L1/L2/L3, températures, erreur système et boutons **Démarrer / Reprendre / Mettre en pause**.
- **Verso (historique des sessions et coûts)** : bascule directe depuis le lien **Historique** avec sélecteur 7 / 30 / 90 jours, totaux (nombre de sessions, énergie kWh et coût total) et détail des recharges.

#### Multilingue (6 langues)
Interface Home Assistant **et** tableau de bord intégralement traduits avec détection automatique :
**Français (`fr`)**, **Anglais (`en`)**, **Italien (`it`)**, **Espagnol (`es`)**, **Chinois simplifié (`zh-Hans` / `zh`)** et **Japonais (`ja`)**.

#### Sécurité et fiabilité
- **Aucun mot de passe stocké en clair** : seuls les jetons de session Cognito sont conservés (migration automatique v1 → v2 et flux `reauth` intégré).
- **Rafraîchissement de token protégé** par verrou `asyncio.Lock`, déduplication en cas d’appels concurrents et sans rechargement intempestif des options.
- **Commandes fiables et sécurisées** : aucune nouvelle tentative sur les requêtes `POST` en timeout, erreur explicite sur HTTP 404, contrôle des permissions `POLICY_CONTROL` et contexte utilisateur propagé depuis le panneau.
- **Tolérance aux pannes partielles** : un timeout isolé sur une prise conserve les dernières valeurs connues, les nouvelles bornes ajoutées sur le compte sont découvertes dynamiquement sans rechargement, et l’interrupteur affiche « éteint » en veille propre tout en renvoyant `unknown` (`None`) uniquement en cas de doute réel.
- **Architecture moderne** : `entry.runtime_data`, `config_entry=entry` sur le coordinateur, `via_device_id`, `OptionsFlow` compatible Home Assistant 2026.8+, décodage JSON défensif et encodage strict des URL.
- **Domaine indépendant `daze_home`** : installable proprement sans conflit avec d’autres intégrations.

### Installation rapide

#### Via HACS
1. Ouvrez **HACS** et recherchez **Daze Home** dans le catalogue par défaut.
2. Cliquez sur **Télécharger**, puis redémarrez Home Assistant.

> **Dépôt personnalisé (repli avant ajout au catalogue par défaut)** : dans **HACS** → menu `⋮` → **Dépôts personnalisés**, ajoutez `https://github.com/4ntec44/DazeHA-Custom` avec la catégorie **Intégration**, puis recherchez et installez **Daze Home**.

#### Manuelle
1. Copiez `custom_components/daze_home` dans `/config/custom_components/daze_home`.
2. Redémarrez Home Assistant.

#### Configuration
**Paramètres → Appareils et services → Ajouter une intégration → Daze Home**, puis renseignez vos identifiants `webportal.dazeservice.com`.

### Prérequis
- **Home Assistant** `2026.8.0` ou supérieur (Python `>= 3.12`, requis pour `via_device_id`).
- Un compte DAZE actif (`webportal.dazeservice.com`).

### Documentation complète
Consultez [**DOCUMENTATION.md**](DOCUMENTATION.md) pour la référence exhaustive des entités, les options de configuration, les API WebSocket du panneau, les subtilités de la Dazebox Home, les automatisations YAML et le guide de dépannage.

### Crédits
Ce projet s’appuie sur deux projets open source sous licence MIT :
- [**rdndnl/ha-daze**](https://github.com/rdndnl/ha-daze) — Daniele Arduini (`auth.py`, `models.py`, `sensor.py`, `api.py`, `coordinator.py`).
- [**fabiovit/daze-dashboard**](https://github.com/fabiovit/daze-dashboard) — Fabio Vittori (logique de correspondance dans `entity_map.py` et commandes WebSocket dans `panel.py`).

### Licence
Distribué sous licence MIT — voir [LICENSE](LICENSE) (incluant les notices de copyright des projets sources ci-dessus).

---

<a id="en"></a>

## English Version

> [🇫🇷 Passer à la version française](#fr)

Custom Home Assistant integration (**domain: `daze_home`**) to monitor and control **DAZE Dazebox Home** EV chargers with custom electricity tariffs, an embedded sidebar dashboard, and a native Lovelace card — fully configurable from the UI without YAML.

> Unofficial project. This integration is not affiliated with, endorsed by, or supported by Daze. It was built by reverse-engineering the network traffic of the public web portal, as Daze does not offer a public API. It may stop working without notice if Daze changes its backend.

### Screenshots

> All data shown below (sites, chargers, power values, sessions, drivers, entities, and tariffs) is **purely fictional** and provided for illustration purposes only.

#### Sidebar Panel — Chargers Overview (real-time & multi-charger)
![Daze Home Dashboard — Chargers Overview](docs/screenshots/dashboard-overview.jpg)

#### Sidebar Panel — Charging History & Costs
![Daze Home Dashboard — Charging History](docs/screenshots/dashboard-history.jpg)

#### Sidebar Panel — Multi-Charger Simulator (TOU, Fixed & EDF Tempo)
![Daze Home Dashboard — Multi-Charger Simulator](docs/screenshots/dashboard-simulator.jpg)

#### Native Two-Sided Lovelace Card (`custom:daze-home-card`)
![Daze Home Lovelace Card — Front and Back](docs/screenshots/lovelace-card.jpg)

#### Settings — General Integration Options
![Daze Home General Options](docs/screenshots/settings-general.jpg)

#### Settings — EDF Tempo Tariff & Off-Peak Windows
![Daze Home EDF Tempo Tariff Settings](docs/screenshots/settings-tariff-tempo.jpg)

### Features

#### Smart Charging Control
- **Charging switch (`switch`) — "Charging (pause / resume)"** that automatically selects between starting (`startcharge`) and resuming (`playcharge`) based on the actual session state, and pauses the session (`stopcharge`) without closing it.
- **Individual control buttons (`button`)**: start, resume, and **pause charging** (`stop_charge`).
- **Reliable optimistic state** with scheduled expiration (`async_call_later`) to mask cloud latency (10–16 s) without freezing the UI.
- **Explicit errors** surfaced in Home Assistant and automations (`HomeAssistantError`).

#### Custom Tariffs (API, Fixed, TOU Peak/Off-Peak, EDF Tempo)
Override the tariff returned by the Daze cloud API on the network sensor (`tariff` / `reseau_tarif_energie`) anytime from **Configure**:
- **Daze API tariff**: automatic rate retrieved from the Daze cloud (default behavior).
- **Manual fixed tariff**: enter your kWh price and currency (`EUR`, `CHF`, `GBP`, `USD`, `JPY`, `CNY`).
- **Peak / Off-Peak (TOU)**: separate peak and off-peak rates with a main off-peak window (supports midnight rollover, e.g. `22:00` → `06:00`) and an optional second off-peak window (e.g. `12:30` → `14:30`). Each start/end time can be set manually **or linked to a Home Assistant entity** (`input_datetime`, `time`, `sensor`) to share schedules across the integration, automations, and scripts.
- **EDF Tempo tariff**: configure all 6 rates (**Blue Off-Peak/Peak**, **White Off-Peak/Peak**, **Red Off-Peak/Peak**), off-peak windows 1 and 2 manually or via Home Assistant entities, optional binding to a daily color entity (e.g. RTE Tempo integration) respecting the **06:00 → 06:00** Tempo day (previous day's color kept between `00:00` and `05:59`), and a fallback default color.
- **Exact-time switching & persistence**: the tariff entity updates in real time on every peak/off-peak transition, schedule entity change, or Tempo color change; the daily Tempo color (`06:00 → 06:00`) is **persisted to disk (`.storage/daze_home.tempo_colors`)** and restored after restarts, and history costs are calculated **per time slot** across the session without recalculating past sessions when settings change.

#### Full Telemetry & Binary Sensors
- **Per socket**: live power (W), session energy (`lastEnergy` and `deliveredEnergyAsWattHour` in kWh, with the latter disabled by default to avoid `unknown` duplicates), per-phase current and voltage (L1, plus L2/L3 on three-phase), max current, board and case temperatures, fan, status, EVSE state, system error code, authorized command, session ID, start time, duration, and user.
- **Per charger**: Wi-Fi SSID, software and firmware versions, grid current per phase (L1/L2/L3).
- **Per site (network)**: energy tariff with dynamic unit (e.g. `EUR/kWh`), driven by the API or your custom tariff settings (without repeating "Tariff Energy tariff" when the device is named "Tariff").
- **9 native binary sensors (`binary_sensor`)**: charging, paused, scheduled pause, smart tariff pause, problem detected, charger connectivity, eco / solar mode, dynamic load management (DPM), and photovoltaic installation.

#### Modern Multi-Charger Sidebar Dashboard & History
- **Dedicated sidebar panel** (`Daze Home`), bundled directly inside the integration with no second component required.
- **Multi-charger fleet view**: monitor and control multiple Dazebox Home units from a single screen (aggregate power, active chargers, **Start / Resume / Pause** controls per charger).
- **Session history**: browse sessions over 7, 30, or 90 days reconstructed from the Home Assistant Recorder (charger filter, search, total energy, estimated cost, and average duration).
- **Five views**: Overview (SVG gauge, 30-min power chart preloaded from Recorder, L1/L2/L3 phases, and grid current), History, multi-charger **Simulator** (duration and cost from an interactive 24-hour off-peak/peak timeline, prefilled real tariffs, TOU / Fixed / EDF Tempo modes, per-charger or whole-fleet selection, and **settings persisted across restarts** in `.storage/daze_home.simulator_config`), Diagnostics, and Information.
- **Complete local icons**: `brand/` light and dark pack (`icon`, `dark_icon`, `logo`, `dark_logo` + `@2x`) for Home Assistant 2026.3+.
- **Adaptive theme** (auto, light, dark) and preferences editable directly in **Options**, without YAML.

#### Native Two-Sided Lovelace Card (`custom:daze-home-card`)
- **Automatic registration** in Lovelace via `add_extra_js_url`: no manual resource setup needed.
- **Built-in visual editor** (`<daze-home-card-editor>`) to configure the title, target charger (`auto` with built-in multi-charger selector or a specific charger), language, and display toggles (`compact`, `show_controls`, `show_chart`, `show_phases`, `show_history`).
- **Front (live control)**: SVG circular power gauge, real 30-minute power chart (preloaded from Recorder), session energy, duration, estimated cost, grid current, L1/L2/L3 phases, temperatures, system error, and **Start / Resume / Pause** buttons.
- **Back (history & costs)**: flip directly from the **History** link with 7 / 30 / 90-day range selector, totals (session count, energy kWh, and total cost), and per-session breakdown.

#### Multilingual (6 Languages)
Both the Home Assistant UI **and** the sidebar dashboard are fully translated with automatic detection:
**French (`fr`)**, **English (`en`)**, **Italian (`it`)**, **Spanish (`es`)**, **Simplified Chinese (`zh-Hans` / `zh`)**, and **Japanese (`ja`)**.

#### Security & Reliability
- **No plaintext passwords stored**: only Cognito session tokens are saved (automatic v1 → v2 migration and built-in `reauth` flow).
- **Protected token refresh** with `asyncio.Lock`, concurrent request deduplication, and no unnecessary option reloads.
- **Safe & reliable commands**: no retries on `POST` timeouts, explicit error on HTTP 404, `POLICY_CONTROL` permission checks, and user context propagation from the panel.
- **Partial fault tolerance**: an isolated timeout on a socket keeps the last known values, newly added chargers are discovered dynamically without reload, and the switch cleanly reports `off` in standby while returning `unknown` (`None`) only when genuinely uncertain.
- **Modern architecture**: `entry.runtime_data`, `config_entry=entry` on the coordinator, `via_device_id`, Home Assistant 2026.8+ compatible `OptionsFlow`, defensive JSON decoding, and strict URL encoding.
- **Independent `daze_home` domain**: installs cleanly without conflicting with other integrations.

### Quick Installation

#### Via HACS
1. Open **HACS** and search for **Daze Home** in the default catalog.
2. Click **Download**, then restart Home Assistant.

> **Custom repository (fallback before default catalog listing)**: in **HACS** → `⋮` menu → **Custom repositories**, add `https://github.com/4ntec44/DazeHA-Custom` with category **Integration**, then search for and install **Daze Home**.

#### Manual
1. Copy `custom_components/daze_home` into `/config/custom_components/daze_home`.
2. Restart Home Assistant.

#### Configuration
Go to **Settings → Devices & Services → Add Integration → Daze Home**, then enter your `webportal.dazeservice.com` credentials.

### Requirements
- **Home Assistant** `2026.8.0` or newer (Python `>= 3.12`, required for `via_device_id`).
- An active DAZE account (`webportal.dazeservice.com`).

### Full Documentation
See [**DOCUMENTATION.md**](DOCUMENTATION.md) for the complete entity reference, configuration options, panel WebSocket APIs, Dazebox Home specifics, YAML automations, and troubleshooting guide.

### Credits
This project builds on two MIT-licensed open-source projects:
- [**rdndnl/ha-daze**](https://github.com/rdndnl/ha-daze) — Daniele Arduini (`auth.py`, `models.py`, `sensor.py`, `api.py`, `coordinator.py`).
- [**fabiovit/daze-dashboard**](https://github.com/fabiovit/daze-dashboard) — Fabio Vittori (mapping logic in `entity_map.py` and WebSocket commands in `panel.py`).

### License
Distributed under the MIT License — see [LICENSE](LICENSE) (including copyright notices from the upstream projects above).

---

[↑ Français](#fr) · [↑ English](#en)
