"""Config flow et options pour l'intégration Daze."""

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
