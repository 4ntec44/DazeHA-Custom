export type Severity = 'critical' | 'important' | 'enhancement';

export interface AuditFinding {
  id: string;
  title: string;
  file: string;
  lineRange: string;
  severity: Severity;
  category: string;
  summary: string;
  impact: string;
  fixSummary: string;
  beforeCode: string;
  afterCode: string;
  targetFileId: string;
}

export const REPO_META = {
  url: 'https://github.com/4ntec44/DazeHA-Custom',
  domain: 'daze_home',
  versionOriginal: '0.3.1',
  versionProposed: '1.3.10',
  commit: '0a0b179',
  haMinOriginal: '2024.1.0',
  haMinProposed: '2026.8.0',
  pythonOriginal: '>=3.14',
  pythonProposed: '>=3.12',
  testLines: 1471,
  testFiles: 9,
};

export const AUDIT_FINDINGS: AuditFinding[] = [
  {
    id: 'auth-lock',
    title: 'Condition de course lors du renouvellement du token Cognito',
    file: 'custom_components/daze_home/auth.py',
    lineRange: 'L233–L249',
    severity: 'critical',
    category: 'Fiabilité & API',
    summary:
      'DazeCoordinator lance jusqu’à 5 requêtes parallèles via asyncio.gather. DazeAuth.async_get_access_token() et async_refresh() ne possèdent aucun verrou asyncio.Lock.',
    impact:
      'À l’expiration du token (~55 min) ou sur un HTTP 401 simultané, plusieurs requêtes REFRESH_TOKEN_AUTH partent en parallèle : risque de révocation/rotation du refresh token et écritures concurrentes sur la config entry.',
    fixSummary:
      'Ajout d’un asyncio.Lock() avec double vérification de needs_refresh et paramètre failed_token pour éviter tout refresh redondant après un 401 déjà résolu.',
    beforeCode: `async def async_get_access_token(self) -> str:
    if self._tokens is None:
        raise DazeAuthError("async_login/set tokens before requesting an access token")
    if self._tokens.needs_refresh:
        await self.async_refresh()
    return self._tokens.access_token

async def async_refresh(self) -> TokenSet:
    if self._tokens is None:
        raise DazeAuthError("no tokens to refresh")
    self._tokens = await self._strategy.async_refresh(
        self._session, self._tokens.refresh_token
    )
    await self._notify_token_update()
    return self._tokens`,
    afterCode: `async def async_get_access_token(self) -> str:
    if self._tokens is None:
        raise DazeAuthError("async_login/set tokens before requesting an access token")
    if self._tokens.needs_refresh:
        async with self._refresh_lock:
            if self._tokens.needs_refresh:
                await self._async_refresh_unlocked()
    return self._tokens.access_token

async def async_refresh(self, failed_token: str | None = None) -> TokenSet:
    async with self._refresh_lock:
        if self._tokens is None:
            raise DazeAuthError("no tokens to refresh")
        # Si une autre coroutine a déjà renouvelé le token, réutiliser le nouveau
        if failed_token is not None and self._tokens.access_token != failed_token:
            return self._tokens
        return await self._async_refresh_unlocked()`,
    targetFileId: 'auth.py',
  },
  {
    id: 'password-storage',
    title: 'Stockage du mot de passe en clair alors qu’il n’est jamais relu',
    file: 'custom_components/daze_home/config_flow.py',
    lineRange: 'L81–L88, L116–L123',
    severity: 'critical',
    category: 'Sécurité',
    summary:
      'CONF_PASSWORD est persisté en clair dans entry.data (.storage/core.config_entries), mais aucun module ne l’utilise après l’authentification initiale.',
    impact:
      'Exposition inutile des identifiants Daze dans les sauvegardes Home Assistant alors que le refresh_token Cognito suffit et que le flux reauth redemande le mot de passe en cas d’échec.',
    fixSummary:
      'Suppression de CONF_PASSWORD de entry.data et ajout d’une migration automatique VERSION = 1 → 2 dans __init__.py (async_migrate_entry) pour nettoyer les installations existantes.',
    beforeCode: `return self.async_create_entry(
    title=email,
    data={
        CONF_EMAIL: email,
        CONF_PASSWORD: password,
        CONF_TOKEN: tokens.as_dict(),
    },
)`,
    afterCode: `return self.async_create_entry(
    title=email,
    data={
        CONF_EMAIL: email,
        CONF_TOKEN: tokens.as_dict(),
    },
)

# Dans __init__.py :
async def async_migrate_entry(hass: HomeAssistant, entry: DazeConfigEntry) -> bool:
    if entry.version == 1:
        new_data = {k: v for k, v in entry.data.items() if k != CONF_PASSWORD}
        hass.config_entries.async_update_entry(entry, data=new_data, version=2)
    return True`,
    targetFileId: 'config_flow.py',
  },
  {
    id: 'options-flow-reauth',
    title: 'OptionsFlow déprécié (HA 2024.12+) et reauth sans filet d’erreur',
    file: 'custom_components/daze_home/config_flow.py',
    lineRange: 'L98–L142',
    severity: 'critical',
    category: 'Compatibilité HA',
    summary:
      'DazeOptionsFlow.__init__ assigne self._config_entry (déprécié dans HA 2024.12+, bloquant dans les versions récentes). De plus, async_step_reauth_confirm omet except Exception et utilise assert.',
    impact:
      'Avertissements de dépréciation au démarrage de HA, crash potentiel lors de l’ouverture des options sur HA 2025.x+, et abandon brutal du flux de ré-authentification sur une erreur inattendue.',
    fixSummary:
      'Suppression de __init__ dans DazeOptionsFlow (utilisation de la propriété native self.config_entry), normalisation .strip() de l’e-mail, sélecteur PASSWORD masqué, et utilisation de self._get_reauth_entry().',
    beforeCode: `class DazeOptionsFlow(OptionsFlow):
    def __init__(self, config_entry: ConfigEntry) -> None:
        self._config_entry = config_entry

    async def async_step_init(self, user_input=None):
        current = self._config_entry.options.get(...)`,
    afterCode: `class DazeOptionsFlow(OptionsFlow):
    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(data=user_input)

        current = int(
            self.config_entry.options.get(
                CONF_SCAN_INTERVAL, DEFAULT_SCAN_INTERVAL.total_seconds()
            )
        )
        return self.async_show_form(...)`,
    targetFileId: 'config_flow.py',
  },
  {
    id: 'api-json-encoding',
    title: 'Décodage JSON non protégé et encodage d’URL incomplet',
    file: 'custom_components/daze_home/api.py',
    lineRange: 'L77–L78, L100–L162',
    severity: 'important',
    category: 'Fiabilité & API',
    summary:
      'Contrairement à auth.py, api._request appelle await resp.json() sans capturer ValueError / ContentTypeError, et échoue si une commande POST renvoie un corps vide ou du HTML (maintenance). Les identifiants d’URL ne passent pas par quote(..., safe="").',
    impact:
      'Rupture du contrat « toute erreur réseau → DazeCannotConnectError », plantage possible sur une page de maintenance Cloudflare/AWS ou une réponse 204/vide après startcharge/stopcharge.',
    fixSummary:
      'Gestion explicite des statuts 204/corps vides, try/except (ValueError, aiohttp.ContentTypeError), et encodage strict quote(val, safe="") sur tous les segments dynamiques. Passage du failed_token à async_refresh.',
    beforeCode: `payload = await resp.json()
return payload.get("data")

async def async_get_user_profile(self, email: str) -> dict[str, Any]:
    return await self._request("GET", f"/v3/users/{quote(email)}/", params={"appName": 1})`,
    afterCode: `if resp.status == 204:
    return None
body = await resp.text()
if not body.strip():
    return None
try:
    payload = json.loads(body)
except ValueError as err:
    raise DazeCannotConnectError(
        f"Non-JSON response on {method} {path} (HTTP {resp.status}): {body[:200]}"
    ) from err
return payload.get("data") if isinstance(payload, dict) else None`,
    targetFileId: 'api.py',
  },
  {
    id: 'coordinator-partial-failure',
    title: 'Une erreur sur une seule prise rend toute l’intégration unavailable',
    file: 'custom_components/daze_home/coordinator.py',
    lineRange: 'L84–L121',
    severity: 'important',
    category: 'Résilience',
    summary:
      'Si un seul appel /remoteInfo ou /commandAuthorizations échoue ou timeout, le coordinator relève immédiatement l’exception et invalide tout le cycle pour toutes les bornes et réseaux.',
    impact:
      'Coupures intempestives de tous les capteurs en cas de micro-panne d’un endpoint secondaire (commandAuthorizations en mode RPC étant souvent plus lent que /evses).',
    fixSummary:
      'Partage d’un asyncio.Semaphore unique, remontée immédiate uniquement pour ConfigEntryAuthFailed, et conservation des dernières valeurs connues en cas d’échec partiel avec journalisation en avertissement.',
    beforeCode: `results = await asyncio.gather(
    *(_fetch(socket) for socket in sockets), return_exceptions=True
)
for result in results:
    if isinstance(result, BaseException):
        raise result`,
    afterCode: `results = await asyncio.gather(
    *(_fetch(socket) for socket in sockets), return_exceptions=True
)
for result in results:
    if isinstance(result, ConfigEntryAuthFailed):
        raise result
    if isinstance(result, Exception):
        _LOGGER.warning("Partial Daze poll error (preserving previous data): %s", result)`,
    targetFileId: 'coordinator.py',
  },
  {
    id: 'switch-optimistic-errors',
    title: 'Expiration optimiste non planifiée et erreurs de commande brutes',
    file: 'custom_components/daze_home/switch.py · button.py',
    lineRange: 'switch.py L88–L131 · button.py L70–L75',
    severity: 'important',
    category: 'Contrôle borne',
    summary:
      'L’interrupteur de charge conserve une valeur optimiste pendant 45 s mais ne programme aucun rappel pour rafraîchir l’état HA à l’expiration si le coordinator ne publie pas de changement. De plus, DazeCannotConnectError n’est pas converti en HomeAssistantError.',
    impact:
      'Si la borne ignore silencieusement une commande et que le poll suivant renvoie la même valeur inchangée, l’UI peut rester bloquée sur un faux état. Les erreurs de commande dans les automatisations sont mal présentées.',
    fixSummary:
      'Planification via async_call_later (annulée proprement dans async_will_remove_from_hass et _handle_coordinator_update), et levée de HomeAssistantError en cas d’échec d’envoi sur switch.py et button.py.',
    beforeCode: `async def _async_assume_state(self, is_on: bool) -> None:
    self._optimistic_is_on = is_on
    self._optimistic_until = time.monotonic() + OPTIMISTIC_STATE_TIMEOUT_SECONDS
    self.async_write_ha_state()
    await self.coordinator.async_request_refresh()`,
    afterCode: `async def _async_assume_state(self, is_on: bool) -> None:
    self._cancel_optimistic_timer()
    self._optimistic_is_on = is_on
    self._optimistic_until = time.monotonic() + OPTIMISTIC_STATE_TIMEOUT_SECONDS
    self._optimistic_unsub = async_call_later(
        self.hass,
        OPTIMISTIC_STATE_TIMEOUT_SECONDS,
        self._handle_optimistic_timeout,
    )
    self.async_write_ha_state()
    await self.coordinator.async_request_refresh()`,
    targetFileId: 'switch.py',
  },
  {
    id: 'sensor-energy-tariff-guards',
    title: 'Garde null manquante, tarif sans unité et énergie de session',
    file: 'custom_components/daze_home/sensor.py · entity.py',
    lineRange: 'entity.py L55–L57 · sensor.py L94–L101, L372–L407',
    severity: 'important',
    category: 'Capteurs HA',
    summary:
      'DazeEntity._network_data ne vérifie pas coordinator.data is None ; DazeEvseSensor.__init__ accède directement à self._network_data.network. Le capteur de tarif n’a aucune unité (€/kWh). session_energy est déclaré TOTAL_INCREASING sur un compteur de session.',
    impact:
      'Risque d’AttributeError en cas de réinitialisation partielle, affichage brut du prix d’énergie sans devise, et risque d’anomalies dans les statistiques long terme si lastEnergy fluctue.',
    fixSummary:
      'Vérifications nulles défensives dans entity.py et sensor.py, ajout de native_unit_of_measurement dynamique (ex. EUR/kWh) sur DazeNetworkTariffSensor, et utilisation de SensorStateClass.TOTAL avec last_reset (session_start) ou diagnostic explicite, plus capteur session_energy_remote.',
    beforeCode: `class DazeNetworkTariffSensor(DazeNetworkEntity, SensorEntity):
    _attr_translation_key = "tariff"
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    @property
    def native_value(self) -> StateType:
        network = self._network
        return network.price_energy if network is not None else None`,
    afterCode: `class DazeNetworkTariffSensor(DazeNetworkEntity, SensorEntity):
    _attr_translation_key = "tariff"
    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_suggested_display_precision = 3

    @property
    def native_unit_of_measurement(self) -> str | None:
        network = self._network
        if network is None or not network.currency.code:
            return None
        return f"{network.currency.code}/kWh"`,
    targetFileId: 'sensor.py',
  },
  {
    id: 'binary-sensors-new-fields',
    title: 'Données API déjà récupérées mais non exposées (binary_sensor)',
    file: 'custom_components/daze_home/binary_sensor.py (nouveau)',
    lineRange: 'models.py · remote_info_charging.json',
    severity: 'enhancement',
    category: 'Fonctionnalités',
    summary:
      'Les réponses JSON contiennent déjà des indicateurs essentiels pour les automatisations : isPaused, isScheduledPaused, isSmartTariffPaused, active, evseSuspensionReason, ecoModeEnabled, isDynamicLoadManagementOn et deliveredEnergyAsWattHour.',
    impact:
      'Impossible aujourd’hui de déclencher facilement une automatisation sur une pause tarif dynamique, une erreur active ou le mode solaire sans créer des capteurs template manuels.',
    fixSummary:
      'Création de la plateforme binary_sensor.py (borne en ligne, charge en cours, en pause, pause programmée, pause tarif intelligent, erreur système, mode éco/solaire, délestage DPM) et enrichissement de models.py.',
    beforeCode: `# __init__.py actuel
PLATFORMS: list[Platform] = [Platform.BUTTON, Platform.SENSOR, Platform.SWITCH]

# Champs présents dans remote_info_charging.json mais ignorés :
# "isScheduledPaused": false,
# "isSmartTariffPaused": false,
# "deliveredEnergyAsWattHour": 7360,
# "currentlyChargingInThreePhase": false`,
    afterCode: `# __init__.py proposé
PLATFORMS: list[Platform] = [
    Platform.BINARY_SENSOR,
    Platform.BUTTON,
    Platform.SENSOR,
    Platform.SWITCH,
]

# binary_sensor.py : exposition native par prise, borne et réseau
# charging, paused, scheduled_paused, smart_tariff_paused, problem,
# eco_mode, dynamic_load_management, photovoltaic, online`,
    targetFileId: 'binary_sensor.py',
  },
  {
    id: 'runtime-data-modern-ha',
    title: 'Migration de hass.data[DOMAIN] vers entry.runtime_data',
    file: 'custom_components/daze_home/__init__.py',
    lineRange: 'L44, L79–L82',
    severity: 'enhancement',
    category: 'Architecture HA',
    summary:
      'L’intégration stocke encore le coordinator dans hass.data[DOMAIN][entry.entry_id] et maintient requires-python = ">=3.14" dans pyproject.toml.',
    impact:
      'Moins idiomatique vis-à-vis des standards Home Assistant actuels (pas de typage fort sur ConfigEntry), et blocage d’installation de l’environnement de dev sous Python 3.12/3.13.',
    fixSummary:
      'Définition de type DazeConfigEntry = ConfigEntry[DazeCoordinator], suppression de la gestion manuelle hass.data, et alignement de requires-python = ">=3.12" (compatible HA 2024.12+–2026).',
    beforeCode: `hass.data.setdefault(DOMAIN, {})[entry.entry_id] = coordinator
entry.async_on_unload(entry.add_update_listener(_async_update_listener))
await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
return True`,
    afterCode: `DazeConfigEntry: TypeAlias = ConfigEntry[DazeCoordinator]

entry.runtime_data = coordinator
entry.async_on_unload(entry.add_update_listener(_async_update_listener))
await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
return True`,
    targetFileId: '__init__.py',
  },
  {
    id: 'fr-translation-manifest',
    title: 'Traduction française manquante et documentation désynchronisée',
    file: 'translations/fr.json · manifest.json · README.md',
    lineRange: 'translations/ · manifest.json L1–L11',
    severity: 'enhancement',
    category: 'Intégration FR & HACS',
    summary:
      'Seules les traductions en, es et it étaient présentes à l’origine. Le README affirmait toujours que la borne était en lecture seule alors que switch.py et button.py sont actifs, et manifest.json référençait encore l’ancien dépôt amont.',
    impact:
      'Interface entièrement en anglais pour un utilisateur francophone, confusion sur les capacités de pilotage et risque de conflit ou de liens obsolètes lors du déploiement HACS.',
    fixSummary:
      'Ajout des traductions complètes en 6 langues (fr, en, it, es, zh-Hans, ja), suppression de toute référence à des dépôts tiers dans manifest.json et README.md, et alignement sur 4ntec44/DazeHA-Custom.',
    beforeCode: `custom_components/daze_home/translations/
├── en.json
├── es.json
└── it.json
# manquants : fr.json, ja.json, zh-Hans.json

"codeowners": ["@ancien-mainteneur"],
"documentation": "https://github.com/ancien-depot",
"version": "0.3.1"`,
    afterCode: `custom_components/daze_home/translations/
├── en.json
├── es.json
├── fr.json
├── it.json
├── ja.json
└── zh-Hans.json

"codeowners": ["@4ntec44"],
"documentation": "https://github.com/4ntec44/DazeHA-Custom",
"version": "1.3.10"`,
    targetFileId: 'translations/fr.json',
  },
];
