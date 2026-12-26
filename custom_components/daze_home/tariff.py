"""Résolution dynamique du tarif électrique (API, Fixe, HP/HC, EDF Tempo)."""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass
from datetime import date, datetime, time, timedelta
from typing import Any

from homeassistant.core import HomeAssistant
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
    hass_data = getattr(hass, "data", None)
    entity_cache: dict[date, str] | None = None
    if isinstance(hass_data, dict):
        entity_cache = hass_data.setdefault(_TEMPO_DAY_CACHE_KEY, {}).setdefault(
            color_entity, {}
        )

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
        if entity_cache is not None and raw_entity_color is not None:
            entity_cache[effective_day] = color
        return color

    # Entre 00:00 et 05:59 : on conserve la couleur de la journée Tempo commencée la veille à 06:00.
    for attr_name in _TEMPO_YESTERDAY_ATTRS:
        attr_val = attrs.get(attr_name)
        if attr_val not in (None, "", "unknown", "unavailable"):
            return normalize_tempo_color(attr_val, fallback_color)

    if entity_cache is not None and effective_day in entity_cache:
        return entity_cache[effective_day]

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
