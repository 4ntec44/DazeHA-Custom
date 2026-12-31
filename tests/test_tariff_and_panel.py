"""Tests tarification Tempo 06h-06h, coût par tranche horaire, panneau et carte."""

from __future__ import annotations

import json
import unittest
from datetime import UTC, datetime, time
from pathlib import Path
from unittest.mock import AsyncMock, patch

from tests.ha_compat import (
    FakeConfigEntry,
    FakeConnection,
    FakeHass,
    FakeState,
    FakeUser,
    patch_fake_hass_env,
)

# isort: split
from homeassistant.components import websocket_api  # noqa: E402
from homeassistant.helpers import device_registry as dr  # noqa: E402
from homeassistant.helpers import entity_registry as er  # noqa: E402

from custom_components.daze_home.config_flow import DazeOptionsFlow  # noqa: E402
from custom_components.daze_home.const import (  # noqa: E402
    CONF_SCAN_INTERVAL,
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
    TARIFF_MODE_FIXED,
    TARIFF_MODE_TEMPO,
    TARIFF_MODE_TOU,
)
from custom_components.daze_home.models import DazeNetwork  # noqa: E402
from custom_components.daze_home.panel import (  # noqa: E402
    _state_payload,
    async_load_simulator_config,
    calculate_session_cost,
    websocket_action,
    websocket_save_simulator,
)
from custom_components.daze_home.sensor import DazeNetworkTariffSensor  # noqa: E402
from custom_components.daze_home.tariff import (  # noqa: E402
    async_load_tempo_cache,
    async_save_tempo_cache,
    parse_entity_time,
    resolve_tariff,
    scheduled_change_times,
    tempo_effective_date,
)

ROOT = Path(__file__).resolve().parent.parent


class TestTariffAndPanel(unittest.IsolatedAsyncioTestCase):
    def setUp(self) -> None:
        self._env_cm = patch_fake_hass_env()
        self._env_cm.__enter__()

    def tearDown(self) -> None:
        self._env_cm.__exit__(None, None, None)

    def test_tempo_day_runs_from_0600_to_0600(self) -> None:
        hass = FakeHass()
        opts = {
            OPTION_TARIFF_MODE: TARIFF_MODE_TEMPO,
            OPTION_TARIFF_TEMPO_COLOR_ENTITY: "sensor.rte_tempo",
            OPTION_TARIFF_TEMPO_DEFAULT_COLOR: "blue",
            OPTION_TARIFF_HC_START: "22:00:00",
            OPTION_TARIFF_HC_END: "06:00:00",
            OPTION_TARIFF_TEMPO_BLUE_HC: 0.13,
            OPTION_TARIFF_TEMPO_BLUE_HP: 0.16,
            OPTION_TARIFF_TEMPO_RED_HC: 0.16,
            OPTION_TARIFF_TEMPO_RED_HP: 0.76,
        }
        self.assertIn(time(6, 0), scheduled_change_times(opts))

        # 25 décembre à 23:00 (après 06:00 -> journée Tempo 25/12 = rouge)
        dt_eve = datetime(2026, 12, 25, 23, 0, tzinfo=UTC)
        self.assertEqual(tempo_effective_date(dt_eve), dt_eve.date())
        hass.states.async_set(
            "sensor.rte_tempo",
            "Rouge",
            attributes={"yesterday": "Blanc"},
            last_changed=datetime(2026, 12, 25, 6, 0, tzinfo=UTC),
        )
        res_eve = resolve_tariff(hass, opts, None, at_dt=dt_eve)
        self.assertEqual(res_eve.tempo_color, "red")
        self.assertEqual(res_eve.period, "hc")
        self.assertEqual(res_eve.price, 0.16)

        # 26 décembre à 02:30 (< 06:00) : même si l'entité passe déjà à "Bleu" à minuit,
        # la règle Tempo 06h->06h doit conserver la couleur de la veille (Rouge).
        dt_night = datetime(2026, 12, 26, 2, 30, tzinfo=UTC)
        self.assertEqual(tempo_effective_date(dt_night), dt_eve.date())
        hass.states.async_set(
            "sensor.rte_tempo",
            "Bleu",
            last_changed=datetime(2026, 12, 26, 0, 1, tzinfo=UTC),
        )
        res_night = resolve_tariff(hass, opts, None, at_dt=dt_night)
        self.assertEqual(res_night.tempo_color, "red")

        # À 06:00 le 26 décembre, la nouvelle journée Tempo (Bleu) s'applique
        dt_morning = datetime(2026, 12, 26, 6, 0, tzinfo=UTC)
        self.assertEqual(tempo_effective_date(dt_morning), dt_morning.date())
        res_morning = resolve_tariff(hass, opts, None, at_dt=dt_morning)
        self.assertEqual(res_morning.tempo_color, "blue")
        self.assertEqual(res_morning.period, "hp")
        self.assertEqual(res_morning.price, 0.16)

    async def test_tempo_color_persisted_across_restart_and_restore_entity(self) -> None:
        storage_backing: dict[str, object] = {}
        opts = {
            OPTION_TARIFF_MODE: TARIFF_MODE_TEMPO,
            OPTION_TARIFF_TEMPO_COLOR_ENTITY: "sensor.rte_tempo",
            OPTION_TARIFF_TEMPO_DEFAULT_COLOR: "blue",
            OPTION_TARIFF_HC_START: "22:00:00",
            OPTION_TARIFF_HC_END: "06:00:00",
            OPTION_TARIFF_TEMPO_BLUE_HC: 0.13,
            OPTION_TARIFF_TEMPO_RED_HC: 0.16,
        }

        # Session 1 avant redémarrage : journée Tempo 25/12 = Rouge mémorisée puis sauvegardée
        hass1 = FakeHass(storage_backing=storage_backing)
        await async_load_tempo_cache(hass1)
        hass1.states.async_set("sensor.rte_tempo", "Rouge")
        resolve_tariff(
            hass1, opts, None, at_dt=datetime(2026, 12, 25, 18, 0, tzinfo=UTC)
        )
        await async_save_tempo_cache(hass1)

        # Session 2 après redémarrage à 02:30 le 26/12 alors que l'entité source indique déjà Bleu
        hass2 = FakeHass(storage_backing=storage_backing)
        await async_load_tempo_cache(hass2)
        hass2.states.async_set(
            "sensor.rte_tempo",
            "Bleu",
            last_changed=datetime(2026, 12, 26, 0, 1, tzinfo=UTC),
        )
        res_after_restart = resolve_tariff(
            hass2, opts, None, at_dt=datetime(2026, 12, 26, 2, 30, tzinfo=UTC)
        )
        self.assertEqual(res_after_restart.tempo_color, "red")
        self.assertEqual(res_after_restart.price, 0.16)

        # Filet RestoreEntity sans Store préalable : restaure la couleur depuis l'état précédent
        hass3 = FakeHass()
        entry3 = FakeConfigEntry(options=opts)

        class _DummyCoord:
            def __init__(self, h: FakeHass) -> None:
                self.hass = h
                self.data = None
                self.last_update_success = True

            def async_add_listener(self, listener: object, context: object = None) -> object:
                return lambda: None

        net3 = DazeNetwork.from_dict({"uid": "net-3", "name": "Maison"})
        sensor3 = DazeNetworkTariffSensor(
            _DummyCoord(hass3), entry3, "net-3", net3  # type: ignore[arg-type]
        )
        sensor3.hass = hass3
        last_state = FakeState(
            "sensor.maison_tarif",
            "0.16",
            attributes={"tempo_color": "red"},
            last_changed=datetime(2026, 12, 25, 23, 30, tzinfo=UTC),
        )
        sensor3._last_state = last_state
        with (
            patch.object(
                sensor3, "async_get_last_state", new=AsyncMock(return_value=last_state)
            ),
            patch.object(sensor3, "async_write_ha_state", return_value=None),
        ):
            await sensor3.async_added_to_hass()
            hass3.states.async_set(
                "sensor.rte_tempo",
                "Bleu",
                last_changed=datetime(2026, 12, 26, 0, 1, tzinfo=UTC),
            )
        res_restored = resolve_tariff(
            hass3, opts, None, at_dt=datetime(2026, 12, 26, 3, 0, tzinfo=UTC)
        )
        self.assertEqual(res_restored.tempo_color, "red")

    def test_hc_entity_times_tou_and_tempo_with_plage2_and_fallback(self) -> None:
        hass = FakeHass()
        hass.states.async_set("input_datetime.hc1_start", "23:00:00")
        hass.states.async_set(
            "input_datetime.hc1_end",
            "has_time",
            attributes={"hour": 7, "minute": 0, "second": 0},
        )
        hass.states.async_set("time.hc2_start", "13:00")
        hass.states.async_set("sensor.hc2_end", "15h00")
        hass.states.async_set("sensor.tempo_color", "Blanc")

        hass.states.async_set("sensor.invalid_time", "not-a-time")
        self.assertEqual(parse_entity_time(hass, "input_datetime.hc1_start"), time(23, 0, 0))
        self.assertEqual(parse_entity_time(hass, "input_datetime.hc1_end"), time(7, 0, 0))
        self.assertEqual(parse_entity_time(hass, "time.hc2_start"), time(13, 0, 0))
        self.assertEqual(parse_entity_time(hass, "sensor.hc2_end"), time(15, 0, 0))
        self.assertIsNone(parse_entity_time(hass, "sensor.invalid_time"))

        base_window_opts = {
            OPTION_TARIFF_HC_START: "22:00:00",
            OPTION_TARIFF_HC_END: "06:00:00",
            OPTION_TARIFF_HC_START_ENTITY: "input_datetime.hc1_start",
            OPTION_TARIFF_HC_END_ENTITY: "input_datetime.hc1_end",
            OPTION_TARIFF_HC2_ENABLED: True,
            OPTION_TARIFF_HC2_START: "12:00:00",
            OPTION_TARIFF_HC2_END: "14:00:00",
            OPTION_TARIFF_HC2_START_ENTITY: "time.hc2_start",
            OPTION_TARIFF_HC2_END_ENTITY: "sensor.hc2_end",
        }

        tou_opts = {
            **base_window_opts,
            OPTION_TARIFF_MODE: TARIFF_MODE_TOU,
            OPTION_TARIFF_HP_PRICE: 0.30,
            OPTION_TARIFF_HC_PRICE: 0.15,
        }
        self.assertEqual(
            set(scheduled_change_times(tou_opts, hass=hass)),
            {time(23, 0), time(7, 0), time(13, 0), time(15, 0)},
        )
        # 22:30 -> HP car hc1_start vient de l'entité (23:00), pas du manuel (22:00)
        self.assertEqual(
            resolve_tariff(
                hass, tou_opts, None, at_dt=datetime(2026, 12, 26, 22, 30, tzinfo=UTC)
            ).period,
            "hp",
        )
        # 06:30 -> HC car hc1_end vient de l'entité (07:00)
        self.assertEqual(
            resolve_tariff(
                hass, tou_opts, None, at_dt=datetime(2026, 12, 26, 6, 30, tzinfo=UTC)
            ).period,
            "hc",
        )
        # 14:30 -> HC via Plage 2 entité (13:00-15:00)
        self.assertEqual(
            resolve_tariff(
                hass, tou_opts, None, at_dt=datetime(2026, 12, 26, 14, 30, tzinfo=UTC)
            ).period,
            "hc",
        )

        # Tempo EDF supporte aussi Plage 1 + Plage 2 via entités HA
        tempo_opts = {
            **base_window_opts,
            OPTION_TARIFF_MODE: TARIFF_MODE_TEMPO,
            OPTION_TARIFF_TEMPO_COLOR_ENTITY: "sensor.tempo_color",
            OPTION_TARIFF_TEMPO_DEFAULT_COLOR: "blue",
            OPTION_TARIFF_TEMPO_WHITE_HC: 0.1486,
            OPTION_TARIFF_TEMPO_WHITE_HP: 0.1894,
        }
        self.assertIn(time(13, 0), scheduled_change_times(tempo_opts, hass=hass))
        self.assertIn(time(15, 0), scheduled_change_times(tempo_opts, hass=hass))
        res_tempo_hc2 = resolve_tariff(
            hass,
            tempo_opts,
            None,
            at_dt=datetime(2026, 12, 26, 14, 30, tzinfo=UTC),
        )
        self.assertEqual(res_tempo_hc2.tempo_color, "white")
        self.assertEqual(res_tempo_hc2.period, "hc")
        self.assertEqual(res_tempo_hc2.price, 0.1486)

        # Repli sur l'horaire manuel si l'entité devient unavailable / unknown
        hass.states.async_set("input_datetime.hc1_start", "unavailable")
        hass.states.async_set("sensor.hc2_end", "unknown")
        self.assertEqual(
            resolve_tariff(
                hass, tou_opts, None, at_dt=datetime(2026, 12, 26, 22, 30, tzinfo=UTC)
            ).period,
            "hc",
        )
        self.assertEqual(
            resolve_tariff(
                hass, tou_opts, None, at_dt=datetime(2026, 12, 26, 14, 30, tzinfo=UTC)
            ).period,
            "hp",
        )

    async def test_tariff_sensor_reschedules_when_hc_entity_changes(self) -> None:
        hass = FakeHass()
        hass.states.async_set("input_datetime.hc_start", "22:30:00")
        hass.states.async_set("input_datetime.hc_end", "06:30:00")

        entry = FakeConfigEntry(
            options={
                OPTION_TARIFF_MODE: TARIFF_MODE_TOU,
                OPTION_TARIFF_HC_START: "22:00:00",
                OPTION_TARIFF_HC_END: "06:00:00",
                OPTION_TARIFF_HC_START_ENTITY: "input_datetime.hc_start",
                OPTION_TARIFF_HC_END_ENTITY: "input_datetime.hc_end",
                OPTION_TARIFF_HP_PRICE: 0.27,
                OPTION_TARIFF_HC_PRICE: 0.20,
            }
        )

        class _DummyCoordinator:
            def __init__(self, h: FakeHass) -> None:
                self.hass = h
                self.data = None
                self.last_update_success = True

            def async_add_listener(self, listener: object, context: object = None) -> object:
                return lambda: None

        network = DazeNetwork.from_dict(
            {
                "uid": "net-1",
                "name": "Home",
                "priceEnergy": 0.25,
                "energyCost": 0.0,
                "isPhotovoltaic": False,
                "currency": {"code": "EUR", "symbol": "€"},
            }
        )
        sensor = DazeNetworkTariffSensor(
            _DummyCoordinator(hass), entry, "net-1", network  # type: ignore[arg-type]
        )
        sensor.hass = hass
        await sensor.async_added_to_hass()

        initial_hours = {(kw["hour"], kw["minute"]) for kw, _ in hass._time_trackers}
        self.assertEqual(initial_hours, {(22, 30), (6, 30)})
        self.assertTrue(
            any("input_datetime.hc_start" in ids for ids, _ in hass._state_trackers)
        )

        # Modification du helper HA -> reprogramme immédiatement les déclencheurs quotidiens
        with patch.object(sensor, "async_write_ha_state", return_value=None):
            hass.states.async_set("input_datetime.hc_start", "21:15:00")
        updated_hours = {(kw["hour"], kw["minute"]) for kw, _ in hass._time_trackers}
        self.assertEqual(updated_hours, {(21, 15), (6, 30)})

        await sensor.async_will_remove_from_hass()
        self.assertEqual(hass._time_trackers, [])
        self.assertEqual(hass._state_trackers, [])

    async def test_options_flow_hc_entities_validation_and_clearing(self) -> None:
        hass = FakeHass()
        hass.states.async_set("input_datetime.hc_start", "22:00:00")
        hass.states.async_set("input_datetime.hc_end", "06:00:00")
        entry = FakeConfigEntry(
            options={
                OPTION_TARIFF_MODE: TARIFF_MODE_TOU,
                OPTION_TARIFF_HC_START_ENTITY: "input_datetime.old_start",
                OPTION_TARIFF_HC2_END_ENTITY: "sensor.old_hc2_end",
            }
        )
        hass.config_entries.add(entry)
        flow = DazeOptionsFlow()
        flow.hass = hass
        flow.handler = entry.entry_id

        step2 = await flow.async_step_init(
            {
                CONF_SCAN_INTERVAL: 60,
                OPTION_TARIFF_MODE: TARIFF_MODE_TOU,
            }
        )
        self.assertEqual(step2["step_id"], "tariff_tou")

        # Erreur si début == fin via entités
        err_res = await flow.async_step_tariff_tou(
            {
                OPTION_TARIFF_CURRENCY: "EUR",
                OPTION_TARIFF_HP_PRICE: 0.27,
                OPTION_TARIFF_HC_PRICE: 0.20,
                OPTION_TARIFF_HC_START: "22:00:00",
                OPTION_TARIFF_HC_END: "06:00:00",
                OPTION_TARIFF_HC_START_ENTITY: "input_datetime.hc_start",
                OPTION_TARIFF_HC_END_ENTITY: "input_datetime.hc_start",
            }
        )
        self.assertEqual(err_res["errors"].get("base"), "invalid_time_range")

        # Soumission sans les entités optionnelles -> efface les anciennes entités (None)
        ok_res = await flow.async_step_tariff_tou(
            {
                OPTION_TARIFF_CURRENCY: "EUR",
                OPTION_TARIFF_HP_PRICE: 0.27,
                OPTION_TARIFF_HC_PRICE: 0.20,
                OPTION_TARIFF_HC_START: "22:00:00",
                OPTION_TARIFF_HC_END: "06:00:00",
                OPTION_TARIFF_HC2_ENABLED: True,
                OPTION_TARIFF_HC2_START: "12:30:00",
                OPTION_TARIFF_HC2_END: "14:30:00",
            }
        )
        self.assertEqual(ok_res["type"], "create_entry")
        self.assertIsNone(ok_res["data"][OPTION_TARIFF_HC_START_ENTITY])
        self.assertIsNone(ok_res["data"][OPTION_TARIFF_HC2_END_ENTITY])

        # Vérifie aussi Tempo EDF avec Plage 2 et entités horaires
        step_tempo = await flow.async_step_init(
            {
                CONF_SCAN_INTERVAL: 60,
                OPTION_TARIFF_MODE: TARIFF_MODE_TEMPO,
            }
        )
        self.assertEqual(step_tempo["step_id"], "tariff_tempo")
        tempo_res = await flow.async_step_tariff_tempo(
            {
                OPTION_TARIFF_CURRENCY: "EUR",
                OPTION_TARIFF_TEMPO_DEFAULT_COLOR: "blue",
                OPTION_TARIFF_HC_START: "22:00:00",
                OPTION_TARIFF_HC_END: "06:00:00",
                OPTION_TARIFF_HC_START_ENTITY: "input_datetime.hc_start",
                OPTION_TARIFF_HC_END_ENTITY: "input_datetime.hc_end",
                OPTION_TARIFF_HC2_ENABLED: True,
                OPTION_TARIFF_HC2_START: "12:30:00",
                OPTION_TARIFF_HC2_END: "14:30:00",
                OPTION_TARIFF_TEMPO_BLUE_HC: 0.13,
                OPTION_TARIFF_TEMPO_BLUE_HP: 0.16,
                OPTION_TARIFF_TEMPO_WHITE_HC: 0.15,
                OPTION_TARIFF_TEMPO_WHITE_HP: 0.19,
                OPTION_TARIFF_TEMPO_RED_HC: 0.16,
                OPTION_TARIFF_TEMPO_RED_HP: 0.76,
            }
        )
        self.assertEqual(tempo_res["type"], "create_entry")
        self.assertEqual(
            tempo_res["data"][OPTION_TARIFF_HC_START_ENTITY], "input_datetime.hc_start"
        )
        self.assertTrue(tempo_res["data"][OPTION_TARIFF_HC2_ENABLED])

    def test_session_cost_calculated_per_timeslot(self) -> None:
        hass = FakeHass()
        opts = {
            OPTION_TARIFF_MODE: TARIFF_MODE_TOU,
            OPTION_TARIFF_HC_START: "22:00:00",
            OPTION_TARIFF_HC_END: "06:00:00",
            OPTION_TARIFF_HC_PRICE: 0.20,
            OPTION_TARIFF_HP_PRICE: 0.40,
        }
        # Session 05:00 -> 07:00 (2h, 10 kWh : 6 kWh en HC, 4 kWh en HP)
        t0 = datetime(2026, 12, 26, 5, 0, tzinfo=UTC)
        t_switch = datetime(2026, 12, 26, 6, 0, tzinfo=UTC)
        t1 = datetime(2026, 12, 26, 7, 0, tzinfo=UTC)

        energy_states = [
            FakeState("sensor.daze_energy", "0.0", last_changed=t0),
            FakeState("sensor.daze_energy", "6.0", last_changed=t_switch),
            FakeState("sensor.daze_energy", "10.0", last_changed=t1),
        ]
        cost, symbol = calculate_session_cost(
            hass, t0, t1, 10.0, energy_states, [], opts
        )
        # 6 kWh * 0.20 + 4 kWh * 0.40 = 1.20 + 1.60 = 2.80 (et non 10 * 0.40 = 4.00)
        self.assertEqual(cost, 2.80)
        self.assertEqual(symbol, "€")

        # Sans checkpoint intermédiaire à 06:00, la frontière est interpolée sur le temps
        cost_interp, _ = calculate_session_cost(hass, t0, t1, 10.0, [], [], opts)
        # 50% en HC (0.20) + 50% en HP (0.40) => 5*0.20 + 5*0.40 = 3.00
        self.assertEqual(cost_interp, 3.00)

        # Frontières pilotées par une entité HA (fin HC à 05:30 au lieu de 06:00)
        hass.states.async_set("input_datetime.hc_end", "05:30:00")
        ent_opts = {
            **opts,
            OPTION_TARIFF_HC_END_ENTITY: "input_datetime.hc_end",
        }
        cost_ent, _ = calculate_session_cost(
            hass,
            datetime(2026, 12, 26, 5, 0, tzinfo=UTC),
            datetime(2026, 12, 26, 6, 0, tzinfo=UTC),
            2.0,
            [],
            [],
            ent_opts,
        )
        # 30 min HC (1 kWh * 0.20) + 30 min HP (1 kWh * 0.40) = 0.60
        self.assertEqual(cost_ent, 0.60)

    def test_past_session_cost_not_recalculated_after_tariff_options_change(self) -> None:
        hass = FakeHass()
        t0 = datetime(2026, 12, 20, 2, 0, tzinfo=UTC)
        t1 = datetime(2026, 12, 20, 4, 0, tzinfo=UTC)

        # Tarif historisé au moment de la recharge : 0.15 €/kWh (10 kWh -> 1.50 €)
        recorded_tariffs = [
            FakeState(
                "sensor.daze_tariff",
                "0.15",
                attributes={"currency_symbol": "€"},
                last_changed=datetime(2026, 12, 20, 1, 0, tzinfo=UTC),
            )
        ]

        # Même si l'utilisateur change ensuite ses réglages vers Fixe 0.40 ou HP/HC 0.50,
        # le coût de la session passée reste figé à 1.50 €.
        cost_after_fixed, _ = calculate_session_cost(
            hass,
            t0,
            t1,
            10.0,
            [],
            recorded_tariffs,
            {OPTION_TARIFF_MODE: TARIFF_MODE_FIXED, OPTION_TARIFF_FIXED_PRICE: 0.40},
        )
        self.assertEqual(cost_after_fixed, 1.50)

        cost_after_tou, _ = calculate_session_cost(
            hass,
            t0,
            t1,
            10.0,
            [],
            recorded_tariffs,
            {
                OPTION_TARIFF_MODE: TARIFF_MODE_TOU,
                OPTION_TARIFF_HC_START: "22:00:00",
                OPTION_TARIFF_HC_END: "06:00:00",
                OPTION_TARIFF_HC_PRICE: 0.50,
                OPTION_TARIFF_HP_PRICE: 0.80,
            },
        )
        self.assertEqual(cost_after_tou, 1.50)

    def test_translations_parity_for_tariff_steps(self) -> None:
        base = ROOT / "custom_components/daze_home"
        files = [base / "strings.json"] + sorted((base / "translations").glob("*.json"))
        self.assertEqual(len(files), 7)

        expected_hc_keys = {
            OPTION_TARIFF_HC_START_ENTITY,
            OPTION_TARIFF_HC_END_ENTITY,
            OPTION_TARIFF_HC2_ENABLED,
            OPTION_TARIFF_HC2_START,
            OPTION_TARIFF_HC2_START_ENTITY,
            OPTION_TARIFF_HC2_END,
            OPTION_TARIFF_HC2_END_ENTITY,
        }
        ref_keys: dict[tuple[str, str], set[str]] = {}
        for path in files:
            payload = json.loads(path.read_text(encoding="utf-8"))
            for step_id in ("tariff_tou", "tariff_tempo"):
                step = payload["options"]["step"][step_id]
                for section in ("data", "data_description"):
                    keys = set(step[section].keys())
                    self.assertTrue(
                        expected_hc_keys.issubset(keys),
                        f"Clés manquantes dans {path.name} ({step_id}.{section}): "
                        f"{expected_hc_keys - keys}",
                    )
                    if (step_id, section) not in ref_keys:
                        ref_keys[(step_id, section)] = keys
                    else:
                        self.assertEqual(
                            keys,
                            ref_keys[(step_id, section)],
                            f"Divergence de clés dans {path.name} ({step_id}.{section})",
                        )

    async def test_websocket_action_enforces_permissions_and_passes_context(self) -> None:
        hass = FakeHass()
        dev_reg = dr.async_get(hass)
        ent_reg = er.async_get(hass)
        dev = dev_reg.async_get_or_create(
            config_entry_id="entry_1",
            identifiers={(DOMAIN, "sock-01")},
            name="Dazebox Garage",
        )
        ent_reg.register(
            er.RegistryEntry(
                entity_id="sensor.daze_power",
                unique_id="sock-01_power",
                platform=DOMAIN,
                device_id=dev.id,
                config_entry_id="entry_1",
            )
        )
        ent_reg.register(
            er.RegistryEntry(
                entity_id="button.daze_start_charge",
                unique_id="sock-01_start_charge",
                platform=DOMAIN,
                device_id=dev.id,
                config_entry_id="entry_1",
            )
        )

        action_fn = getattr(websocket_action, "__wrapped__", websocket_action)

        # Utilisateur connecté sans droit de contrôle sur l'entité -> ERR_UNAUTHORIZED
        unauth_conn = FakeConnection(FakeUser(user_id="guest", is_admin=False))
        await action_fn(
            hass, unauth_conn, {"id": 1, "action": "start"}  # type: ignore[arg-type]
        )
        self.assertEqual(len(unauth_conn.errors), 1)
        self.assertEqual(unauth_conn.errors[0][1], websocket_api.ERR_UNAUTHORIZED)
        self.assertEqual(hass.services.calls, [])

        # Utilisateur autorisé sur l'entité -> exécution avec context=connection.context(msg)
        auth_conn = FakeConnection(
            FakeUser(
                user_id="driver_ok",
                is_admin=False,
                allowed_entities={"button.daze_start_charge"},
            )
        )
        msg = {"id": 2, "action": "start"}
        await action_fn(hass, auth_conn, msg)  # type: ignore[arg-type]
        self.assertEqual(auth_conn.errors, [])
        self.assertEqual(auth_conn.results, [(2, {"success": True, "charger_id": dev.id})])
        self.assertEqual(len(hass.services.calls), 1)
        self.assertEqual(
            hass.services.calls[0]["service_data"],
            {"entity_id": "button.daze_start_charge"},
        )
        self.assertEqual(
            hass.services.calls[0]["context"],
            {"user_id": "driver_ok", "msg_id": 2},
        )

    def test_lovelace_card_escapes_charger_name(self) -> None:
        card_src = (
            ROOT / "custom_components/daze_home/frontend/daze-home-card.js"
        ).read_text(encoding="utf-8")
        self.assertIn("this._esc(c.name)", card_src)
        self.assertIn("_esc(val)", card_src)

    async def test_simulator_config_persisted_across_restart(self) -> None:
        storage_backing: dict[str, object] = {}
        save_fn = getattr(websocket_save_simulator, "__wrapped__", websocket_save_simulator)

        # Utilisateur non authentifié -> refusé
        hass1 = FakeHass(storage_backing=storage_backing)
        unauth_conn = FakeConnection(user=None)  # type: ignore[arg-type]
        await save_fn(
            hass1,
            unauth_conn,
            {"id": 1, "config": {"selected_ids": ["dev-1"]}},  # type: ignore[arg-type]
        )
        self.assertEqual(len(unauth_conn.errors), 1)
        self.assertEqual(unauth_conn.errors[0][1], websocket_api.ERR_UNAUTHORIZED)

        # Sauvegarde avec filtrage des clés invalides et des listes surdimensionnées
        hc_slots = [i >= 44 or i < 12 for i in range(48)]
        auth_conn = FakeConnection(FakeUser(user_id="owner", is_admin=True))
        raw_cfg = {
            "tariff": {
                "preset": "custom",
                "mode": "tou",
                "hcPrice": 0.1449,
                "hpPrice": 0.2237,
                "hcSlots": hc_slots,
                "injected_key": "ignored",
            },
            "by_charger": {
                f"dev-{idx}": {
                    "batteryKwh": 70,
                    "currentSoc": 10,
                    "targetSoc": 100,
                    "plugIn": "22:30",
                    "departure": "07:30",
                    "phases": "mono",
                    "voltage": 232,
                    "mode": "hc_deadline",
                    "badKey": 999,
                }
                for idx in range(55)
            },
            "selected_ids": [f"dev-{idx}" for idx in range(55)],
        }
        await save_fn(hass1, auth_conn, {"id": 2, "config": raw_cfg})  # type: ignore[arg-type]
        self.assertEqual(auth_conn.errors, [])
        self.assertEqual(len(auth_conn.results), 1)
        saved = auth_conn.results[0][1]["simulator_config"]
        self.assertNotIn("injected_key", saved["tariff"])
        self.assertEqual(len(saved["tariff"]["hcSlots"]), 48)
        self.assertEqual(len(saved["by_charger"]), 50)
        self.assertNotIn("badKey", saved["by_charger"]["dev-0"])
        self.assertEqual(len(saved["selected_ids"]), 50)

        # Redémarrage simulé : nouvelle instance FakeHass lisant le même Store
        hass2 = FakeHass(storage_backing=storage_backing)
        loaded = await async_load_simulator_config(hass2)
        self.assertIsNotNone(loaded)
        assert loaded is not None
        self.assertEqual(loaded["tariff"]["hcPrice"], 0.1449)
        self.assertEqual(loaded["by_charger"]["dev-0"]["batteryKwh"], 70)
        self.assertEqual(loaded["by_charger"]["dev-0"]["currentSoc"], 10)
        self.assertEqual(loaded["selected_ids"][0], "dev-0")

        payload = _state_payload(hass2, [])
        self.assertEqual(payload["simulator_config"], loaded)

    def test_stop_charge_and_charging_switch_pause_labels(self) -> None:
        base = ROOT / "custom_components/daze_home"
        expected_labels = {
            "strings.json": ("Pause charging", "Pause", "Charging (pause / resume)"),
            "en.json": ("Pause charging", "Pause", "Charging (pause / resume)"),
            "fr.json": (
                "Mettre la charge en pause",
                "Mettre en pause",
                "Charge (pause / reprise)",
            ),
            "it.json": ("Metti in pausa la ricarica", "Pausa", "Ricarica (pausa / ripresa)"),
            "es.json": ("Pausar carga", "Pausar", "Carga (pausa / reanudación)"),
            "zh-Hans.json": ("暂停充电", "暂停", "充电（暂停 / 恢复）"),
            "ja.json": ("充電を一時停止", "一時停止", "充電（一時停止 / 再開）"),
        }
        files = [base / "strings.json"] + sorted((base / "translations").glob("*.json"))
        for path in files:
            data = json.loads(path.read_text(encoding="utf-8"))
            btn_name, cmd_stop, sw_name = expected_labels[path.name]
            self.assertEqual(data["entity"]["button"]["stop_charge"]["name"], btn_name)
            self.assertEqual(
                data["entity"]["sensor"]["available_charge_command"]["state"]["stop"],
                cmd_stop,
            )
            self.assertEqual(data["entity"]["switch"]["charging"]["name"], sw_name)


if __name__ == "__main__":
    unittest.main()
