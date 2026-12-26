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
    OPTION_TARIFF_HC2_START,
    OPTION_TARIFF_HC_END,
    OPTION_TARIFF_HC_PRICE,
    OPTION_TARIFF_HC_START,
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
        """Configuration Heures Pleines / Heures Creuses avec plages horaires."""
        errors: dict[str, str] = {}
        if user_input is not None:
            if user_input[OPTION_TARIFF_HC_START] == user_input[OPTION_TARIFF_HC_END]:
                errors["base"] = "invalid_time_range"
            elif (
                user_input.get(OPTION_TARIFF_HC2_ENABLED)
                and user_input.get(OPTION_TARIFF_HC2_START)
                == user_input.get(OPTION_TARIFF_HC2_END)
            ):
                errors["base"] = "invalid_time_range"
            else:
                return self.async_create_entry(data=self._merged_options(user_input))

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
                    vol.Required(
                        OPTION_TARIFF_HC_START,
                        default=opts.get(OPTION_TARIFF_HC_START, DEFAULT_TARIFF_HC_START),
                    ): TIME_SELECTOR,
                    vol.Required(
                        OPTION_TARIFF_HC_END,
                        default=opts.get(OPTION_TARIFF_HC_END, DEFAULT_TARIFF_HC_END),
                    ): TIME_SELECTOR,
                    vol.Optional(
                        OPTION_TARIFF_HC2_ENABLED,
                        default=bool(
                            opts.get(
                                OPTION_TARIFF_HC2_ENABLED, DEFAULT_TARIFF_HC2_ENABLED
                            )
                        ),
                    ): bool,
                    vol.Optional(
                        OPTION_TARIFF_HC2_START,
                        default=opts.get(
                            OPTION_TARIFF_HC2_START, DEFAULT_TARIFF_HC2_START
                        ),
                    ): TIME_SELECTOR,
                    vol.Optional(
                        OPTION_TARIFF_HC2_END,
                        default=opts.get(OPTION_TARIFF_HC2_END, DEFAULT_TARIFF_HC2_END),
                    ): TIME_SELECTOR,
                }
            ),
            errors=errors,
        )

    async def async_step_tariff_tempo(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Configuration EDF Tempo (Bleu / Blanc / Rouge × HP / HC + entité couleur)."""
        errors: dict[str, str] = {}
        if user_input is not None:
            if user_input[OPTION_TARIFF_HC_START] == user_input[OPTION_TARIFF_HC_END]:
                errors["base"] = "invalid_time_range"
            else:
                cleaned = dict(user_input)
                if not cleaned.get(OPTION_TARIFF_TEMPO_COLOR_ENTITY):
                    cleaned[OPTION_TARIFF_TEMPO_COLOR_ENTITY] = None
                return self.async_create_entry(data=self._merged_options(cleaned))

        opts = self.config_entry.options
        entity_default = opts.get(OPTION_TARIFF_TEMPO_COLOR_ENTITY)
        color_entity_field = (
            vol.Optional(OPTION_TARIFF_TEMPO_COLOR_ENTITY, default=entity_default)
            if entity_default
            else vol.Optional(OPTION_TARIFF_TEMPO_COLOR_ENTITY)
        )
        return self.async_show_form(
            step_id="tariff_tempo",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        OPTION_TARIFF_CURRENCY,
                        default=opts.get(OPTION_TARIFF_CURRENCY, DEFAULT_TARIFF_CURRENCY),
                    ): CURRENCY_SELECTOR,
                    color_entity_field: TEMPO_ENTITY_SELECTOR,
                    vol.Required(
                        OPTION_TARIFF_TEMPO_DEFAULT_COLOR,
                        default=opts.get(
                            OPTION_TARIFF_TEMPO_DEFAULT_COLOR,
                            DEFAULT_TARIFF_TEMPO_DEFAULT_COLOR,
                        ),
                    ): TEMPO_COLOR_SELECTOR,
                    vol.Required(
                        OPTION_TARIFF_HC_START,
                        default=opts.get(OPTION_TARIFF_HC_START, DEFAULT_TARIFF_HC_START),
                    ): TIME_SELECTOR,
                    vol.Required(
                        OPTION_TARIFF_HC_END,
                        default=opts.get(OPTION_TARIFF_HC_END, DEFAULT_TARIFF_HC_END),
                    ): TIME_SELECTOR,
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
