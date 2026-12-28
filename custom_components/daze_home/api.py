"""Client REST pour le backend Daze (webapi.dazeservice.com)."""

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
                            f"Non-JSON response on {method} {path} "
                            f"(HTTP {resp.status}): {body[:200]}"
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
