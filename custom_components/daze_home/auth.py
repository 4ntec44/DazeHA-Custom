"""Authentification AWS Cognito pour le backend Daze."""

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
