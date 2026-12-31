import type { FixedFile } from './fixedCoreFiles';

export const DASHBOARD_BACKEND_FILES: FixedFile[] = [
  {
    id: 'panel.py',
    path: 'custom_components/daze_home/panel.py',
    language: 'python',
    status: 'modified',
    summary:
      'Enregistrement du panneau latéral Daze Home, ressources statiques (incluant brand/), API WebSocket multi-bornes (daze_home/dashboard_subscribe, daze_home/dashboard_action) et historique de sessions depuis le Recorder (daze_home/dashboard_history).',
    content: `"""Enregistrement du panneau latéral Daze Home et API WebSocket multi-bornes."""

from __future__ import annotations

from collections.abc import Mapping
from datetime import UTC, datetime, timedelta
from datetime import time as dt_time
from pathlib import Path
from typing import Any

import voluptuous as vol
from homeassistant.auth.permissions.const import POLICY_CONTROL
from homeassistant.components import frontend, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.components.panel_custom import async_register_panel
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import (
    CARD_FILE,
    CURRENCY_SYMBOLS,
    DEFAULT_DASHBOARD_LANGUAGE,
    DEFAULT_DASHBOARD_THEME,
    DEFAULT_SHOW_CHART,
    DEFAULT_SHOW_DIAGNOSTICS,
    DEFAULT_SHOW_SESSION_STATS,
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
    FRONTEND_FILE,
    OPTION_DASHBOARD_LANGUAGE,
    OPTION_DASHBOARD_THEME,
    OPTION_SHOW_CHART,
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
    PANEL_COMPONENT,
    PANEL_ICON,
    PANEL_TITLE,
    PANEL_URL,
    STATIC_URL,
    TARIFF_MODE_API,
    TARIFF_MODE_TEMPO,
    VERSION,
)
from .entity_map import DazeChargerMap, discover_daze_chargers
from .tariff import (
    get_cached_tempo_color,
    resolve_configured_time,
    resolve_tariff,
    scheduled_change_times,
    tempo_effective_date,
)

_DATA_WS = f"{DOMAIN}_dashboard_ws_registered"
_DATA_STATIC = f"{DOMAIN}_dashboard_static_registered"
_DATA_CARD = f"{DOMAIN}_lovelace_card_registered"
_DATA_PANEL = f"{DOMAIN}_dashboard_panel_registered"
_DATA_SIM_CACHE = f"{DOMAIN}_simulator_config_cache"
_DATA_SIM_STORE = f"{DOMAIN}_simulator_store"
_SIMULATOR_STORE_KEY = f"{DOMAIN}.simulator_config"
_SIMULATOR_STORE_VERSION = 1
_SIM_CHARGER_KEYS = (
    "batteryKwh",
    "currentSoc",
    "targetSoc",
    "plugIn",
    "departure",
    "phases",
    "voltage",
    "mode",
    "hcAmps",
    "hpAmps",
)
_SIM_TARIFF_KEYS = (
    "preset",
    "mode",
    "symbol",
    "fixedPrice",
    "hcPrice",
    "hpPrice",
    "tempoColor",
    "tempoAllowRedHp",
    "tempoBlueHc",
    "tempoBlueHp",
    "tempoWhiteHc",
    "tempoWhiteHp",
    "tempoRedHc",
    "tempoRedHp",
)

ACTION_TO_ENTITY_KEY = {
    "start": "start_charge",
    "resume": "resume_charge",
    "stop": "stop_charge",
}


def _dashboard_options(hass: HomeAssistant) -> dict[str, Any]:
    entries = hass.config_entries.async_entries(DOMAIN)
    options = entries[0].options if entries else {}
    return {
        "show_chart": options.get(OPTION_SHOW_CHART, DEFAULT_SHOW_CHART),
        "show_diagnostics": options.get(OPTION_SHOW_DIAGNOSTICS, DEFAULT_SHOW_DIAGNOSTICS),
        "show_session_stats": options.get(
            OPTION_SHOW_SESSION_STATS, DEFAULT_SHOW_SESSION_STATS
        ),
        "theme": options.get(OPTION_DASHBOARD_THEME, DEFAULT_DASHBOARD_THEME),
        "language": options.get(OPTION_DASHBOARD_LANGUAGE, DEFAULT_DASHBOARD_LANGUAGE),
    }


def _tariff_config(hass: HomeAssistant) -> dict[str, Any]:
    entries = hass.config_entries.async_entries(DOMAIN)
    options = entries[0].options if entries else {}
    currency = str(options.get(OPTION_TARIFF_CURRENCY) or DEFAULT_TARIFF_CURRENCY)
    hc_start = resolve_configured_time(
        hass,
        options,
        time_key=OPTION_TARIFF_HC_START,
        entity_key=OPTION_TARIFF_HC_START_ENTITY,
        fallback=dt_time(22, 0),
    )
    hc_end = resolve_configured_time(
        hass,
        options,
        time_key=OPTION_TARIFF_HC_END,
        entity_key=OPTION_TARIFF_HC_END_ENTITY,
        fallback=dt_time(6, 0),
    )
    hc2_start = resolve_configured_time(
        hass,
        options,
        time_key=OPTION_TARIFF_HC2_START,
        entity_key=OPTION_TARIFF_HC2_START_ENTITY,
        fallback=dt_time(12, 30),
    )
    hc2_end = resolve_configured_time(
        hass,
        options,
        time_key=OPTION_TARIFF_HC2_END,
        entity_key=OPTION_TARIFF_HC2_END_ENTITY,
        fallback=dt_time(14, 30),
    )
    return {
        "mode": str(options.get(OPTION_TARIFF_MODE, DEFAULT_TARIFF_MODE)),
        "currency": currency,
        "symbol": CURRENCY_SYMBOLS.get(currency, "€"),
        "fixed_price": float(options.get(OPTION_TARIFF_FIXED_PRICE, DEFAULT_TARIFF_FIXED_PRICE)),
        "hc_price": float(options.get(OPTION_TARIFF_HC_PRICE, DEFAULT_TARIFF_HC_PRICE)),
        "hp_price": float(options.get(OPTION_TARIFF_HP_PRICE, DEFAULT_TARIFF_HP_PRICE)),
        "hc_start": f"{hc_start.hour:02d}:{hc_start.minute:02d}",
        "hc_end": f"{hc_end.hour:02d}:{hc_end.minute:02d}",
        "hc2_enabled": bool(options.get(OPTION_TARIFF_HC2_ENABLED, DEFAULT_TARIFF_HC2_ENABLED)),
        "hc2_start": f"{hc2_start.hour:02d}:{hc2_start.minute:02d}",
        "hc2_end": f"{hc2_end.hour:02d}:{hc2_end.minute:02d}",
        "tempo_default_color": str(
            options.get(OPTION_TARIFF_TEMPO_DEFAULT_COLOR, DEFAULT_TARIFF_TEMPO_DEFAULT_COLOR)
        ),
        "tempo_blue_hc": float(
            options.get(OPTION_TARIFF_TEMPO_BLUE_HC, DEFAULT_TARIFF_TEMPO_BLUE_HC)
        ),
        "tempo_blue_hp": float(
            options.get(OPTION_TARIFF_TEMPO_BLUE_HP, DEFAULT_TARIFF_TEMPO_BLUE_HP)
        ),
        "tempo_white_hc": float(
            options.get(OPTION_TARIFF_TEMPO_WHITE_HC, DEFAULT_TARIFF_TEMPO_WHITE_HC)
        ),
        "tempo_white_hp": float(
            options.get(OPTION_TARIFF_TEMPO_WHITE_HP, DEFAULT_TARIFF_TEMPO_WHITE_HP)
        ),
        "tempo_red_hc": float(options.get(OPTION_TARIFF_TEMPO_RED_HC, DEFAULT_TARIFF_TEMPO_RED_HC)),
        "tempo_red_hp": float(options.get(OPTION_TARIFF_TEMPO_RED_HP, DEFAULT_TARIFF_TEMPO_RED_HP)),
    }


def _extract_values(hass: HomeAssistant, charger: DazeChargerMap) -> dict[str, Any]:
    values: dict[str, Any] = {}
    for logical_key, entity_id in charger.entities.items():
        state = hass.states.get(entity_id)
        if state is None:
            values[logical_key] = None
            continue

        item: dict[str, Any] = {
            "state": state.state,
            "unit": state.attributes.get("unit_of_measurement"),
            "available": state.state not in ("unknown", "unavailable"),
        }
        if logical_key == "power":
            item["entity_id"] = entity_id
        if logical_key == "tariff":
            item["currency_symbol"] = state.attributes.get("currency_symbol")
            item["currency_code"] = state.attributes.get("currency_code")
            item["tariff_mode"] = state.attributes.get("tariff_mode")
            item["tariff_period"] = state.attributes.get("tariff_period")
            item["tempo_color"] = state.attributes.get("tempo_color")
            item["tariff_source"] = state.attributes.get("tariff_source")
        values[logical_key] = item
    return values


def _serialize_charger(hass: HomeAssistant, charger: DazeChargerMap) -> dict[str, Any]:
    return {
        "id": charger.charger_id,
        "name": charger.name,
        "model": charger.model,
        "sw_version": charger.sw_version,
        "values": _extract_values(hass, charger),
    }


def _sanitize_simulator_config(raw: Any) -> dict[str, Any]:
    """Filtre et valide les paramètres du simulateur avant sauvegarde sur disque."""
    if not isinstance(raw, Mapping):
        return {}
    result: dict[str, Any] = {}
    tariff_raw = raw.get("tariff")
    if isinstance(tariff_raw, Mapping):
        tariff_clean: dict[str, Any] = {}
        for key in _SIM_TARIFF_KEYS:
            if key in tariff_raw:
                val = tariff_raw[key]
                if isinstance(val, (str, int, float, bool)):
                    tariff_clean[key] = val
        hc_slots = tariff_raw.get("hcSlots")
        if isinstance(hc_slots, list) and len(hc_slots) == 48:
            tariff_clean["hcSlots"] = [bool(x) for x in hc_slots]
        if tariff_clean:
            result["tariff"] = tariff_clean
    by_charger_raw = raw.get("by_charger")
    if isinstance(by_charger_raw, Mapping):
        chargers_clean: dict[str, dict[str, Any]] = {}
        for idx, (cid, cfg) in enumerate(by_charger_raw.items()):
            if idx >= 50 or not isinstance(cid, str) or not isinstance(cfg, Mapping):
                continue
            item: dict[str, Any] = {}
            for key in _SIM_CHARGER_KEYS:
                if key in cfg and isinstance(cfg[key], (str, int, float, bool)):
                    item[key] = cfg[key]
            if item:
                chargers_clean[cid] = item
        if chargers_clean:
            result["by_charger"] = chargers_clean
    selected_raw = raw.get("selected_ids")
    if isinstance(selected_raw, list):
        result["selected_ids"] = [str(x) for x in selected_raw[:50] if isinstance(x, str)]
    return result


async def async_load_simulator_config(hass: HomeAssistant) -> dict[str, Any] | None:
    """Charge les paramètres persistés du simulateur depuis .storage."""
    hass_data = getattr(hass, "data", None)
    if not isinstance(hass_data, dict):
        return None
    if _DATA_SIM_CACHE in hass_data:
        cached = hass_data[_DATA_SIM_CACHE]
        return cached if isinstance(cached, dict) else None
    store = hass_data.get(_DATA_SIM_STORE)
    if store is None:
        if getattr(hass, "config", None) is None:
            return None
        store = Store(hass, _SIMULATOR_STORE_VERSION, _SIMULATOR_STORE_KEY)
        hass_data[_DATA_SIM_STORE] = store
    raw = await store.async_load()
    cleaned = _sanitize_simulator_config(raw) if isinstance(raw, Mapping) else None
    hass_data[_DATA_SIM_CACHE] = cleaned if cleaned else None
    return hass_data[_DATA_SIM_CACHE]


async def async_save_simulator_config(
    hass: HomeAssistant,
    raw_config: Mapping[str, Any],
) -> dict[str, Any]:
    """Sauvegarde les paramètres du simulateur sur disque et met à jour le cache mémoire."""
    cleaned = _sanitize_simulator_config(raw_config)
    hass_data = getattr(hass, "data", None)
    if isinstance(hass_data, dict):
        hass_data[_DATA_SIM_CACHE] = cleaned if cleaned else None
        store = hass_data.get(_DATA_SIM_STORE)
        if store is None and getattr(hass, "config", None) is not None:
            store = Store(hass, _SIMULATOR_STORE_VERSION, _SIMULATOR_STORE_KEY)
            hass_data[_DATA_SIM_STORE] = store
        if store is not None:
            await store.async_save(cleaned)
    return cleaned


def _state_payload(hass: HomeAssistant, chargers: list[DazeChargerMap]) -> dict[str, Any]:
    serialized = [_serialize_charger(hass, charger) for charger in chargers]
    primary_values = serialized[0]["values"] if serialized else {}
    hass_data = getattr(hass, "data", None)
    sim_cfg = hass_data.get(_DATA_SIM_CACHE) if isinstance(hass_data, dict) else None
    return {
        "available": bool(serialized),
        "integration": DOMAIN,
        "version": VERSION,
        "chargers": serialized,
        "values": primary_values,
        "options": _dashboard_options(hass),
        "tariff_config": _tariff_config(hass),
        "simulator_config": sim_cfg,
    }


def _to_float(raw: Any) -> float | None:
    if raw is None or raw in ("unknown", "unavailable", ""):
        return None
    try:
        return float(raw)
    except (TypeError, ValueError):
        return None


def _tariff_boundaries_between(
    start_dt: datetime,
    end_dt: datetime,
    options: Mapping[str, Any],
    tariff_states: list[Any],
    tariff_mode: str,
    hass: HomeAssistant | None = None,
) -> list[datetime]:
    """Retourne les instants de changement tarifaire compris dans (start_dt, end_dt)."""
    boundaries: list[datetime] = []
    if end_dt <= start_dt:
        return boundaries

    for st in tariff_states:
        ts = st.last_changed
        if start_dt < ts < end_dt:
            boundaries.append(ts)

    if tariff_mode != TARIFF_MODE_API:
        change_times = scheduled_change_times(options, hass=hass)
        if change_times:
            start_local = dt_util.as_local(start_dt)
            end_local = dt_util.as_local(end_dt)
            day_cursor = start_local.date() - timedelta(days=1)
            end_date = end_local.date() + timedelta(days=1)
            tz = start_local.tzinfo
            while day_cursor <= end_date:
                for ch_t in change_times:
                    candidate = datetime.combine(day_cursor, ch_t, tzinfo=tz)
                    if start_dt < candidate < end_dt:
                        recorded_at_cand: float | None = None
                        for st in tariff_states:
                            if st.last_changed <= candidate:
                                recorded_at_cand = _to_float(st.state)
                            else:
                                break
                        if recorded_at_cand is None:
                            boundaries.append(candidate)
                day_cursor += timedelta(days=1)

    return sorted(set(boundaries))


def calculate_session_cost(
    hass: HomeAssistant,
    start_dt: datetime,
    end_dt: datetime,
    total_energy: float | None,
    energy_states: list[Any],
    tariff_states: list[Any],
    entry_options: Mapping[str, Any],
    tempo_states: list[Any] | None = None,
) -> tuple[float | None, str]:
    """Calcule le coût d'une session par tranche horaire sans recalculer le passé si enregistré."""
    fallback_symbol = CURRENCY_SYMBOLS.get(
        str(entry_options.get(OPTION_TARIFF_CURRENCY, "")), "€"
    )
    if total_energy is None or total_energy < 0:
        return None, fallback_symbol

    tariff_mode = str(entry_options.get(OPTION_TARIFF_MODE, TARIFF_MODE_API))
    tempo_entity = entry_options.get(OPTION_TARIFF_TEMPO_COLOR_ENTITY)
    currency_symbol = fallback_symbol

    def _state_at(states: list[Any], ts: datetime) -> tuple[str | None, dict[str, Any]]:
        found_state: str | None = None
        found_attrs: dict[str, Any] = {}
        for st in states:
            if st.last_changed <= ts:
                found_state = st.state
                found_attrs = dict(st.attributes or {})
            else:
                break
        return found_state, found_attrs

    def _tempo_color_at(ts: datetime) -> str | None:
        local_ts = dt_util.as_local(ts)
        eff_date = tempo_effective_date(local_ts)
        if tempo_states:
            probe = datetime.combine(eff_date, dt_time(12, 0), tzinfo=local_ts.tzinfo)
            raw, _ = _state_at(tempo_states, probe)
            if raw in (None, "unknown", "unavailable", ""):
                raw, _ = _state_at(tempo_states, ts)
            if raw not in (None, "unknown", "unavailable", ""):
                return raw
        return get_cached_tempo_color(hass, tempo_entity, eff_date)

    def _price_at(ts: datetime) -> tuple[float | None, str]:
        # Privilégier systématiquement le tarif historique enregistré au moment de la session
        # afin qu'une modification ultérieure des réglages ne modifie pas les anciens coûts.
        raw, attrs = _state_at(tariff_states, ts)
        recorded_price = _to_float(raw)
        if recorded_price is not None:
            sym = attrs.get("currency_symbol") or fallback_symbol
            return recorded_price, sym

        if tariff_mode != TARIFF_MODE_API:
            resolved = resolve_tariff(
                hass,
                entry_options,
                None,
                at_dt=ts,
                tempo_color_override=_tempo_color_at(ts),
            )
            return resolved.price, resolved.currency_symbol

        return None, attrs.get("currency_symbol") or fallback_symbol

    checkpoints: list[tuple[datetime, float]] = []
    max_seen = 0.0
    for st in energy_states:
        if start_dt <= st.last_changed <= end_dt:
            val = _to_float(st.state)
            if val is not None and val >= max_seen:
                checkpoints.append((st.last_changed, val))
                max_seen = val

    if not checkpoints:
        segments = [(start_dt, end_dt, total_energy)]
    else:
        segments: list[tuple[datetime, datetime, float]] = []
        first_ts, first_val = checkpoints[0]
        if first_ts > start_dt and first_val > 0:
            segments.append((start_dt, first_ts, first_val))
        prev_ts, prev_val = first_ts, first_val
        for ts, val in checkpoints[1:]:
            delta = max(0.0, val - prev_val)
            if delta > 0:
                segments.append((prev_ts, ts, delta))
            prev_ts, prev_val = ts, val
        if total_energy > prev_val:
            segments.append((prev_ts, end_dt, total_energy - prev_val))
        elif not segments:
            segments.append((start_dt, end_dt, total_energy))

    total_cost = 0.0
    has_price = False
    for seg_start, seg_end, seg_kwh in segments:
        if seg_kwh <= 0:
            continue
        if seg_end <= seg_start:
            price, sym = _price_at(seg_end)
            currency_symbol = sym
            if price is not None:
                has_price = True
                total_cost += seg_kwh * price
            continue

        boundaries = _tariff_boundaries_between(
            seg_start, seg_end, entry_options, tariff_states, tariff_mode, hass=hass
        )
        points = [seg_start, *boundaries, seg_end]
        seg_seconds = (seg_end - seg_start).total_seconds()
        for idx in range(len(points) - 1):
            u0, u1 = points[idx], points[idx + 1]
            slice_seconds = (u1 - u0).total_seconds()
            if slice_seconds <= 0:
                continue
            mid = u0 + timedelta(seconds=slice_seconds / 2)
            price, sym = _price_at(mid)
            currency_symbol = sym
            if price is not None:
                has_price = True
                total_cost += (seg_kwh * (slice_seconds / seg_seconds)) * price

    if not has_price:
        _, currency_symbol = _price_at(end_dt)
        return None, currency_symbol
    return round(total_cost, 2), currency_symbol


def _build_session_history_sync(
    hass: HomeAssistant,
    chargers: list[DazeChargerMap],
    days: int,
) -> list[dict[str, Any]]:
    """Reconstruit l'historique des sessions de charge via le Recorder Home Assistant."""
    try:
        from homeassistant.components.recorder import history as recorder_history
    except ImportError:
        return []

    now = datetime.now(timezone.utc)
    start_utc = now - timedelta(days=days)
    sessions: list[dict[str, Any]] = []

    entries = hass.config_entries.async_entries(DOMAIN)
    entry_options = entries[0].options if entries else {}
    tariff_mode = entry_options.get(OPTION_TARIFF_MODE, TARIFF_MODE_API)
    tempo_entity = (
        entry_options.get(OPTION_TARIFF_TEMPO_COLOR_ENTITY)
        if tariff_mode == TARIFF_MODE_TEMPO
        else None
    )

    for charger in chargers:
        sid_entity = charger.entities.get("session_id")
        energy_entity = charger.entities.get("session_energy") or charger.entities.get(
            "session_energy_remote"
        )
        duration_entity = charger.entities.get("session_duration")
        user_entity = charger.entities.get("session_user")
        tariff_entity = charger.entities.get("tariff")

        tracked = [
            eid
            for eid in (
                sid_entity,
                energy_entity,
                duration_entity,
                user_entity,
                tariff_entity,
                tempo_entity if isinstance(tempo_entity, str) and tempo_entity else None,
            )
            if eid
        ]
        if not tracked or not sid_entity:
            continue

        states_map = recorder_history.get_significant_states(
            hass,
            start_utc,
            now,
            entity_ids=tracked,
            include_start_time_state=True,
            significant_changes_only=True,
        )

        sid_states = states_map.get(sid_entity, [])
        if not sid_states:
            continue

        def _value_at(entity_id: str | None, ts: datetime) -> tuple[str | None, dict[str, Any]]:
            if not entity_id:
                return None, {}
            found_state: str | None = None
            found_attrs: dict[str, Any] = {}
            for st in states_map.get(entity_id, []):
                if st.last_changed <= ts:
                    found_state = st.state
                    found_attrs = dict(st.attributes or {})
                else:
                    break
            return found_state, found_attrs

        def _max_numeric_in_window(
            entity_id: str | None,
            win_start: datetime,
            win_end: datetime,
        ) -> float | None:
            if not entity_id:
                return None
            best: float | None = None
            for st in states_map.get(entity_id, []):
                if win_start <= st.last_changed <= win_end:
                    val = _to_float(st.state)
                    if val is not None and (best is None or val > best):
                        best = val
            return best

        grouped: dict[str, dict[str, Any]] = {}
        current_sid: str | None = None

        for st in sid_states:
            raw_sid = st.state
            if raw_sid in ("unknown", "unavailable", "", "None"):
                if current_sid and current_sid in grouped:
                    grouped[current_sid]["end_dt"] = st.last_changed
                    grouped[current_sid]["active"] = False
                current_sid = None
                continue

            sid = str(raw_sid)
            if current_sid and current_sid != sid and current_sid in grouped:
                grouped[current_sid]["end_dt"] = st.last_changed
                grouped[current_sid]["active"] = False

            entry = grouped.setdefault(
                sid,
                {
                    "session_id": sid,
                    "charger_id": charger.charger_id,
                    "charger_name": charger.name,
                    "start_dt": st.last_changed,
                    "end_dt": now,
                    "active": True,
                },
            )
            entry["end_dt"] = max(entry["end_dt"], st.last_changed)
            current_sid = sid

        # Marque uniquement la dernière session ouverte si toujours active actuellement
        live_sid_state = hass.states.get(sid_entity)
        live_sid = (
            live_sid_state.state
            if live_sid_state and live_sid_state.state not in ("unknown", "unavailable", "")
            else None
        )

        energy_states = states_map.get(energy_entity, []) if energy_entity else []
        tariff_states = states_map.get(tariff_entity, []) if tariff_entity else []
        tempo_states = (
            states_map.get(tempo_entity, [])
            if isinstance(tempo_entity, str) and tempo_entity
            else []
        )

        for sid, entry in grouped.items():
            is_active = sid == live_sid
            end_dt = now if is_active else entry["end_dt"]
            start_dt = entry["start_dt"]

            energy = _max_numeric_in_window(energy_entity, start_dt, end_dt)
            if energy is None and energy_entity:
                e_raw, _ = _value_at(energy_entity, end_dt)
                energy = _to_float(e_raw)

            duration_val = _max_numeric_in_window(duration_entity, start_dt, end_dt)
            if duration_val is None:
                duration_val = max(0.0, (end_dt - start_dt).total_seconds() / 60.0)

            user_raw, _ = _value_at(user_entity, start_dt)
            if user_raw in ("unknown", "unavailable", "", "None"):
                user_raw = None

            cost, currency_symbol = calculate_session_cost(
                hass,
                start_dt,
                end_dt,
                energy,
                energy_states,
                tariff_states,
                entry_options,
                tempo_states,
            )

            # Ignore les sessions vides sans énergie ni durée significative
            if (energy is None or energy <= 0.0) and duration_val < 1.0 and not is_active:
                continue

            sessions.append(
                {
                    "session_id": sid,
                    "charger_id": entry["charger_id"],
                    "charger_name": entry["charger_name"],
                    "start_time": start_dt.isoformat(),
                    "end_time": None if is_active else end_dt.isoformat(),
                    "energy_kwh": round(energy, 3) if energy is not None else 0.0,
                    "duration_min": round(duration_val, 1),
                    "estimated_cost": cost,
                    "currency_symbol": currency_symbol,
                    "user": user_raw,
                    "status": "active" if is_active else "completed",
                }
            )

    sessions.sort(key=lambda item: item["start_time"], reverse=True)
    return sessions[:200]


def _fallback_live_sessions(
    hass: HomeAssistant,
    chargers: list[DazeChargerMap],
) -> list[dict[str, Any]]:
    """Retourne la session en cours lorsque le Recorder n'est pas disponible."""
    now = datetime.now(timezone.utc)
    items: list[dict[str, Any]] = []
    for charger in chargers:
        sid_id = charger.entities.get("session_id")
        sid_state = hass.states.get(sid_id) if sid_id else None
        if not sid_state or sid_state.state in ("unknown", "unavailable", ""):
            continue
        energy_id = charger.entities.get("session_energy")
        energy_state = hass.states.get(energy_id) if energy_id else None
        energy = _to_float(energy_state.state) if energy_state else None
        duration_id = charger.entities.get("session_duration")
        duration_state = hass.states.get(duration_id) if duration_id else None
        duration = _to_float(duration_state.state) if duration_state else 0.0
        tariff_id = charger.entities.get("tariff")
        tariff_state = hass.states.get(tariff_id) if tariff_id else None
        tariff = _to_float(tariff_state.state) if tariff_state else None
        currency_symbol = (
            tariff_state.attributes.get("currency_symbol")
            if tariff_state
            else None
        ) or "€"
        user_id = charger.entities.get("session_user")
        user_state = hass.states.get(user_id) if user_id else None
        user_val = (
            user_state.state
            if user_state and user_state.state not in ("unknown", "unavailable", "")
            else None
        )
        items.append(
            {
                "session_id": sid_state.state,
                "charger_id": charger.charger_id,
                "charger_name": charger.name,
                "start_time": sid_state.last_changed.isoformat()
                if sid_state.last_changed
                else now.isoformat(),
                "end_time": None,
                "energy_kwh": round(energy, 3) if energy is not None else 0.0,
                "duration_min": round(duration or 0.0, 1),
                "estimated_cost": round(energy * tariff, 2)
                if energy is not None and tariff is not None
                else None,
                "currency_symbol": currency_symbol,
                "user": user_val,
                "status": "active",
            }
        )
    return items


@websocket_api.websocket_command({vol.Required("type"): "daze_home/dashboard_subscribe"})
@websocket_api.async_response
async def websocket_subscribe(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Abonne le panneau Web aux mises à jour temps réel de toutes les bornes Daze."""
    await async_load_simulator_config(hass)
    chargers = discover_daze_chargers(hass)
    tracked_ids = list(
        dict.fromkeys(
            entity_id for charger in chargers for entity_id in charger.entity_ids
        )
    )

    @callback
    def send_update(*_: Any) -> None:
        connection.send_event(msg["id"], _state_payload(hass, chargers))

    connection.send_result(msg["id"])

    if tracked_ids:
        connection.subscriptions[msg["id"]] = async_track_state_change_event(
            hass,
            tracked_ids,
            send_update,
        )

    send_update()


@websocket_api.websocket_command(
    {
        vol.Required("type"): "daze_home/dashboard_action",
        vol.Required("action"): vol.In(ACTION_TO_ENTITY_KEY),
        vol.Optional("charger_id"): str,
    }
)
@websocket_api.async_response
async def websocket_action(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Exécute start/resume/stop sur la borne demandée."""
    chargers = discover_daze_chargers(hass)
    if not chargers:
        connection.send_error(
            msg["id"],
            "entity_not_found",
            "Aucune borne Daze Home détectée.",
        )
        return

    requested_id = msg.get("charger_id")
    target = next(
        (charger for charger in chargers if charger.charger_id == requested_id),
        chargers[0] if not requested_id else None,
    )
    if target is None:
        connection.send_error(
            msg["id"],
            "charger_not_found",
            "La borne demandée est introuvable.",
        )
        return

    entity_id = target.entities.get(ACTION_TO_ENTITY_KEY[msg["action"]])
    if entity_id is None:
        connection.send_error(
            msg["id"],
            "entity_not_found",
            "La commande de charge demandée est introuvable.",
        )
        return

    user = getattr(connection, "user", None)
    if user is None or not user.permissions.check_entity(entity_id, POLICY_CONTROL):
        connection.send_error(
            msg["id"],
            websocket_api.ERR_UNAUTHORIZED,
            "Permissions insuffisantes pour piloter cette borne.",
        )
        return

    await hass.services.async_call(
        "button",
        "press",
        {"entity_id": entity_id},
        blocking=True,
        context=connection.context(msg),
    )
    connection.send_result(
        msg["id"],
        {"success": True, "charger_id": target.charger_id},
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "daze_home/dashboard_history",
        vol.Optional("charger_id"): str,
        vol.Optional("days", default=30): vol.All(vol.Coerce(int), vol.Range(min=1, max=90)),
    }
)
@websocket_api.async_response
async def websocket_history(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Retourne l'historique des sessions de charge pour une ou plusieurs bornes."""
    chargers = discover_daze_chargers(hass)
    requested_id = msg.get("charger_id")
    if requested_id and requested_id != "all":
        chargers = [c for c in chargers if c.charger_id == requested_id]

    if not chargers:
        connection.send_result(msg["id"], {"sessions": [], "days": msg["days"]})
        return

    days = int(msg["days"])
    sessions: list[dict[str, Any]] = []
    source = "recorder"

    if "recorder" in hass.config.components:
        from homeassistant.components.recorder import get_instance

        sessions = await get_instance(hass).async_add_executor_job(
            _build_session_history_sync,
            hass,
            chargers,
            days,
        )
    else:
        source = "live_only"
        sessions = _fallback_live_sessions(hass, chargers)

    if not sessions:
        live = _fallback_live_sessions(hass, chargers)
        if live:
            sessions = live
            source = "live_only"

    connection.send_result(
        msg["id"],
        {"sessions": sessions, "days": days, "source": source},
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "daze_home/dashboard_save_simulator",
        vol.Required("config"): dict,
    }
)
@websocket_api.async_response
async def websocket_save_simulator(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Sauvegarde les paramètres du simulateur dans .storage."""
    user = getattr(connection, "user", None)
    if user is None:
        connection.send_error(
            msg["id"],
            websocket_api.ERR_UNAUTHORIZED,
            "Authentification requise pour enregistrer la simulation.",
        )
        return
    saved = await async_save_simulator_config(hass, msg["config"])
    connection.send_result(msg["id"], {"success": True, "simulator_config": saved})


async def async_register_frontend_assets(hass: HomeAssistant) -> None:
    """Enregistre les commandes WebSocket, chemins statiques et la carte Lovelace."""
    if not hass.data.get(_DATA_WS):
        websocket_api.async_register_command(hass, websocket_subscribe)
        websocket_api.async_register_command(hass, websocket_action)
        websocket_api.async_register_command(hass, websocket_history)
        websocket_api.async_register_command(hass, websocket_save_simulator)
        hass.data[_DATA_WS] = True

    if not hass.data.get(_DATA_STATIC):
        base_dir = Path(__file__).parent
        frontend_dir = base_dir / "frontend"
        brand_dir = base_dir / "brand"
        static_paths = [StaticPathConfig(STATIC_URL, str(frontend_dir), False)]
        if brand_dir.is_dir():
            static_paths.append(
                StaticPathConfig(f"{STATIC_URL}/brand", str(brand_dir), True)
            )
        await hass.http.async_register_static_paths(static_paths)
        hass.data[_DATA_STATIC] = True

    if not hass.data.get(_DATA_CARD):
        card_path = Path(__file__).parent / "frontend" / CARD_FILE
        if card_path.is_file() and hasattr(frontend, "add_extra_js_url"):
            frontend.add_extra_js_url(hass, f"{STATIC_URL}/{CARD_FILE}?v={VERSION}")
        hass.data[_DATA_CARD] = True


async def async_register_dashboard(hass: HomeAssistant) -> None:
    """Enregistre les ressources frontend et le panneau latéral."""
    await async_register_frontend_assets(hass)

    if not hass.data.get(_DATA_PANEL):
        await async_register_panel(
            hass,
            frontend_url_path=PANEL_URL,
            webcomponent_name=PANEL_COMPONENT,
            sidebar_title=PANEL_TITLE,
            sidebar_icon=PANEL_ICON,
            module_url=f"{STATIC_URL}/{FRONTEND_FILE}?v={VERSION}",
            require_admin=False,
            config={"version": VERSION},
        )
        hass.data[_DATA_PANEL] = True


@callback
def async_unregister_dashboard(hass: HomeAssistant) -> None:
    """Retire proprement le panneau latéral si plus aucune entrée Daze Home n'est active."""
    if hass.data.get(_DATA_PANEL):
        frontend.async_remove_panel(hass, PANEL_URL, warn_if_unknown=False)
        hass.data[_DATA_PANEL] = False
`,
  },
  {
    id: 'entity_map.py',
    path: 'custom_components/daze_home/entity_map.py',
    language: 'python',
    status: 'modified',
    summary:
      'Découverte multi-bornes des entités Daze Home via device_registry et entity_registry (plusieurs prises/bornes sur le même tableau de bord).',
    content: `"""Découverte dynamique multi-bornes des entités Daze Home."""

from __future__ import annotations

from dataclasses import dataclass

from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er

from .const import DOMAIN

SOCKET_KEYS = (
    "power",
    "session_energy",
    "session_energy_remote",
    "charging_current_l1",
    "charging_current_l2",
    "charging_current_l3",
    "voltage_l1",
    "voltage_l2",
    "voltage_l3",
    "board_temperature",
    "case_temperature",
    "max_charging_current",
    "status",
    "evse_state",
    "system_error",
    "fan_status",
    "available_charge_command",
    "session_id",
    "session_start",
    "session_duration",
    "session_user",
    "start_charge",
    "resume_charge",
    "stop_charge",
    "charging",
    "paused",
    "scheduled_paused",
    "smart_tariff_paused",
    "problem",
)

EVSE_KEYS = (
    "wifi_ssid",
    "software_version",
    "firmware_version",
    "grid_current_l1",
    "grid_current_l2",
    "grid_current_l3",
    "online",
    "eco_mode",
    "dynamic_load_management",
)

NETWORK_KEYS = ("tariff", "photovoltaic")
ALL_KEYS = SOCKET_KEYS + EVSE_KEYS + NETWORK_KEYS
GLOBAL_KEYS = EVSE_KEYS + NETWORK_KEYS


@dataclass(slots=True)
class DazeChargerMap:
    """Représentation d'une borne/prise Daze Home et de ses entités HA."""

    charger_id: str
    name: str
    model: str
    sw_version: str | None
    entities: dict[str, str]

    @property
    def entity_ids(self) -> list[str]:
        return list(dict.fromkeys(self.entities.values()))


# Alias de compatibilité interne
DazeEntityMap = DazeChargerMap


def _key_from_unique_id(unique_id: str) -> str | None:
    for key in sorted(ALL_KEYS, key=len, reverse=True):
        if unique_id == key or unique_id.endswith(f"_{key}"):
            return key
    return None


def _socket_base(unique_id: str, key: str) -> str:
    suffix = f"_{key}"
    return unique_id[: -len(suffix)] if unique_id.endswith(suffix) else unique_id


def _has_socket_identity(mapping: dict[str, str]) -> bool:
    return any(
        k in mapping for k in ("power", "evse_state", "status", "start_charge", "stop_charge")
    )


def discover_daze_chargers(hass: HomeAssistant) -> list[DazeChargerMap]:
    """Découvre toutes les bornes/prises Daze Home configurées dans Home Assistant."""
    entity_reg = er.async_get(hass)
    device_reg = dr.async_get(hass)
    daze_entries = [
        entry for entry in entity_reg.entities.values() if entry.platform == DOMAIN
    ]
    if not daze_entries:
        return []

    by_device: dict[str, dict[str, str]] = {}
    device_meta: dict[str, tuple[str, str, str | None, str | None]] = {}
    global_by_entry: dict[str | None, dict[str, str]] = {}
    global_fallback: dict[str, list[str]] = {key: [] for key in GLOBAL_KEYS}

    for entry in daze_entries:
        key = _key_from_unique_id(entry.unique_id)
        if key is None:
            continue

        group_key = entry.device_id or _socket_base(entry.unique_id, key)
        by_device.setdefault(group_key, {})[key] = entry.entity_id

        if group_key not in device_meta:
            device = device_reg.async_get(entry.device_id) if entry.device_id else None
            friendly = (
                (device.name_by_user or device.name)
                if device and (device.name_by_user or device.name)
                else f"Dazebox {len(device_meta) + 1}"
            )
            model = (device.model if device and device.model else "Dazebox Home")
            sw_version = device.sw_version if device else None
            device_meta[group_key] = (friendly, model, sw_version, entry.config_entry_id)

        if key in GLOBAL_KEYS:
            global_by_entry.setdefault(entry.config_entry_id, {})[key] = entry.entity_id
            global_fallback[key].append(entry.entity_id)

    chargers: list[DazeChargerMap] = []
    for group_key, mapping in by_device.items():
        if not _has_socket_identity(mapping):
            continue
        name, model, sw_version, config_entry_id = device_meta[group_key]
        merged = dict(mapping)
        entry_globals = global_by_entry.get(config_entry_id, {})
        for gkey in GLOBAL_KEYS:
            if gkey in merged:
                continue
            if gkey in entry_globals:
                merged[gkey] = entry_globals[gkey]
            elif len(global_fallback[gkey]) == 1:
                merged[gkey] = global_fallback[gkey][0]

        chargers.append(
            DazeChargerMap(
                charger_id=group_key,
                name=name,
                model=model,
                sw_version=sw_version,
                entities=merged,
            )
        )

    # Fallback si aucune borne n'avait d'entité de prise explicite
    if not chargers:
        best_key, best_mapping = max(by_device.items(), key=lambda item: len(item[1]))
        name, model, sw_version, _ = device_meta[best_key]
        chargers.append(
            DazeChargerMap(
                charger_id=best_key,
                name=name,
                model=model,
                sw_version=sw_version,
                entities=dict(best_mapping),
            )
        )

    chargers.sort(key=lambda item: item.name.lower())
    return chargers


def discover_daze_entities(hass: HomeAssistant) -> DazeChargerMap:
    """Retourne la borne principale (compatibilité)."""
    chargers = discover_daze_chargers(hass)
    if not chargers:
        return DazeChargerMap(
            charger_id="default",
            name="Dazebox Home",
            model="Dazebox Home",
            sw_version=None,
            entities={},
        )
    return chargers[0]
`,
  },
];
