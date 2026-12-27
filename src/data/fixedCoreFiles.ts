export interface FixedFile {
  id: string;
  path: string;
  language: 'python' | 'json' | 'toml' | 'yaml';
  status: 'modified' | 'added';
  summary: string;
  content: string;
}

export const CORE_FIXED_FILES: FixedFile[] = [
  {
    id: '__init__.py',
    path: 'custom_components/daze_home/__init__.py',
    language: 'python',
    status: 'modified',
    summary: 'Migration entry.runtime_data typée, ajout Platform.BINARY_SENSOR et async_migrate_entry v1 → v2 (suppression de CONF_PASSWORD).',
    content: `"""Intégration Home Assistant pour les bornes DAZE (Dazebox Home)."""

from __future__ import annotations

from datetime import timedelta
from typing import TypeAlias

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_EMAIL, CONF_PASSWORD, Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .api import DazeApiClient
from .auth import CognitoDirectAuthStrategy, DazeAuth, TokenSet
from .const import (
    CONF_SCAN_INTERVAL,
    CONF_TOKEN,
    DEFAULT_SCAN_INTERVAL,
    DEFAULT_SHOW_DASHBOARD,
    OPTION_SHOW_DASHBOARD,
)
from .coordinator import DazeCoordinator
from .entity import sync_ensure_devices
from .panel import (
    async_register_dashboard,
    async_register_frontend_assets,
    async_unregister_dashboard,
)
from .tariff import async_load_tempo_cache, async_save_tempo_cache

DazeConfigEntry: TypeAlias = ConfigEntry[DazeCoordinator]

PLATFORMS: list[Platform] = [
    Platform.BINARY_SENSOR,
    Platform.BUTTON,
    Platform.SENSOR,
    Platform.SWITCH,
]


async def async_migrate_entry(hass: HomeAssistant, entry: DazeConfigEntry) -> bool:
    """Migre les anciennes entrées de configuration."""
    if entry.version == 1:
        # v2 : ne plus conserver le mot de passe en clair dans core.config_entries.
        new_data = {k: v for k, v in entry.data.items() if k != CONF_PASSWORD}
        hass.config_entries.async_update_entry(entry, data=new_data, version=2)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: DazeConfigEntry) -> bool:
    """Configure une entrée Daze et son panneau latéral intégré."""
    session = async_get_clientsession(hass)
    tokens = TokenSet.from_dict(entry.data[CONF_TOKEN])

    async def _async_persist_tokens(new_tokens: TokenSet) -> None:
        hass.config_entries.async_update_entry(
            entry, data={**entry.data, CONF_TOKEN: new_tokens.as_dict()}
        )

    auth = DazeAuth(
        session,
        CognitoDirectAuthStrategy(),
        tokens=tokens,
        token_update_callback=_async_persist_tokens,
    )
    api = DazeApiClient(session, auth)
    coordinator = DazeCoordinator(
        hass,
        api,
        email=entry.data[CONF_EMAIL],
        identity_id=entry.unique_id or "",
        update_interval=_scan_interval(entry),
        config_entry=entry,
    )
    await coordinator.async_config_entry_first_refresh()

    if coordinator.data is not None:
        sync_ensure_devices(hass, entry, coordinator.data)

    entry.runtime_data = coordinator
    last_options: dict[str, object] = dict(entry.options)

    async def _async_update_listener(
        hass: HomeAssistant, updated_entry: DazeConfigEntry
    ) -> None:
        """Applique la mise à jour d'options uniquement si entry.options a changé."""
        nonlocal last_options
        current_options = dict(updated_entry.options)
        if current_options == last_options:
            return
        last_options = current_options

        scan_interval = _scan_interval(updated_entry)
        if coordinator.update_interval != scan_interval:
            coordinator.update_interval = scan_interval
            await coordinator.async_request_refresh()
        else:
            # Notifie immédiatement les entités (notamment le capteur tarif) des nouvelles options.
            coordinator.async_update_listeners()

        await async_register_frontend_assets(hass)
        if updated_entry.options.get(OPTION_SHOW_DASHBOARD, DEFAULT_SHOW_DASHBOARD):
            await async_register_dashboard(hass)
        else:
            async_unregister_dashboard(hass)

    await async_load_tempo_cache(hass)
    entry.async_on_unload(entry.add_update_listener(_async_update_listener))

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)

    await async_register_frontend_assets(hass)
    if entry.options.get(OPTION_SHOW_DASHBOARD, DEFAULT_SHOW_DASHBOARD):
        await async_register_dashboard(hass)

    return True


def _scan_interval(entry: DazeConfigEntry) -> timedelta:
    return timedelta(
        seconds=entry.options.get(
            CONF_SCAN_INTERVAL, DEFAULT_SCAN_INTERVAL.total_seconds()
        )
    )


async def async_unload_entry(hass: HomeAssistant, entry: DazeConfigEntry) -> bool:
    """Décharge proprement l'intégration et retire le panneau si plus aucune entrée."""
    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok:
        await async_save_tempo_cache(hass)
        remaining = [
            e
            for e in hass.config_entries.async_entries(entry.domain)
            if e.entry_id != entry.entry_id
        ]
        if not remaining:
            async_unregister_dashboard(hass)
    return unload_ok
`,
  },
  {
    id: 'auth.py',
    path: 'custom_components/daze_home/auth.py',
    language: 'python',
    status: 'modified',
    summary: 'Ajout d’un verrou asyncio.Lock et d’une déduplication failed_token pour éliminer les courses lors du refresh Cognito.',
    content: `"""Authentification AWS Cognito pour le backend Daze."""

from __future__ import annotations

import asyncio
import time
from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from typing import Any, Protocol

import aiohttp

from .const import (
    COGNITO_CLIENT_ID,
    COGNITO_REGION,
    REQUEST_TIMEOUT,
    TOKEN_REFRESH_LEEWAY_SECONDS,
)
from .exceptions import DazeAuthError, DazeCannotConnectError, DazeInvalidAuthError

COGNITO_IDP_ENDPOINT = f"https://cognito-idp.{COGNITO_REGION}.amazonaws.com/"

__all__ = [
    "COGNITO_IDP_ENDPOINT",
    "DazeAuthError",
    "DazeInvalidAuthError",
    "DazeCannotConnectError",
    "TokenSet",
    "DazeAuthStrategy",
    "CognitoDirectAuthStrategy",
    "DazeAuth",
]


@dataclass
class TokenSet:
    """Ensemble de jetons Cognito persistés dans la config entry."""

    access_token: str
    id_token: str
    refresh_token: str
    expires_at: float  # timestamp epoch absolu en secondes

    @property
    def needs_refresh(self) -> bool:
        return time.time() >= self.expires_at - TOKEN_REFRESH_LEEWAY_SECONDS

    def as_dict(self) -> dict[str, Any]:
        return {
            "access_token": self.access_token,
            "id_token": self.id_token,
            "refresh_token": self.refresh_token,
            "expires_at": self.expires_at,
        }

    @classmethod
    def from_dict(cls, raw: dict[str, Any]) -> TokenSet:
        return cls(
            access_token=raw["access_token"],
            id_token=raw["id_token"],
            refresh_token=raw["refresh_token"],
            expires_at=raw["expires_at"],
        )


class DazeAuthStrategy(Protocol):
    async def async_login(
        self, session: aiohttp.ClientSession, email: str, password: str
    ) -> TokenSet: ...

    async def async_refresh(
        self, session: aiohttp.ClientSession, refresh_token: str
    ) -> TokenSet: ...


def _auth_result_to_token_set(
    auth_result: dict[str, Any], *, fallback_refresh_token: str | None = None
) -> TokenSet:
    now = time.time()
    refresh_token = auth_result.get("RefreshToken", fallback_refresh_token)
    if refresh_token is None:
        raise DazeInvalidAuthError("Cognito response did not include a refresh token")
    return TokenSet(
        access_token=auth_result["AccessToken"],
        id_token=auth_result["IdToken"],
        refresh_token=refresh_token,
        expires_at=now + auth_result["ExpiresIn"],
    )


class CognitoDirectAuthStrategy:
    """Authentification directe USER_PASSWORD_AUTH / REFRESH_TOKEN_AUTH via cognito-idp."""

    async def _call(
        self, session: aiohttp.ClientSession, target: str, body: dict[str, Any]
    ) -> dict[str, Any]:
        try:
            async with session.post(
                COGNITO_IDP_ENDPOINT,
                json=body,
                headers={
                    "Content-Type": "application/x-amz-json-1.1",
                    "X-Amz-Target": f"AWSCognitoIdentityProviderService.{target}",
                },
                timeout=REQUEST_TIMEOUT,
            ) as resp:
                try:
                    payload = await resp.json(content_type=None)
                except ValueError as err:
                    text = await resp.text()
                    raise DazeCannotConnectError(
                        f"Non-JSON response (HTTP {resp.status}): {text[:300]}"
                    ) from err
                if resp.status != 200:
                    error_type = payload.get("__type", "")
                    message = payload.get("message", str(payload))
                    if "NotAuthorized" in error_type or "UserNotFound" in error_type:
                        raise DazeInvalidAuthError(message)
                    raise DazeCannotConnectError(f"{error_type}: {message}")
                return payload
        except TimeoutError as err:
            raise DazeCannotConnectError(
                f"Cognito {target} timed out after {REQUEST_TIMEOUT.total}s"
            ) from err
        except aiohttp.ClientError as err:
            raise DazeCannotConnectError(str(err)) from err

    async def async_login(
        self, session: aiohttp.ClientSession, email: str, password: str
    ) -> TokenSet:
        payload = await self._call(
            session,
            "InitiateAuth",
            {
                "ClientId": COGNITO_CLIENT_ID,
                "AuthFlow": "USER_PASSWORD_AUTH",
                "AuthParameters": {"USERNAME": email, "PASSWORD": password},
            },
        )
        if "ChallengeName" in payload:
            raise DazeInvalidAuthError(
                f"Unexpected Cognito challenge: {payload['ChallengeName']}"
            )
        return _auth_result_to_token_set(payload["AuthenticationResult"])

    async def async_refresh(
        self, session: aiohttp.ClientSession, refresh_token: str
    ) -> TokenSet:
        payload = await self._call(
            session,
            "InitiateAuth",
            {
                "ClientId": COGNITO_CLIENT_ID,
                "AuthFlow": "REFRESH_TOKEN_AUTH",
                "AuthParameters": {"REFRESH_TOKEN": refresh_token},
            },
        )
        return _auth_result_to_token_set(
            payload["AuthenticationResult"], fallback_refresh_token=refresh_token
        )


class DazeAuth:
    """Façade thread/coroutine-safe exposant la gestion des jetons Cognito."""

    def __init__(
        self,
        session: aiohttp.ClientSession,
        strategy: DazeAuthStrategy,
        tokens: TokenSet | None = None,
        token_update_callback: Callable[[TokenSet], Awaitable[None]] | None = None,
    ) -> None:
        self._session = session
        self._strategy = strategy
        self._tokens = tokens
        self._token_update_callback = token_update_callback
        self._refresh_lock = asyncio.Lock()

    @property
    def tokens(self) -> TokenSet | None:
        return self._tokens

    async def async_login(self, email: str, password: str) -> TokenSet:
        async with self._refresh_lock:
            self._tokens = await self._strategy.async_login(
                self._session, email, password
            )
            await self._notify_token_update()
            return self._tokens

    async def async_get_access_token(self) -> str:
        """Retourne un jeton valide en sérialisant les renouvellements concurrents."""
        if self._tokens is None:
            raise DazeAuthError("async_login/set tokens before requesting an access token")
        if self._tokens.needs_refresh:
            async with self._refresh_lock:
                if self._tokens.needs_refresh:
                    await self._async_refresh_unlocked()
        return self._tokens.access_token

    async def async_refresh(self, failed_token: str | None = None) -> TokenSet:
        """Renouvelle le jeton en évitant un double refresh après 401 concurrent."""
        async with self._refresh_lock:
            if self._tokens is None:
                raise DazeAuthError("no tokens to refresh")
            if failed_token is not None and self._tokens.access_token != failed_token:
                return self._tokens
            return await self._async_refresh_unlocked()

    async def _async_refresh_unlocked(self) -> TokenSet:
        assert self._tokens is not None
        self._tokens = await self._strategy.async_refresh(
            self._session, self._tokens.refresh_token
        )
        await self._notify_token_update()
        return self._tokens

    async def _notify_token_update(self) -> None:
        if self._token_update_callback is not None and self._tokens is not None:
            await self._token_update_callback(self._tokens)
`,
  },
  {
    id: 'api.py',
    path: 'custom_components/daze_home/api.py',
    language: 'python',
    status: 'modified',
    summary: 'Décodage JSON défensif (204 / corps vide / HTML), quote(..., safe="") sur tous les segments d’URL et passage de failed_token au refresh.',
    content: `"""Client REST pour le backend Daze (webapi.dazeservice.com)."""

from __future__ import annotations

import json
import logging
from typing import Any
from urllib.parse import quote

import aiohttp
from homeassistant.exceptions import ConfigEntryAuthFailed

from .auth import DazeAuth
from .const import REQUEST_TIMEOUT, REQUEST_TIMEOUT_RETRIES, WEBAPI_BASE_URL
from .exceptions import DazeAuthError, DazeCannotConnectError
from .models import DazeEvse, DazeNetwork

_LOGGER = logging.getLogger(__name__)


class DazeApiClient:
    """Client HTTP asynchrone encapsulant les appels v3 vers webapi.dazeservice.com."""

    def __init__(self, session: aiohttp.ClientSession, auth: DazeAuth) -> None:
        self._session = session
        self._auth = auth

    async def _request(self, method: str, path: str, **kwargs: Any) -> Any:
        url = f"{WEBAPI_BASE_URL}{path}"
        normalized_method = method.upper()
        refreshed = False
        retries_left = REQUEST_TIMEOUT_RETRIES if normalized_method == "GET" else 0

        while True:
            try:
                token = await self._auth.async_get_access_token()
            except DazeAuthError as err:
                raise ConfigEntryAuthFailed(str(err)) from err

            try:
                async with self._session.request(
                    normalized_method,
                    url,
                    headers={"Authorization": f"Bearer {token}"},
                    timeout=REQUEST_TIMEOUT,
                    **kwargs,
                ) as resp:
                    if resp.status == 401:
                        if refreshed:
                            raise ConfigEntryAuthFailed(
                                f"Backend rejected refreshed token for {path}"
                            )
                        _LOGGER.debug("401 on %s, refreshing token once", path)
                        try:
                            await self._auth.async_refresh(failed_token=token)
                        except DazeAuthError as err:
                            raise ConfigEntryAuthFailed(str(err)) from err
                        refreshed = True
                        continue

                    if resp.status == 404:
                        if normalized_method != "GET":
                            text = await resp.text()
                            raise DazeCannotConnectError(
                                f"{normalized_method} {path} -> HTTP 404: {text[:300]}"
                            )
                        return None

                    if resp.status >= 400:
                        text = await resp.text()
                        raise DazeCannotConnectError(
                            f"{normalized_method} {path} -> HTTP {resp.status}: {text[:300]}"
                        )

                    if resp.status == 204:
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

                    return payload.get("data") if isinstance(payload, dict) else None
            except TimeoutError as err:
                if retries_left:
                    retries_left -= 1
                    _LOGGER.debug(
                        "Timeout on %s %s, retrying (%d left)", method, path, retries_left
                    )
                    continue
                raise DazeCannotConnectError(
                    f"{method} {path} timed out after {REQUEST_TIMEOUT.total}s"
                ) from err
            except aiohttp.ClientError as err:
                raise DazeCannotConnectError(f"{method} {path}: {err}") from err

    async def async_get_user_profile(self, email: str) -> dict[str, Any] | None:
        return await self._request(
            "GET",
            f"/v3/users/{quote(email, safe='')}/",
            params={"appName": 1},
        )

    async def async_get_networks(self, email: str) -> list[DazeNetwork]:
        raw_list = await self._request(
            "GET",
            f"/v3/users/{quote(email, safe='')}/networks",
            params={"includeStats": "true"},
        )
        return [DazeNetwork.from_dict(raw) for raw in (raw_list or [])]

    async def async_get_network_evses(self, network_uid: str) -> list[DazeEvse]:
        raw_list = await self._request(
            "GET",
            f"/v3/networks/{quote(network_uid, safe='')}/evses",
            params={"includeEcoInfo": "false"},
        )
        return [DazeEvse.from_dict(raw) for raw in (raw_list or [])]

    async def async_get_socket_remote_info(
        self, serial_number: str
    ) -> dict[str, Any] | None:
        return await self._request(
            "GET",
            f"/v3/sockets/{quote(serial_number, safe='')}/remoteInfo",
            params={"includeEcoInfo": "true", "includeNextSchedule": "true"},
        )

    async def async_get_command_authorizations(
        self, evse_serial: str
    ) -> dict[str, Any] | None:
        return await self._request(
            "GET",
            f"/v3/evses/{quote(evse_serial, safe='')}/commandAuthorizations",
            params={"checkMode": "RPC"},
        )

    async def async_start_charge(self, serial_number: str) -> None:
        """Ouvre une nouvelle session (arme aussi la fenêtre d'autorisation ~60 s)."""
        await self._request(
            "POST",
            f"/v3/sockets/{quote(serial_number, safe='')}/commands/startcharge",
            json={},
        )

    async def async_stop_charge(self, serial_number: str) -> None:
        """Met en pause la session de charge en cours (la session reste ouverte)."""
        await self._request(
            "POST",
            f"/v3/sockets/{quote(serial_number, safe='')}/commands/stopcharge",
            json={},
        )

    async def async_play_charge(self, serial_number: str) -> None:
        """Reprend une session de charge mise en pause."""
        await self._request(
            "POST",
            f"/v3/sockets/{quote(serial_number, safe='')}/commands/playcharge",
            json={},
        )
`,
  },
  {
    id: 'coordinator.py',
    path: 'custom_components/daze_home/coordinator.py',
    language: 'python',
    status: 'modified',
    summary: 'Tolérance aux pannes partielles sur remoteInfo / commandAuthorizations et partage d’un asyncio.Semaphore unique.',
    content: `"""DataUpdateCoordinator pour l'intégration Daze."""

from __future__ import annotations

import asyncio
import logging
from datetime import timedelta

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .api import DazeApiClient
from .const import DOMAIN, MAX_CONCURRENT_SOCKET_REQUESTS
from .exceptions import DazeCannotConnectError
from .models import DazeAccountData, DazeEvse, DazeNetworkData, DazeSocket

_LOGGER = logging.getLogger(__name__)


class DazeCoordinator(DataUpdateCoordinator[DazeAccountData]):
    """Un coordinateur par compte Daze (multi-réseaux et multi-bornes)."""

    def __init__(
        self,
        hass: HomeAssistant,
        api: DazeApiClient,
        email: str,
        identity_id: str,
        update_interval: timedelta,
        config_entry: ConfigEntry | None = None,
    ) -> None:
        super().__init__(
            hass,
            _LOGGER,
            config_entry=config_entry,
            name=f"{DOMAIN} ({email})",
            update_interval=update_interval,
        )
        self._api = api
        self._email = email
        self._identity_id = identity_id
        self._semaphore = asyncio.Semaphore(MAX_CONCURRENT_SOCKET_REQUESTS)

    @property
    def api(self) -> DazeApiClient:
        return self._api

    def _previous_socket(self, socket_id: str) -> DazeSocket | None:
        if self.data is None:
            return None
        for network_data in self.data.networks.values():
            for evse in network_data.evses:
                for socket in evse.sockets:
                    if socket.id == socket_id:
                        return socket
        return None

    async def _async_update_data(self) -> DazeAccountData:
        try:
            networks = await self._api.async_get_networks(self._email)
            networks_data: dict[str, DazeNetworkData] = {}
            for network in networks:
                evses = await self._api.async_get_network_evses(network.uid)
                await asyncio.gather(
                    self._async_fill_socket_remote_info(evses),
                    self._async_fill_command_authorizations(evses),
                )
                networks_data[network.uid] = DazeNetworkData(
                    network=network, evses=evses
                )
            return DazeAccountData(
                identity_id=self._identity_id, networks=networks_data
            )
        except ConfigEntryAuthFailed:
            raise
        except DazeCannotConnectError as err:
            raise UpdateFailed(str(err)) from err

    async def _async_fill_socket_remote_info(self, evses: list[DazeEvse]) -> None:
        async def _fetch(socket: DazeSocket) -> None:
            async with self._semaphore:
                remote_info = await self._api.async_get_socket_remote_info(
                    socket.serial_number
                )
                if remote_info is not None:
                    socket.apply_remote_info(remote_info)

        sockets = [socket for evse in evses for socket in evse.sockets]
        if not sockets:
            return

        results = await asyncio.gather(
            *(_fetch(socket) for socket in sockets), return_exceptions=True
        )
        for socket, result in zip(sockets, results, strict=True):
            if isinstance(result, ConfigEntryAuthFailed):
                raise result
            if isinstance(result, Exception):
                _LOGGER.warning(
                    "Échec partiel remoteInfo sur %s, conservation des données précédentes : %s",
                    socket.serial_number,
                    result,
                )
                prev = self._previous_socket(socket.id)
                if prev is not None:
                    socket.copy_remote_info_from(prev)

    async def _async_fill_command_authorizations(self, evses: list[DazeEvse]) -> None:
        async def _fetch(evse: DazeEvse) -> None:
            async with self._semaphore:
                raw = await self._api.async_get_command_authorizations(
                    evse.serial_number
                )
                if not raw:
                    return
                by_serial = {
                    entry.get("socketSerialNumber"): entry.get("availableChargeCommand")
                    for entry in raw.get("socketAvailableChargeCommand") or []
                }
                for socket in evse.sockets:
                    if socket.serial_number in by_serial:
                        socket.apply_command_authorization(
                            by_serial[socket.serial_number]
                        )

        evses_with_sockets = [evse for evse in evses if evse.sockets]
        if not evses_with_sockets:
            return

        results = await asyncio.gather(
            *(_fetch(evse) for evse in evses_with_sockets), return_exceptions=True
        )
        for evse, result in zip(evses_with_sockets, results, strict=True):
            if isinstance(result, ConfigEntryAuthFailed):
                raise result
            if isinstance(result, Exception):
                _LOGGER.warning(
                    "Échec partiel commandAuthorizations sur %s, conservation de la valeur précédente : %s",
                    evse.serial_number,
                    result,
                )
                for socket in evse.sockets:
                    prev = self._previous_socket(socket.id)
                    if prev is not None:
                        socket.apply_command_authorization(prev.available_charge_command)
`,
  },
  {
    id: 'config_flow.py',
    path: 'custom_components/daze_home/config_flow.py',
    language: 'python',
    status: 'modified',
    summary: 'Suppression du mot de passe stocké en clair (VERSION = 2), OptionsFlow conforme HA 2024.12+, sélecteur PASSWORD masqué et filet d’erreur reauth.',
    content: `"""Config flow et options pour l'intégration Daze."""

from __future__ import annotations

import logging
from collections.abc import Mapping
from datetime import time
from typing import Any

import aiohttp
import voluptuous as vol
from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlow,
)
from homeassistant.const import CONF_EMAIL, CONF_PASSWORD
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.selector import (
    EntitySelector,
    EntitySelectorConfig,
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    SelectOptionDict,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
    TextSelector,
    TextSelectorConfig,
    TextSelectorType,
    TimeSelector,
)

from .auth import CognitoDirectAuthStrategy, DazeAuth, TokenSet
from .api import DazeApiClient
from .const import (
    CONF_SCAN_INTERVAL,
    CONF_TOKEN,
    CURRENCY_SYMBOLS,
    DEFAULT_DASHBOARD_LANGUAGE,
    DEFAULT_DASHBOARD_THEME,
    DEFAULT_SCAN_INTERVAL,
    DEFAULT_SHOW_CHART,
    DEFAULT_SHOW_DASHBOARD,
    DEFAULT_SHOW_DIAGNOSTICS,
    DEFAULT_SHOW_SESSION_STATS,
    DEFAULT_TARIFF_CURRENCY,
    DEFAULT_TARIFF_FIXED_PRICE,
    DEFAULT_TARIFF_HC2_ENABLED,
    DEFAULT_TARIFF_HC2_END,
    DEFAULT_TARIFF_HC2_START,
    DEFAULT_TARIFF_HC_END,
    DEFAULT_TARIFF_HC_PRICE,
    DEFAULT_TARIFF_HC_START,
    DEFAULT_TARIFF_HP_PRICE,
    DEFAULT_TARIFF_MODE,
    DEFAULT_TARIFF_TEMPO_BLUE_HC,
    DEFAULT_TARIFF_TEMPO_BLUE_HP,
    DEFAULT_TARIFF_TEMPO_DEFAULT_COLOR,
    DEFAULT_TARIFF_TEMPO_RED_HC,
    DEFAULT_TARIFF_TEMPO_RED_HP,
    DEFAULT_TARIFF_TEMPO_WHITE_HC,
    DEFAULT_TARIFF_TEMPO_WHITE_HP,
    DOMAIN,
    MAX_SCAN_INTERVAL,
    MIN_SCAN_INTERVAL,
    OPTION_DASHBOARD_LANGUAGE,
    OPTION_DASHBOARD_THEME,
    OPTION_SHOW_CHART,
    OPTION_SHOW_DASHBOARD,
    OPTION_SHOW_DIAGNOSTICS,
    OPTION_SHOW_SESSION_STATS,
    OPTION_TARIFF_CURRENCY,
    OPTION_TARIFF_FIXED_PRICE,
    OPTION_TARIFF_HC2_ENABLED,
    OPTION_TARIFF_HC2_END,
    OPTION_TARIFF_HC2_END_ENTITY,
    OPTION_TARIFF_HC2_START,
    OPTION_TARIFF_HC2_START_ENTITY,
    OPTION_TARIFF_HC_END,
    OPTION_TARIFF_HC_END_ENTITY,
    OPTION_TARIFF_HC_PRICE,
    OPTION_TARIFF_HC_START,
    OPTION_TARIFF_HC_START_ENTITY,
    OPTION_TARIFF_HP_PRICE,
    OPTION_TARIFF_MODE,
    OPTION_TARIFF_TEMPO_BLUE_HC,
    OPTION_TARIFF_TEMPO_BLUE_HP,
    OPTION_TARIFF_TEMPO_COLOR_ENTITY,
    OPTION_TARIFF_TEMPO_DEFAULT_COLOR,
    OPTION_TARIFF_TEMPO_RED_HC,
    OPTION_TARIFF_TEMPO_RED_HP,
    OPTION_TARIFF_TEMPO_WHITE_HC,
    OPTION_TARIFF_TEMPO_WHITE_HP,
    TARIFF_MODE_API,
    TARIFF_MODE_FIXED,
    TARIFF_MODE_TEMPO,
    TARIFF_MODE_TOU,
    TARIFF_MODES,
)
from .exceptions import DazeCannotConnectError, DazeInvalidAuthError
from .tariff import parse_entity_time, resolve_configured_time

_LOGGER = logging.getLogger(__name__)

PASSWORD_SELECTOR = TextSelector(TextSelectorConfig(type=TextSelectorType.PASSWORD))
PRICE_SELECTOR = NumberSelector(
    NumberSelectorConfig(
        min=0.0,
        max=10.0,
        step="any",
        unit_of_measurement="/kWh",
        mode=NumberSelectorMode.BOX,
    )
)
TIME_SELECTOR = TimeSelector()
CURRENCY_SELECTOR = SelectSelector(
    SelectSelectorConfig(
        options=[
            SelectOptionDict(
                value=code, label=f"{code} ({sym})" if sym != code else code
            )
            for code, sym in CURRENCY_SYMBOLS.items()
        ],
        mode=SelectSelectorMode.DROPDOWN,
    )
)
TARIFF_MODE_SELECTOR = SelectSelector(
    SelectSelectorConfig(
        options=list(TARIFF_MODES),
        mode=SelectSelectorMode.DROPDOWN,
        translation_key="tariff_mode",
    )
)
TEMPO_COLOR_SELECTOR = SelectSelector(
    SelectSelectorConfig(
        options=["blue", "white", "red"],
        mode=SelectSelectorMode.DROPDOWN,
        translation_key="tempo_color",
    )
)
TEMPO_ENTITY_SELECTOR = EntitySelector(
    EntitySelectorConfig(domain=["sensor", "input_select"])
)
TIME_ENTITY_SELECTOR = EntitySelector(
    EntitySelectorConfig(domain=["input_datetime", "time", "sensor"])
)
THEME_SELECTOR = SelectSelector(
    SelectSelectorConfig(
        options=["auto", "dark", "light"],
        mode=SelectSelectorMode.DROPDOWN,
        translation_key="dashboard_theme",
    )
)
LANGUAGE_SELECTOR = SelectSelector(
    SelectSelectorConfig(
        options=["auto", "fr", "en", "it", "es", "zh", "ja"],
        mode=SelectSelectorMode.DROPDOWN,
        translation_key="dashboard_language",
    )
)

STEP_USER_DATA_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_EMAIL): TextSelector(
            TextSelectorConfig(type=TextSelectorType.EMAIL)
        ),
        vol.Required(CONF_PASSWORD): PASSWORD_SELECTOR,
    }
)


async def _authenticate(
    hass: HomeAssistant, email: str, password: str
) -> tuple[TokenSet, dict[str, Any]]:
    session = async_get_clientsession(hass)
    auth = DazeAuth(session, CognitoDirectAuthStrategy())
    tokens = await auth.async_login(email, password)
    api = DazeApiClient(session, auth)
    profile = await api.async_get_user_profile(email)
    if profile is None or "identityId" not in profile:
        raise DazeCannotConnectError("empty profile response")
    return tokens, profile


class DazeConfigFlow(ConfigFlow, domain=DOMAIN):
    """Assistant de configuration Daze."""

    VERSION = 2

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            email = user_input[CONF_EMAIL].strip()
            password = user_input[CONF_PASSWORD]
            try:
                tokens, profile = await _authenticate(self.hass, email, password)
            except DazeInvalidAuthError:
                errors["base"] = "invalid_auth"
            except (DazeCannotConnectError, aiohttp.ClientError, TimeoutError):
                errors["base"] = "cannot_connect"
            except Exception:
                _LOGGER.exception("Unexpected error during Daze config flow")
                errors["base"] = "unknown"
            else:
                await self.async_set_unique_id(profile["identityId"])
                self._abort_if_unique_id_configured()
                return self.async_create_entry(
                    title=email,
                    data={
                        CONF_EMAIL: email,
                        CONF_TOKEN: tokens.as_dict(),
                    },
                )

        return self.async_show_form(
            step_id="user", data_schema=STEP_USER_DATA_SCHEMA, errors=errors
        )

    async def async_step_reauth(
        self, entry_data: dict[str, Any]
    ) -> ConfigFlowResult:
        return await self.async_step_reauth_confirm()

    async def async_step_reauth_confirm(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        reauth_entry = self._get_reauth_entry()
        if user_input is not None:
            email = reauth_entry.data[CONF_EMAIL]
            password = user_input[CONF_PASSWORD]
            try:
                tokens, profile = await _authenticate(self.hass, email, password)
            except DazeInvalidAuthError:
                errors["base"] = "invalid_auth"
            except (DazeCannotConnectError, aiohttp.ClientError, TimeoutError):
                errors["base"] = "cannot_connect"
            except Exception:
                _LOGGER.exception("Unexpected error during Daze reauth")
                errors["base"] = "unknown"
            else:
                if profile["identityId"] != reauth_entry.unique_id:
                    errors["base"] = "wrong_account"
                else:
                    return self.async_update_reload_and_abort(
                        reauth_entry,
                        data_updates={CONF_TOKEN: tokens.as_dict()},
                    )

        return self.async_show_form(
            step_id="reauth_confirm",
            data_schema=vol.Schema({vol.Required(CONF_PASSWORD): PASSWORD_SELECTOR}),
            errors=errors,
        )

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> DazeOptionsFlow:
        return DazeOptionsFlow()


class DazeOptionsFlow(OptionsFlow):
    """Options utilisateur : intervalle, tableau de bord et tarification personnalisée."""

    def __init__(self) -> None:
        self._pending_options: dict[str, Any] = {}

    def _merged_options(self, step_input: dict[str, Any]) -> dict[str, Any]:
        return {
            **self.config_entry.options,
            **self._pending_options,
            **step_input,
        }

    @staticmethod
    def _optional_entity_field(opts: Mapping[str, Any], key: str) -> vol.Optional:
        default_val = opts.get(key)
        if isinstance(default_val, str) and default_val:
            return vol.Optional(key, default=default_val)
        return vol.Optional(key)

    @staticmethod
    def _normalize_optional_entities(
        data: dict[str, Any], keys: tuple[str, ...]
    ) -> dict[str, Any]:
        cleaned = dict(data)
        for key in keys:
            val = cleaned.get(key)
            cleaned[key] = val.strip() if isinstance(val, str) and val.strip() else None
        return cleaned

    def _hc_window_valid(
        self,
        data: Mapping[str, Any],
        *,
        start_key: str,
        end_key: str,
        start_entity_key: str,
        end_entity_key: str,
    ) -> bool:
        start_ent = data.get(start_entity_key)
        end_ent = data.get(end_entity_key)
        if start_ent and end_ent and start_ent == end_ent:
            return False
        start_known = (not start_ent) or (
            parse_entity_time(self.hass, start_ent) is not None
        )
        end_known = (not end_ent) or (parse_entity_time(self.hass, end_ent) is not None)
        if not (start_known and end_known):
            return True
        eff_start = resolve_configured_time(
            self.hass,
            data,
            time_key=start_key,
            entity_key=start_entity_key,
            fallback=time(0, 0),
        )
        eff_end = resolve_configured_time(
            self.hass,
            data,
            time_key=end_key,
            entity_key=end_entity_key,
            fallback=time(0, 0),
        )
        return eff_start != eff_end

    def _hc_windows_schema_fields(self, opts: Mapping[str, Any]) -> dict[Any, Any]:
        return {
            vol.Required(
                OPTION_TARIFF_HC_START,
                default=opts.get(OPTION_TARIFF_HC_START, DEFAULT_TARIFF_HC_START),
            ): TIME_SELECTOR,
            self._optional_entity_field(
                opts, OPTION_TARIFF_HC_START_ENTITY
            ): TIME_ENTITY_SELECTOR,
            vol.Required(
                OPTION_TARIFF_HC_END,
                default=opts.get(OPTION_TARIFF_HC_END, DEFAULT_TARIFF_HC_END),
            ): TIME_SELECTOR,
            self._optional_entity_field(
                opts, OPTION_TARIFF_HC_END_ENTITY
            ): TIME_ENTITY_SELECTOR,
            vol.Optional(
                OPTION_TARIFF_HC2_ENABLED,
                default=bool(
                    opts.get(OPTION_TARIFF_HC2_ENABLED, DEFAULT_TARIFF_HC2_ENABLED)
                ),
            ): bool,
            vol.Optional(
                OPTION_TARIFF_HC2_START,
                default=opts.get(OPTION_TARIFF_HC2_START, DEFAULT_TARIFF_HC2_START),
            ): TIME_SELECTOR,
            self._optional_entity_field(
                opts, OPTION_TARIFF_HC2_START_ENTITY
            ): TIME_ENTITY_SELECTOR,
            vol.Optional(
                OPTION_TARIFF_HC2_END,
                default=opts.get(OPTION_TARIFF_HC2_END, DEFAULT_TARIFF_HC2_END),
            ): TIME_SELECTOR,
            self._optional_entity_field(
                opts, OPTION_TARIFF_HC2_END_ENTITY
            ): TIME_ENTITY_SELECTOR,
        }

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        opts = self.config_entry.options
        if user_input is not None:
            self._pending_options = dict(user_input)
            mode = user_input.get(OPTION_TARIFF_MODE, TARIFF_MODE_API)
            if mode == TARIFF_MODE_FIXED:
                return await self.async_step_tariff_fixed()
            if mode == TARIFF_MODE_TOU:
                return await self.async_step_tariff_tou()
            if mode == TARIFF_MODE_TEMPO:
                return await self.async_step_tariff_tempo()
            return self.async_create_entry(data=self._merged_options({}))

        return self.async_show_form(
            step_id="init",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        CONF_SCAN_INTERVAL,
                        default=int(
                            opts.get(
                                CONF_SCAN_INTERVAL,
                                DEFAULT_SCAN_INTERVAL.total_seconds(),
                            )
                        ),
                    ): vol.All(
                        vol.Coerce(int),
                        vol.Range(
                            min=int(MIN_SCAN_INTERVAL.total_seconds()),
                            max=int(MAX_SCAN_INTERVAL.total_seconds()),
                        ),
                    ),
                    vol.Required(
                        OPTION_TARIFF_MODE,
                        default=opts.get(OPTION_TARIFF_MODE, DEFAULT_TARIFF_MODE),
                    ): TARIFF_MODE_SELECTOR,
                    vol.Optional(
                        OPTION_SHOW_DASHBOARD,
                        default=opts.get(OPTION_SHOW_DASHBOARD, DEFAULT_SHOW_DASHBOARD),
                    ): bool,
                    vol.Optional(
                        OPTION_SHOW_CHART,
                        default=opts.get(OPTION_SHOW_CHART, DEFAULT_SHOW_CHART),
                    ): bool,
                    vol.Optional(
                        OPTION_SHOW_SESSION_STATS,
                        default=opts.get(
                            OPTION_SHOW_SESSION_STATS, DEFAULT_SHOW_SESSION_STATS
                        ),
                    ): bool,
                    vol.Optional(
                        OPTION_SHOW_DIAGNOSTICS,
                        default=opts.get(
                            OPTION_SHOW_DIAGNOSTICS, DEFAULT_SHOW_DIAGNOSTICS
                        ),
                    ): bool,
                    vol.Optional(
                        OPTION_DASHBOARD_THEME,
                        default=opts.get(
                            OPTION_DASHBOARD_THEME, DEFAULT_DASHBOARD_THEME
                        ),
                    ): THEME_SELECTOR,
                    vol.Optional(
                        OPTION_DASHBOARD_LANGUAGE,
                        default=opts.get(
                            OPTION_DASHBOARD_LANGUAGE, DEFAULT_DASHBOARD_LANGUAGE
                        ),
                    ): LANGUAGE_SELECTOR,
                }
            ),
        )

    async def async_step_tariff_fixed(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Configuration d'un tarif fixe manuel (€/kWh)."""
        if user_input is not None:
            return self.async_create_entry(data=self._merged_options(user_input))

        opts = self.config_entry.options
        return self.async_show_form(
            step_id="tariff_fixed",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        OPTION_TARIFF_CURRENCY,
                        default=opts.get(OPTION_TARIFF_CURRENCY, DEFAULT_TARIFF_CURRENCY),
                    ): CURRENCY_SELECTOR,
                    vol.Required(
                        OPTION_TARIFF_FIXED_PRICE,
                        default=float(
                            opts.get(OPTION_TARIFF_FIXED_PRICE, DEFAULT_TARIFF_FIXED_PRICE)
                        ),
                    ): PRICE_SELECTOR,
                }
            ),
        )

    async def async_step_tariff_tou(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Configuration Heures Pleines / Heures Creuses avec plages manuelles ou entités HA."""
        errors: dict[str, str] = {}
        if user_input is not None:
            cleaned = self._normalize_optional_entities(
                user_input,
                (
                    OPTION_TARIFF_HC_START_ENTITY,
                    OPTION_TARIFF_HC_END_ENTITY,
                    OPTION_TARIFF_HC2_START_ENTITY,
                    OPTION_TARIFF_HC2_END_ENTITY,
                ),
            )
            if not self._hc_window_valid(
                cleaned,
                start_key=OPTION_TARIFF_HC_START,
                end_key=OPTION_TARIFF_HC_END,
                start_entity_key=OPTION_TARIFF_HC_START_ENTITY,
                end_entity_key=OPTION_TARIFF_HC_END_ENTITY,
            ):
                errors["base"] = "invalid_time_range"
            elif cleaned.get(OPTION_TARIFF_HC2_ENABLED) and not self._hc_window_valid(
                cleaned,
                start_key=OPTION_TARIFF_HC2_START,
                end_key=OPTION_TARIFF_HC2_END,
                start_entity_key=OPTION_TARIFF_HC2_START_ENTITY,
                end_entity_key=OPTION_TARIFF_HC2_END_ENTITY,
            ):
                errors["base"] = "invalid_time_range"
            else:
                return self.async_create_entry(data=self._merged_options(cleaned))

        opts = self.config_entry.options
        return self.async_show_form(
            step_id="tariff_tou",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        OPTION_TARIFF_CURRENCY,
                        default=opts.get(OPTION_TARIFF_CURRENCY, DEFAULT_TARIFF_CURRENCY),
                    ): CURRENCY_SELECTOR,
                    vol.Required(
                        OPTION_TARIFF_HP_PRICE,
                        default=float(
                            opts.get(OPTION_TARIFF_HP_PRICE, DEFAULT_TARIFF_HP_PRICE)
                        ),
                    ): PRICE_SELECTOR,
                    vol.Required(
                        OPTION_TARIFF_HC_PRICE,
                        default=float(
                            opts.get(OPTION_TARIFF_HC_PRICE, DEFAULT_TARIFF_HC_PRICE)
                        ),
                    ): PRICE_SELECTOR,
                    **self._hc_windows_schema_fields(opts),
                }
            ),
            errors=errors,
        )

    async def async_step_tariff_tempo(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Configuration EDF Tempo (Bleu / Blanc / Rouge × HP / HC + entités couleur & horaires)."""
        errors: dict[str, str] = {}
        if user_input is not None:
            cleaned = self._normalize_optional_entities(
                user_input,
                (
                    OPTION_TARIFF_TEMPO_COLOR_ENTITY,
                    OPTION_TARIFF_HC_START_ENTITY,
                    OPTION_TARIFF_HC_END_ENTITY,
                    OPTION_TARIFF_HC2_START_ENTITY,
                    OPTION_TARIFF_HC2_END_ENTITY,
                ),
            )
            if not self._hc_window_valid(
                cleaned,
                start_key=OPTION_TARIFF_HC_START,
                end_key=OPTION_TARIFF_HC_END,
                start_entity_key=OPTION_TARIFF_HC_START_ENTITY,
                end_entity_key=OPTION_TARIFF_HC_END_ENTITY,
            ):
                errors["base"] = "invalid_time_range"
            elif cleaned.get(OPTION_TARIFF_HC2_ENABLED) and not self._hc_window_valid(
                cleaned,
                start_key=OPTION_TARIFF_HC2_START,
                end_key=OPTION_TARIFF_HC2_END,
                start_entity_key=OPTION_TARIFF_HC2_START_ENTITY,
                end_entity_key=OPTION_TARIFF_HC2_END_ENTITY,
            ):
                errors["base"] = "invalid_time_range"
            else:
                return self.async_create_entry(data=self._merged_options(cleaned))

        opts = self.config_entry.options
        return self.async_show_form(
            step_id="tariff_tempo",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        OPTION_TARIFF_CURRENCY,
                        default=opts.get(OPTION_TARIFF_CURRENCY, DEFAULT_TARIFF_CURRENCY),
                    ): CURRENCY_SELECTOR,
                    self._optional_entity_field(
                        opts, OPTION_TARIFF_TEMPO_COLOR_ENTITY
                    ): TEMPO_ENTITY_SELECTOR,
                    vol.Required(
                        OPTION_TARIFF_TEMPO_DEFAULT_COLOR,
                        default=opts.get(
                            OPTION_TARIFF_TEMPO_DEFAULT_COLOR,
                            DEFAULT_TARIFF_TEMPO_DEFAULT_COLOR,
                        ),
                    ): TEMPO_COLOR_SELECTOR,
                    **self._hc_windows_schema_fields(opts),
                    vol.Required(
                        OPTION_TARIFF_TEMPO_BLUE_HC,
                        default=float(
                            opts.get(
                                OPTION_TARIFF_TEMPO_BLUE_HC,
                                DEFAULT_TARIFF_TEMPO_BLUE_HC,
                            )
                        ),
                    ): PRICE_SELECTOR,
                    vol.Required(
                        OPTION_TARIFF_TEMPO_BLUE_HP,
                        default=float(
                            opts.get(
                                OPTION_TARIFF_TEMPO_BLUE_HP,
                                DEFAULT_TARIFF_TEMPO_BLUE_HP,
                            )
                        ),
                    ): PRICE_SELECTOR,
                    vol.Required(
                        OPTION_TARIFF_TEMPO_WHITE_HC,
                        default=float(
                            opts.get(
                                OPTION_TARIFF_TEMPO_WHITE_HC,
                                DEFAULT_TARIFF_TEMPO_WHITE_HC,
                            )
                        ),
                    ): PRICE_SELECTOR,
                    vol.Required(
                        OPTION_TARIFF_TEMPO_WHITE_HP,
                        default=float(
                            opts.get(
                                OPTION_TARIFF_TEMPO_WHITE_HP,
                                DEFAULT_TARIFF_TEMPO_WHITE_HP,
                            )
                        ),
                    ): PRICE_SELECTOR,
                    vol.Required(
                        OPTION_TARIFF_TEMPO_RED_HC,
                        default=float(
                            opts.get(
                                OPTION_TARIFF_TEMPO_RED_HC, DEFAULT_TARIFF_TEMPO_RED_HC
                            )
                        ),
                    ): PRICE_SELECTOR,
                    vol.Required(
                        OPTION_TARIFF_TEMPO_RED_HP,
                        default=float(
                            opts.get(
                                OPTION_TARIFF_TEMPO_RED_HP, DEFAULT_TARIFF_TEMPO_RED_HP
                            )
                        ),
                    ): PRICE_SELECTOR,
                }
            ),
            errors=errors,
        )
`,
  },
  {
    id: 'tariff.py',
    path: 'custom_components/daze_home/tariff.py',
    language: 'python',
    status: 'added',
    summary: 'Moteur de calcul du tarif électrique personnalisé : API Daze, tarif fixe, Heures Pleines / Heures Creuses (1 ou 2 plages) et EDF Tempo (Bleu / Blanc / Rouge × HP / HC + entité couleur).',
    content: `"""Résolution dynamique du tarif électrique (API, Fixe, HP/HC, EDF Tempo)."""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass
from datetime import date, datetime, time, timedelta
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import (
    CURRENCY_SYMBOLS,
    DEFAULT_TARIFF_CURRENCY,
    DEFAULT_TARIFF_FIXED_PRICE,
    DEFAULT_TARIFF_HC2_ENABLED,
    DEFAULT_TARIFF_HC_PRICE,
    DEFAULT_TARIFF_HP_PRICE,
    DEFAULT_TARIFF_MODE,
    DEFAULT_TARIFF_TEMPO_BLUE_HC,
    DEFAULT_TARIFF_TEMPO_BLUE_HP,
    DEFAULT_TARIFF_TEMPO_DEFAULT_COLOR,
    DEFAULT_TARIFF_TEMPO_RED_HC,
    DEFAULT_TARIFF_TEMPO_RED_HP,
    DEFAULT_TARIFF_TEMPO_WHITE_HC,
    DEFAULT_TARIFF_TEMPO_WHITE_HP,
    DOMAIN,
    OPTION_TARIFF_CURRENCY,
    OPTION_TARIFF_FIXED_PRICE,
    OPTION_TARIFF_HC2_ENABLED,
    OPTION_TARIFF_HC2_END,
    OPTION_TARIFF_HC2_END_ENTITY,
    OPTION_TARIFF_HC2_START,
    OPTION_TARIFF_HC2_START_ENTITY,
    OPTION_TARIFF_HC_END,
    OPTION_TARIFF_HC_END_ENTITY,
    OPTION_TARIFF_HC_PRICE,
    OPTION_TARIFF_HC_START,
    OPTION_TARIFF_HC_START_ENTITY,
    OPTION_TARIFF_HP_PRICE,
    OPTION_TARIFF_MODE,
    OPTION_TARIFF_TEMPO_BLUE_HC,
    OPTION_TARIFF_TEMPO_BLUE_HP,
    OPTION_TARIFF_TEMPO_COLOR_ENTITY,
    OPTION_TARIFF_TEMPO_DEFAULT_COLOR,
    OPTION_TARIFF_TEMPO_RED_HC,
    OPTION_TARIFF_TEMPO_RED_HP,
    OPTION_TARIFF_TEMPO_WHITE_HC,
    OPTION_TARIFF_TEMPO_WHITE_HP,
    TARIFF_MODE_API,
    TARIFF_MODE_FIXED,
    TARIFF_MODE_TEMPO,
    TARIFF_MODE_TOU,
)
from .models import DazeNetwork

_TEMPO_DAY_CACHE_KEY = "_daze_tempo_day_colors"
_TEMPO_STORE_REF_KEY = "_daze_tempo_store"
_TEMPO_STORE_VERSION = 1
_TEMPO_STORE_KEY = f"{DOMAIN}.tempo_colors"
_TEMPO_CACHE_MAX_DAYS = 90
_TEMPO_YESTERDAY_ATTRS = (
    "yesterday",
    "yesterday_color",
    "couleur_veille",
    "previous_color",
)


@dataclass(frozen=True, slots=True)
class TariffResolution:
    """Tarif actif résolu pour l'instant courant."""

    price: float | None
    currency_code: str | None
    currency_symbol: str
    mode: str
    period: str
    tempo_color: str | None
    source: str


def _parse_hhmm_optional(raw: Any) -> time | None:
    """Analyse une chaîne 'HH:MM[:SS]' ou 'HHhMM' en objet datetime.time, sinon None."""
    if isinstance(raw, time):
        return raw.replace(tzinfo=None)
    if not isinstance(raw, str):
        return None
    cleaned = raw.strip().lower().replace("h", ":")
    parts = cleaned.split(":")
    if len(parts) < 2 or len(parts) > 3:
        return None
    try:
        hour = int(parts[0])
        minute = int(parts[1])
        second = int(parts[2]) if len(parts) > 2 and parts[2] else 0
        return time(hour=hour, minute=minute, second=second)
    except ValueError:
        return None


def parse_hhmm(raw: Any, fallback: time) -> time:
    """Analyse une chaîne 'HH:MM[:SS]' en objet datetime.time."""
    parsed = _parse_hhmm_optional(raw)
    return parsed if parsed is not None else fallback


def parse_entity_time(hass: HomeAssistant | None, entity_id: Any) -> time | None:
    """Extrait un horaire depuis une entité Home Assistant (input_datetime, time, sensor)."""
    if hass is None or not isinstance(entity_id, str) or not entity_id:
        return None
    state_obj = hass.states.get(entity_id)
    if state_obj is None:
        return None

    raw_state = getattr(state_obj, "state", None)
    if raw_state not in (None, "unknown", "unavailable", "", "None"):
        direct = _parse_hhmm_optional(raw_state)
        if direct is not None:
            return direct
        if isinstance(raw_state, str):
            try:
                parsed_dt = dt_util.parse_datetime(raw_state)
            except (TypeError, ValueError):
                parsed_dt = None
            if parsed_dt is not None:
                if parsed_dt.tzinfo is not None:
                    return dt_util.as_local(parsed_dt).time().replace(tzinfo=None)
                return parsed_dt.time()

    attrs = getattr(state_obj, "attributes", None) or {}
    hour = attrs.get("hour")
    minute = attrs.get("minute")
    second = attrs.get("second", 0)
    if isinstance(hour, int) and isinstance(minute, int):
        try:
            sec = second if isinstance(second, int) else 0
            return time(hour=hour, minute=minute, second=sec)
        except ValueError:
            return None
    return None


def resolve_configured_time(
    hass: HomeAssistant | None,
    options: Mapping[str, Any],
    *,
    time_key: str,
    entity_key: str,
    fallback: time,
) -> time:
    """Résout un horaire via son entité HA si disponible, sinon via la saisie manuelle."""
    entity_time = parse_entity_time(hass, options.get(entity_key))
    if entity_time is not None:
        return entity_time
    return parse_hhmm(options.get(time_key), fallback)


def configured_hc_entity_ids(options: Mapping[str, Any]) -> list[str]:
    """Liste dédupliquée des entités horaires HC configurées dans les options."""
    keys: list[str] = [OPTION_TARIFF_HC_START_ENTITY, OPTION_TARIFF_HC_END_ENTITY]
    if options.get(OPTION_TARIFF_HC2_ENABLED, DEFAULT_TARIFF_HC2_ENABLED):
        keys.extend([OPTION_TARIFF_HC2_START_ENTITY, OPTION_TARIFF_HC2_END_ENTITY])
    seen: list[str] = []
    for key in keys:
        val = options.get(key)
        if isinstance(val, str) and val and val not in seen:
            seen.append(val)
    return seen


def is_time_in_window(current: time, start: time, end: time) -> bool:
    """Vérifie si current est compris dans [start, end), avec gestion du passage minuit."""
    if start == end:
        return False
    if start < end:
        return start <= current < end
    return current >= start or current < end


def is_offpeak_at(
    local_dt: datetime,
    options: Mapping[str, Any],
    hass: HomeAssistant | None = None,
) -> bool:
    """Détermine si local_dt appartient aux heures creuses configurées."""
    now_t = local_dt.time().replace(tzinfo=None)
    hc_start = resolve_configured_time(
        hass,
        options,
        time_key=OPTION_TARIFF_HC_START,
        entity_key=OPTION_TARIFF_HC_START_ENTITY,
        fallback=time(22, 0),
    )
    hc_end = resolve_configured_time(
        hass,
        options,
        time_key=OPTION_TARIFF_HC_END,
        entity_key=OPTION_TARIFF_HC_END_ENTITY,
        fallback=time(6, 0),
    )
    if is_time_in_window(now_t, hc_start, hc_end):
        return True
    if options.get(OPTION_TARIFF_HC2_ENABLED, DEFAULT_TARIFF_HC2_ENABLED):
        hc2_start = resolve_configured_time(
            hass,
            options,
            time_key=OPTION_TARIFF_HC2_START,
            entity_key=OPTION_TARIFF_HC2_START_ENTITY,
            fallback=time(12, 30),
        )
        hc2_end = resolve_configured_time(
            hass,
            options,
            time_key=OPTION_TARIFF_HC2_END,
            entity_key=OPTION_TARIFF_HC2_END_ENTITY,
            fallback=time(14, 30),
        )
        if is_time_in_window(now_t, hc2_start, hc2_end):
            return True
    return False


def scheduled_change_times(
    options: Mapping[str, Any],
    hass: HomeAssistant | None = None,
) -> list[time]:
    """Liste des horaires quotidiens où le tarif bascule (HP <-> HC / journée Tempo)."""
    mode = options.get(OPTION_TARIFF_MODE, DEFAULT_TARIFF_MODE)
    if mode not in (TARIFF_MODE_TOU, TARIFF_MODE_TEMPO):
        return []
    candidates = [
        resolve_configured_time(
            hass,
            options,
            time_key=OPTION_TARIFF_HC_START,
            entity_key=OPTION_TARIFF_HC_START_ENTITY,
            fallback=time(22, 0),
        ),
        resolve_configured_time(
            hass,
            options,
            time_key=OPTION_TARIFF_HC_END,
            entity_key=OPTION_TARIFF_HC_END_ENTITY,
            fallback=time(6, 0),
        ),
    ]
    if mode == TARIFF_MODE_TEMPO:
        candidates.append(time(6, 0))
    if options.get(OPTION_TARIFF_HC2_ENABLED, DEFAULT_TARIFF_HC2_ENABLED):
        candidates.append(
            resolve_configured_time(
                hass,
                options,
                time_key=OPTION_TARIFF_HC2_START,
                entity_key=OPTION_TARIFF_HC2_START_ENTITY,
                fallback=time(12, 30),
            )
        )
        candidates.append(
            resolve_configured_time(
                hass,
                options,
                time_key=OPTION_TARIFF_HC2_END,
                entity_key=OPTION_TARIFF_HC2_END_ENTITY,
                fallback=time(14, 30),
            )
        )

    unique: list[time] = []
    for item in candidates:
        trimmed = time(item.hour, item.minute, 0)
        if trimmed not in unique:
            unique.append(trimmed)
    return unique


def normalize_tempo_color(raw: Any, fallback: str = "blue") -> str:
    """Normalise une couleur Tempo (fr/en) vers 'blue', 'white' ou 'red'."""
    if not raw:
        return fallback
    val = str(raw).strip().lower()
    if "rouge" in val or "red" in val:
        return "red"
    if "blanc" in val or "white" in val:
        return "white"
    if "bleu" in val or "blue" in val:
        return "blue"
    return fallback


def tempo_effective_date(local_dt: datetime) -> date:
    """Retourne la date Tempo active (la journée EDF Tempo s'étend de 06:00 à 06:00)."""
    if local_dt.time().replace(tzinfo=None) < time(6, 0):
        return (local_dt - timedelta(days=1)).date()
    return local_dt.date()


def _can_use_store(hass: HomeAssistant | None) -> bool:
    if hass is None:
        return False
    return bool(
        getattr(hass, "_enable_test_store", False)
        or (
            hasattr(hass, "bus")
            and hasattr(hass, "loop")
            and hasattr(getattr(hass, "config", None), "path")
        )
    )


def _get_tempo_cache(hass: HomeAssistant) -> dict[str, dict[date, str]] | None:
    hass_data = getattr(hass, "data", None)
    if not isinstance(hass_data, dict):
        return None
    return hass_data.setdefault(_TEMPO_DAY_CACHE_KEY, {})


def _serialize_tempo_cache(
    cache: Mapping[str, Mapping[date, str]],
) -> dict[str, dict[str, str]]:
    payload: dict[str, dict[str, str]] = {}
    for entity_id, day_map in cache.items():
        if not isinstance(entity_id, str) or not isinstance(day_map, Mapping):
            continue
        sorted_days = sorted(day_map.items(), key=lambda kv: kv[0])[-_TEMPO_CACHE_MAX_DAYS:]
        if sorted_days:
            payload[entity_id] = {d.isoformat(): col for d, col in sorted_days}
    return payload


def _schedule_tempo_save(hass: HomeAssistant) -> None:
    hass_data = getattr(hass, "data", None)
    if not isinstance(hass_data, dict):
        return
    store = hass_data.get(_TEMPO_STORE_REF_KEY)
    if store is None:
        return
    store.async_delay_save(
        lambda: _serialize_tempo_cache(hass_data.get(_TEMPO_DAY_CACHE_KEY, {})),
        5,
    )


async def async_load_tempo_cache(hass: HomeAssistant) -> None:
    """Charge le cache persistant des couleurs Tempo journalières depuis .storage."""
    cache = _get_tempo_cache(hass)
    if cache is None or not _can_use_store(hass):
        return
    hass_data = hass.data
    store = hass_data.get(_TEMPO_STORE_REF_KEY)
    if store is None:
        store = Store(hass, _TEMPO_STORE_VERSION, _TEMPO_STORE_KEY)
        hass_data[_TEMPO_STORE_REF_KEY] = store
    raw = await store.async_load()
    if not isinstance(raw, Mapping):
        return
    for entity_id, day_map in raw.items():
        if not isinstance(entity_id, str) or not isinstance(day_map, Mapping):
            continue
        target = cache.setdefault(entity_id, {})
        for day_str, color in day_map.items():
            if not isinstance(day_str, str) or not isinstance(color, str):
                continue
            try:
                parsed_day = date.fromisoformat(day_str)
            except ValueError:
                continue
            target.setdefault(parsed_day, normalize_tempo_color(color))


async def async_save_tempo_cache(hass: HomeAssistant) -> None:
    """Persiste immédiatement les couleurs Tempo mémorisées sur disque."""
    hass_data = getattr(hass, "data", None)
    if not isinstance(hass_data, dict):
        return
    store = hass_data.get(_TEMPO_STORE_REF_KEY)
    if store is None:
        return
    await store.async_save(
        _serialize_tempo_cache(hass_data.get(_TEMPO_DAY_CACHE_KEY, {}))
    )


def record_tempo_color(
    hass: HomeAssistant,
    color_entity: str,
    effective_day: date,
    color: str,
) -> None:
    """Mémorise la couleur Tempo d'une journée (06:00->06:00) et planifie l'écriture disque."""
    cache = _get_tempo_cache(hass)
    if cache is None or not color_entity:
        return
    entity_cache = cache.setdefault(color_entity, {})
    if entity_cache.get(effective_day) == color:
        return
    entity_cache[effective_day] = color
    if len(entity_cache) > _TEMPO_CACHE_MAX_DAYS:
        for old_day in sorted(entity_cache.keys())[:-_TEMPO_CACHE_MAX_DAYS]:
            entity_cache.pop(old_day, None)
    _schedule_tempo_save(hass)


def get_cached_tempo_color(
    hass: HomeAssistant | None,
    color_entity: Any,
    effective_day: date,
) -> str | None:
    """Retourne la couleur Tempo mémorisée pour une journée Tempo donnée, sinon None."""
    if hass is None or not isinstance(color_entity, str) or not color_entity:
        return None
    hass_data = getattr(hass, "data", None)
    if not isinstance(hass_data, dict):
        return None
    cache = hass_data.get(_TEMPO_DAY_CACHE_KEY)
    if not isinstance(cache, Mapping):
        return None
    entity_cache = cache.get(color_entity)
    if not isinstance(entity_cache, Mapping):
        return None
    return entity_cache.get(effective_day)


def _resolve_tempo_color(
    hass: HomeAssistant,
    color_entity: Any,
    local_dt: datetime,
    fallback_color: str,
) -> str:
    """Résout la couleur Tempo en conservant la couleur de la veille entre 00:00 et 06:00."""
    if not isinstance(color_entity, str) or not color_entity:
        return fallback_color

    state_obj = hass.states.get(color_entity)
    raw_entity_color: str | None = None
    attrs: Mapping[str, Any] = {}
    if state_obj is not None:
        attrs = getattr(state_obj, "attributes", None) or {}
        if state_obj.state not in ("unknown", "unavailable", ""):
            raw_entity_color = state_obj.state

    now_t = local_dt.time().replace(tzinfo=None)
    effective_day = tempo_effective_date(local_dt)

    if now_t >= time(6, 0):
        color = normalize_tempo_color(raw_entity_color, fallback_color)
        if raw_entity_color is not None:
            record_tempo_color(hass, color_entity, effective_day, color)
        return color

    # Entre 00:00 et 05:59 : on conserve la couleur de la journée Tempo commencée la veille à 06:00.
    for attr_name in _TEMPO_YESTERDAY_ATTRS:
        attr_val = attrs.get(attr_name)
        if attr_val not in (None, "", "unknown", "unavailable"):
            y_color = normalize_tempo_color(attr_val, fallback_color)
            record_tempo_color(hass, color_entity, effective_day, y_color)
            return y_color

    cached_color = get_cached_tempo_color(hass, color_entity, effective_day)
    if cached_color is not None:
        return cached_color

    # Si l'entité source a basculé après minuit sans cache préalable, on évite de prendre la couleur du jour suivant.
    last_changed = getattr(state_obj, "last_changed", None) if state_obj else None
    if isinstance(last_changed, datetime):
        changed_local = dt_util.as_local(last_changed)
        if changed_local.date() == local_dt.date() and changed_local.time().replace(
            tzinfo=None
        ) < time(6, 0):
            return fallback_color

    return normalize_tempo_color(raw_entity_color, fallback_color)


def _to_price(raw: Any, fallback: float) -> float:
    try:
        return round(float(raw), 4)
    except (TypeError, ValueError):
        return fallback


def resolve_tariff(
    hass: HomeAssistant,
    options: Mapping[str, Any],
    network: DazeNetwork | None,
    at_dt: datetime | None = None,
    *,
    tempo_color_override: str | None = None,
) -> TariffResolution:
    """Calcule le tarif actif selon la configuration utilisateur ou l'API Daze."""
    mode = str(options.get(OPTION_TARIFF_MODE, DEFAULT_TARIFF_MODE))
    api_currency_code = network.currency.code if network else None
    api_currency_symbol = (network.currency.symbol if network else None) or "€"
    api_price = network.price_energy if network else None

    if mode == TARIFF_MODE_API:
        return TariffResolution(
            price=api_price,
            currency_code=api_currency_code,
            currency_symbol=api_currency_symbol,
            mode=TARIFF_MODE_API,
            period="api",
            tempo_color=None,
            source="api",
        )

    currency_code = str(
        options.get(OPTION_TARIFF_CURRENCY)
        or api_currency_code
        or DEFAULT_TARIFF_CURRENCY
    )
    currency_symbol = CURRENCY_SYMBOLS.get(currency_code, api_currency_symbol or "€")

    if mode == TARIFF_MODE_FIXED:
        price = _to_price(
            options.get(OPTION_TARIFF_FIXED_PRICE), DEFAULT_TARIFF_FIXED_PRICE
        )
        return TariffResolution(
            price=price,
            currency_code=currency_code,
            currency_symbol=currency_symbol,
            mode=TARIFF_MODE_FIXED,
            period="fixed",
            tempo_color=None,
            source="custom",
        )

    local_dt = dt_util.as_local(at_dt) if at_dt is not None else dt_util.now()
    is_hc = is_offpeak_at(local_dt, options, hass=hass)
    period = "hc" if is_hc else "hp"

    if mode == TARIFF_MODE_TOU:
        price = (
            _to_price(options.get(OPTION_TARIFF_HC_PRICE), DEFAULT_TARIFF_HC_PRICE)
            if is_hc
            else _to_price(options.get(OPTION_TARIFF_HP_PRICE), DEFAULT_TARIFF_HP_PRICE)
        )
        return TariffResolution(
            price=price,
            currency_code=currency_code,
            currency_symbol=currency_symbol,
            mode=TARIFF_MODE_TOU,
            period=period,
            tempo_color=None,
            source="custom",
        )

    # Mode EDF Tempo (journée de 06:00 à 06:00)
    fallback_color = normalize_tempo_color(
        options.get(OPTION_TARIFF_TEMPO_DEFAULT_COLOR),
        DEFAULT_TARIFF_TEMPO_DEFAULT_COLOR,
    )
    if tempo_color_override is not None:
        color = normalize_tempo_color(tempo_color_override, fallback_color)
    else:
        color = _resolve_tempo_color(
            hass,
            options.get(OPTION_TARIFF_TEMPO_COLOR_ENTITY),
            local_dt,
            fallback_color,
        )

    tempo_table: dict[tuple[str, str], tuple[str, float]] = {
        ("blue", "hc"): (OPTION_TARIFF_TEMPO_BLUE_HC, DEFAULT_TARIFF_TEMPO_BLUE_HC),
        ("blue", "hp"): (OPTION_TARIFF_TEMPO_BLUE_HP, DEFAULT_TARIFF_TEMPO_BLUE_HP),
        ("white", "hc"): (OPTION_TARIFF_TEMPO_WHITE_HC, DEFAULT_TARIFF_TEMPO_WHITE_HC),
        ("white", "hp"): (OPTION_TARIFF_TEMPO_WHITE_HP, DEFAULT_TARIFF_TEMPO_WHITE_HP),
        ("red", "hc"): (OPTION_TARIFF_TEMPO_RED_HC, DEFAULT_TARIFF_TEMPO_RED_HC),
        ("red", "hp"): (OPTION_TARIFF_TEMPO_RED_HP, DEFAULT_TARIFF_TEMPO_RED_HP),
    }
    opt_key, default_price = tempo_table[(color, period)]
    price = _to_price(options.get(opt_key), default_price)

    return TariffResolution(
        price=price,
        currency_code=currency_code,
        currency_symbol=currency_symbol,
        mode=TARIFF_MODE_TEMPO,
        period=period,
        tempo_color=color,
        source="custom",
    )
`,
  },
  {
    id: 'models.py',
    path: 'custom_components/daze_home/models.py',
    language: 'python',
    status: 'modified',
    summary: 'Modélisation des champs API déjà reçus (is_scheduled_paused, is_smart_tariff_paused, delivered_energy_wh, eco_mode_enabled, dpm, etc.) et helper copy_remote_info_from.',
    content: `"""Modèles de données pour le backend REST Daze."""

from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class DazeCurrency:
    code: str | None
    symbol: str | None

    @classmethod
    def from_dict(cls, raw: dict | None) -> DazeCurrency:
        raw = raw or {}
        return cls(code=raw.get("code"), symbol=raw.get("symbol"))


@dataclass
class DazeNetwork:
    """Un « réseau » Daze correspond à un site / une installation physique."""

    uid: str
    name: str | None
    address: str | None
    city: str | None
    country: str | None
    time_zone: str | None
    currency: DazeCurrency
    energy_cost: float | None
    price_energy: float | None
    is_photovoltaic: bool
    grid_is_three_phase: bool
    supply_max_power: int | None
    num_evses_in_network: int | None
    eco_mode_enabled: bool = False
    smart_tariff_enabled: bool = False

    @classmethod
    def from_dict(cls, raw: dict) -> DazeNetwork:
        return cls(
            uid=raw["uid"],
            name=raw.get("name"),
            address=raw.get("address"),
            city=raw.get("city"),
            country=raw.get("country"),
            time_zone=raw.get("timeZone"),
            currency=DazeCurrency.from_dict(raw.get("currency")),
            energy_cost=raw.get("energyCost"),
            price_energy=raw.get("priceEnergy"),
            is_photovoltaic=bool(raw.get("isPhotovoltaic", False)),
            grid_is_three_phase=bool(raw.get("gridIsThreePhase", False)),
            supply_max_power=raw.get("supplyMaxPower"),
            num_evses_in_network=raw.get("numEvsesInNetwork"),
            eco_mode_enabled=bool(raw.get("ecoModeEnabled", False)),
            smart_tariff_enabled=bool(raw.get("smartTariffEnabled", False)),
        )


@dataclass
class DazeSocket:
    """Connecteur de charge rattaché à une borne (EVSE)."""

    id: str
    serial_number: str
    is_primary: bool
    last_status: int | None
    operation_mode: int | None
    last_power: int | None  # W
    last_energy: int | None  # Wh, session courante/dernière
    last_max_charging_current: int | None  # mA
    last_charging_current_l1: int | None  # mA
    last_charging_current_l2: int | None  # mA
    last_charging_current_l3: int | None  # mA
    last_ac_voltage_l1: int | None  # V
    last_ac_voltage_l2: int | None  # V
    last_ac_voltage_l3: int | None  # V
    last_board_temperature: int | None  # °C
    last_case_temperature: int | None  # °C
    last_fan_status: int | None
    last_session_id: int | None
    last_attributes_updated_on: str | None

    # Données issues de GET /v3/sockets/{serial}/remoteInfo
    evse_state: int | None = None
    evse_suspension_reason: int | None = None
    evse_system_error: int | None = None
    is_paused: bool | None = None
    is_scheduled_paused: bool | None = None
    is_smart_tariff_paused: bool | None = None
    active: bool | None = None

    # Données issues de remoteInfo.chargeSession
    session_id: int | None = None
    session_start_time: str | None = None
    session_charge_time: str | None = None
    session_energy_wh: int | None = None
    session_user_name: str | None = None
    currently_charging_three_phase: bool | None = None

    # Données issues de GET /v3/evses/{serial}/commandAuthorizations
    available_charge_command: int | None = None

    @classmethod
    def from_dict(cls, raw: dict) -> DazeSocket:
        return cls(
            id=raw["id"],
            serial_number=raw["serialNumber"],
            is_primary=bool(raw.get("isPrimary", False)),
            last_status=raw.get("lastStatus"),
            operation_mode=raw.get("operationMode"),
            last_power=raw.get("lastPower"),
            last_energy=raw.get("lastEnergy"),
            last_max_charging_current=raw.get("lastMaxChargingCurrent"),
            last_charging_current_l1=raw.get("lastChargingCurrentInstantL1"),
            last_charging_current_l2=raw.get("lastChargingCurrentInstantL2"),
            last_charging_current_l3=raw.get("lastChargingCurrentInstantL3"),
            last_ac_voltage_l1=raw.get("lastACVoltageL1"),
            last_ac_voltage_l2=raw.get("lastACVoltageL2"),
            last_ac_voltage_l3=raw.get("lastACVoltageL3"),
            last_board_temperature=raw.get("lastBoardL1Temperature"),
            last_case_temperature=raw.get("lastCaseTemperature"),
            last_fan_status=raw.get("lastFanStatus"),
            last_session_id=raw.get("lastSessionId"),
            last_attributes_updated_on=raw.get("lastAttributesUpdatedOn"),
        )

    def apply_remote_info(self, raw: dict) -> None:
        self.evse_state = raw.get("evseState")
        self.evse_suspension_reason = raw.get("evseSuspensionReason")
        self.evse_system_error = raw.get("evseSystemError")
        self.is_paused = raw.get("isPaused")
        self.is_scheduled_paused = raw.get("isScheduledPaused")
        self.is_smart_tariff_paused = raw.get("isSmartTariffPaused")
        self.active = raw.get("active")

        charge_session = raw.get("chargeSession") or {}
        self.session_id = charge_session.get("sessionId")
        self.session_start_time = charge_session.get("startTime")
        self.session_charge_time = charge_session.get("chargeTime")
        self.session_energy_wh = charge_session.get("deliveredEnergyAsWattHour")
        self.currently_charging_three_phase = charge_session.get(
            "currentlyChargingInThreePhase"
        )
        user = charge_session.get("user") or {}
        parts = [user.get("userName"), user.get("userSurname")]
        self.session_user_name = " ".join(p for p in parts if p) or None

    def copy_remote_info_from(self, other: DazeSocket) -> None:
        """Préserve les données remoteInfo précédentes lors d'un échec partiel."""
        self.evse_state = other.evse_state
        self.evse_suspension_reason = other.evse_suspension_reason
        self.evse_system_error = other.evse_system_error
        self.is_paused = other.is_paused
        self.is_scheduled_paused = other.is_scheduled_paused
        self.is_smart_tariff_paused = other.is_smart_tariff_paused
        self.active = other.active
        self.session_id = other.session_id
        self.session_start_time = other.session_start_time
        self.session_charge_time = other.session_charge_time
        self.session_energy_wh = other.session_energy_wh
        self.session_user_name = other.session_user_name
        self.currently_charging_three_phase = other.currently_charging_three_phase

    def apply_command_authorization(self, available_charge_command: int | None) -> None:
        self.available_charge_command = available_charge_command


@dataclass
class DazeEvse:
    """Borne de recharge Dazebox."""

    serial_number: str
    evse_name: str | None
    device_profile: str | None
    software_version: str | None
    firmware_version: str | None
    wifi_enabled: bool
    wifi_ssid: str | None
    evse_is_three_phase: bool
    active: bool
    last_supply_grid_instant_current_l1: int | None
    last_supply_grid_instant_current_l2: int | None
    last_supply_grid_instant_current_l3: int | None
    eco_mode_enabled: bool = False
    is_dynamic_load_management_on: bool = False
    autostart: bool = False
    dpm: bool = False
    sockets: list[DazeSocket] = field(default_factory=list)

    @classmethod
    def from_dict(cls, raw: dict) -> DazeEvse:
        return cls(
            serial_number=raw["serialNumber"],
            evse_name=raw.get("evseName"),
            device_profile=raw.get("deviceProfile"),
            software_version=raw.get("softwareVersion"),
            firmware_version=raw.get("firmwareVersion"),
            wifi_enabled=bool(raw.get("wifiEnabled", False)),
            wifi_ssid=raw.get("wifiSSID"),
            evse_is_three_phase=bool(raw.get("evseIsThreePhase", False)),
            active=bool(raw.get("active", False)),
            last_supply_grid_instant_current_l1=raw.get(
                "lastSupplyGridInstantCurrentL1"
            ),
            last_supply_grid_instant_current_l2=raw.get(
                "lastSupplyGridInstantCurrentL2"
            ),
            last_supply_grid_instant_current_l3=raw.get(
                "lastSupplyGridInstantCurrentL3"
            ),
            eco_mode_enabled=bool(raw.get("ecoModeEnabled", False)),
            is_dynamic_load_management_on=bool(
                raw.get("isDynamicLoadManagementOn", False)
            ),
            autostart=bool(raw.get("autostart", False)),
            dpm=bool(raw.get("dpm", False)),
            sockets=[DazeSocket.from_dict(s) for s in raw.get("sockets", [])],
        )


@dataclass
class DazeNetworkData:
    network: DazeNetwork
    evses: list[DazeEvse] = field(default_factory=list)


@dataclass
class DazeAccountData:
    identity_id: str
    networks: dict[str, DazeNetworkData] = field(default_factory=dict)
`,
  },
  {
    id: 'entity.py',
    path: 'custom_components/daze_home/entity.py',
    language: 'python',
    status: 'modified',
    summary: 'Garde défensive coordinator.data is None dans _network_data pour éviter tout AttributeError.',
    content: `"""Classes de base pour les entités Daze (réseau / borne / prise)."""

from __future__ import annotations

from dataclasses import dataclass, field

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import DazeCoordinator
from .models import DazeAccountData, DazeEvse, DazeNetwork, DazeNetworkData, DazeSocket


@dataclass(slots=True)
class DazeDeviceIds:
    """Identifiants internes du registre d'appareils créés hiérarchiquement."""

    network_ids: dict[str, str] = field(default_factory=dict)
    evse_ids: dict[str, str] = field(default_factory=dict)
    socket_ids: dict[str, str] = field(default_factory=dict)


def network_device_info(network: DazeNetwork) -> DeviceInfo:
    return DeviceInfo(
        identifiers={(DOMAIN, network.uid)},
        name=network.name or network.uid,
        manufacturer="Daze",
        model="Réseau",
    )


def evse_device_info(
    network: DazeNetwork,
    evse: DazeEvse,
    *,
    via_device_id: str | None = None,
) -> DeviceInfo:
    return DeviceInfo(
        identifiers={(DOMAIN, evse.serial_number)},
        name=evse.evse_name or evse.serial_number,
        manufacturer="Daze",
        model=evse.device_profile or "Dazebox",
        sw_version=evse.software_version,
        hw_version=evse.firmware_version,
        serial_number=evse.serial_number,
        via_device_id=via_device_id,
    )


def socket_device_info(
    evse: DazeEvse,
    socket: DazeSocket,
    *,
    via_device_id: str | None = None,
) -> DeviceInfo:
    return DeviceInfo(
        identifiers={(DOMAIN, socket.id)},
        name=f"{evse.evse_name or evse.serial_number} - {socket.serial_number}",
        manufacturer="Daze",
        model="Prise",
        via_device_id=via_device_id,
    )


@callback
def sync_ensure_devices(
    hass: HomeAssistant,
    entry: ConfigEntry,
    data: DazeAccountData,
) -> DazeDeviceIds:
    """Crée d'abord les appareils parents puis lie les enfants via via_device_id."""
    dev_reg = dr.async_get(hass)
    ids = DazeDeviceIds()

    for network_uid, network_data in data.networks.items():
        network = network_data.network
        net_dev = dev_reg.async_get_or_create(
            config_entry_id=entry.entry_id,
            identifiers={(DOMAIN, network.uid)},
            name=network.name or network.uid,
            manufacturer="Daze",
            model="Réseau",
        )
        ids.network_ids[network_uid] = net_dev.id

        for evse in network_data.evses:
            evse_dev = dev_reg.async_get_or_create(
                config_entry_id=entry.entry_id,
                identifiers={(DOMAIN, evse.serial_number)},
                name=evse.evse_name or evse.serial_number,
                manufacturer="Daze",
                model=evse.device_profile or "Dazebox",
                sw_version=evse.software_version,
                hw_version=evse.firmware_version,
                serial_number=evse.serial_number,
                via_device_id=net_dev.id,
            )
            ids.evse_ids[evse.serial_number] = evse_dev.id

            for socket in evse.sockets:
                socket_dev = dev_reg.async_get_or_create(
                    config_entry_id=entry.entry_id,
                    identifiers={(DOMAIN, socket.id)},
                    name=f"{evse.evse_name or evse.serial_number} - {socket.serial_number}",
                    manufacturer="Daze",
                    model="Prise",
                    via_device_id=evse_dev.id,
                )
                ids.socket_ids[socket.id] = socket_dev.id

    return ids


class DazeEntity(CoordinatorEntity[DazeCoordinator]):
    """Base commune pour toutes les entités Daze."""

    _attr_has_entity_name = True

    def __init__(self, coordinator: DazeCoordinator, network_uid: str) -> None:
        super().__init__(coordinator)
        self._network_uid = network_uid

    @property
    def _network_data(self) -> DazeNetworkData | None:
        if self.coordinator.data is None:
            return None
        return self.coordinator.data.networks.get(self._network_uid)


class DazeNetworkEntity(DazeEntity):
    @property
    def _network(self) -> DazeNetwork | None:
        data = self._network_data
        return data.network if data is not None else None

    @property
    def available(self) -> bool:
        return super().available and self._network is not None


class DazeEvseEntity(DazeEntity):
    def __init__(
        self, coordinator: DazeCoordinator, network_uid: str, evse_serial: str
    ) -> None:
        super().__init__(coordinator, network_uid)
        self._evse_serial = evse_serial

    @property
    def _evse(self) -> DazeEvse | None:
        data = self._network_data
        if data is None:
            return None
        return next(
            (e for e in data.evses if e.serial_number == self._evse_serial), None
        )

    @property
    def available(self) -> bool:
        return super().available and self._evse is not None


class DazeSocketEntity(DazeEvseEntity):
    def __init__(
        self,
        coordinator: DazeCoordinator,
        network_uid: str,
        evse_serial: str,
        socket_id: str,
    ) -> None:
        super().__init__(coordinator, network_uid, evse_serial)
        self._socket_id = socket_id

    @property
    def _socket(self) -> DazeSocket | None:
        evse = self._evse
        if evse is None:
            return None
        return next((s for s in evse.sockets if s.id == self._socket_id), None)

    @property
    def available(self) -> bool:
        return super().available and self._socket is not None
`,
  },
];
