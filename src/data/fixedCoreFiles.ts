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
from .panel import (
    async_register_dashboard,
    async_register_frontend_assets,
    async_unregister_dashboard,
)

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
    )
    await coordinator.async_config_entry_first_refresh()

    entry.runtime_data = coordinator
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


async def _async_update_listener(hass: HomeAssistant, entry: DazeConfigEntry) -> None:
    """Applique la mise à jour d'options à chaud sans recharger les entités."""
    coordinator = entry.runtime_data
    scan_interval = _scan_interval(entry)
    if coordinator.update_interval != scan_interval:
        coordinator.update_interval = scan_interval
        await coordinator.async_request_refresh()

    await async_register_frontend_assets(hass)
    if entry.options.get(OPTION_SHOW_DASHBOARD, DEFAULT_SHOW_DASHBOARD):
        await async_register_dashboard(hass)
    else:
        async_unregister_dashboard(hass)


async def async_unload_entry(hass: HomeAssistant, entry: DazeConfigEntry) -> bool:
    """Décharge proprement l'intégration et retire le panneau si plus aucune entrée."""
    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok:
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
        refreshed = False
        retries_left = REQUEST_TIMEOUT_RETRIES

        while True:
            try:
                token = await self._auth.async_get_access_token()
            except DazeAuthError as err:
                raise ConfigEntryAuthFailed(str(err)) from err

            try:
                async with self._session.request(
                    method,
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
                        return None

                    if resp.status >= 400:
                        text = await resp.text()
                        raise DazeCannotConnectError(
                            f"{method} {path} -> HTTP {resp.status}: {text[:300]}"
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
    ) -> None:
        super().__init__(
            hass,
            _LOGGER,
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
    TextSelector,
    TextSelectorConfig,
    TextSelectorType,
)

from .auth import CognitoDirectAuthStrategy, DazeAuth, TokenSet
from .api import DazeApiClient
from .const import (
    CONF_SCAN_INTERVAL,
    CONF_TOKEN,
    DEFAULT_DASHBOARD_LANGUAGE,
    DEFAULT_DASHBOARD_THEME,
    DEFAULT_SCAN_INTERVAL,
    DEFAULT_SHOW_CHART,
    DEFAULT_SHOW_DASHBOARD,
    DEFAULT_SHOW_DIAGNOSTICS,
    DEFAULT_SHOW_SESSION_STATS,
    DOMAIN,
    MAX_SCAN_INTERVAL,
    MIN_SCAN_INTERVAL,
    OPTION_DASHBOARD_LANGUAGE,
    OPTION_DASHBOARD_THEME,
    OPTION_SHOW_CHART,
    OPTION_SHOW_DASHBOARD,
    OPTION_SHOW_DIAGNOSTICS,
    OPTION_SHOW_SESSION_STATS,
)
from .exceptions import DazeCannotConnectError, DazeInvalidAuthError

_LOGGER = logging.getLogger(__name__)

PASSWORD_SELECTOR = TextSelector(TextSelectorConfig(type=TextSelectorType.PASSWORD))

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
    """Options utilisateur (intervalle de rafraîchissement et tableau de bord)."""

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(data=user_input)

        opts = self.config_entry.options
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
                    ): vol.In(["auto", "dark", "light"]),
                    vol.Optional(
                        OPTION_DASHBOARD_LANGUAGE,
                        default=opts.get(
                            OPTION_DASHBOARD_LANGUAGE, DEFAULT_DASHBOARD_LANGUAGE
                        ),
                    ): vol.In(["auto", "fr", "en", "it", "es", "zh", "ja"]),
                }
            ),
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

from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import DazeCoordinator
from .models import DazeEvse, DazeNetwork, DazeNetworkData, DazeSocket


def network_device_info(network: DazeNetwork) -> DeviceInfo:
    return DeviceInfo(
        identifiers={(DOMAIN, network.uid)},
        name=network.name or network.uid,
        manufacturer="Daze",
        model="Réseau",
    )


def evse_device_info(network: DazeNetwork, evse: DazeEvse) -> DeviceInfo:
    return DeviceInfo(
        identifiers={(DOMAIN, evse.serial_number)},
        name=evse.evse_name or evse.serial_number,
        manufacturer="Daze",
        model=evse.device_profile or "Dazebox",
        sw_version=evse.software_version,
        hw_version=evse.firmware_version,
        serial_number=evse.serial_number,
        via_device=(DOMAIN, network.uid),
    )


def socket_device_info(evse: DazeEvse, socket: DazeSocket) -> DeviceInfo:
    return DeviceInfo(
        identifiers={(DOMAIN, socket.id)},
        name=f"{evse.evse_name or evse.serial_number} - {socket.serial_number}",
        manufacturer="Daze",
        model="Prise",
        via_device=(DOMAIN, evse.serial_number),
    )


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
