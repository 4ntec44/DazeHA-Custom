"""Tests tarification Tempo 06h-06h, coût par tranche horaire, permissions panneau et échappement carte."""

from __future__ import annotations

import unittest
from datetime import datetime, time, timezone
from pathlib import Path

from tests.ha_compat import FakeConnection, FakeHass, FakeState, FakeUser  # noqa: E402
from homeassistant.components import websocket_api  # noqa: E402
from homeassistant.helpers import device_registry as dr  # noqa: E402
from homeassistant.helpers import entity_registry as er  # noqa: E402

from custom_components.daze_home.const import (  # noqa: E402
    DOMAIN,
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
    TARIFF_MODE_TEMPO,
    TARIFF_MODE_TOU,
)
from custom_components.daze_home.panel import (  # noqa: E402
    calculate_session_cost,
    websocket_action,
)
from custom_components.daze_home.tariff import (  # noqa: E402
    resolve_tariff,
    scheduled_change_times,
    tempo_effective_date,
)


ROOT = Path(__file__).resolve().parent.parent


class TestTariffAndPanel(unittest.IsolatedAsyncioTestCase):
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
        dt_eve = datetime(2026, 12, 25, 23, 0, tzinfo=timezone.utc)
        self.assertEqual(tempo_effective_date(dt_eve), dt_eve.date())
        hass.states.async_set(
            "sensor.rte_tempo",
            "Rouge",
            attributes={"yesterday": "Blanc"},
            last_changed=datetime(2026, 12, 25, 6, 0, tzinfo=timezone.utc),
        )
        res_eve = resolve_tariff(hass, opts, None, at_dt=dt_eve)
        self.assertEqual(res_eve.tempo_color, "red")
        self.assertEqual(res_eve.period, "hc")
        self.assertEqual(res_eve.price, 0.16)

        # 26 décembre à 02:30 (< 06:00) : même si l'entité passe déjà à "Bleu" à minuit,
        # la règle Tempo 06h->06h doit conserver la couleur de la veille (Rouge).
        dt_night = datetime(2026, 12, 26, 2, 30, tzinfo=timezone.utc)
        self.assertEqual(tempo_effective_date(dt_night), dt_eve.date())
        hass.states.async_set(
            "sensor.rte_tempo",
            "Bleu",
            last_changed=datetime(2026, 12, 26, 0, 1, tzinfo=timezone.utc),
        )
        res_night = resolve_tariff(hass, opts, None, at_dt=dt_night)
        self.assertEqual(res_night.tempo_color, "red")

        # À 06:00 le 26 décembre, la nouvelle journée Tempo (Bleu) s'applique
        dt_morning = datetime(2026, 12, 26, 6, 0, tzinfo=timezone.utc)
        self.assertEqual(tempo_effective_date(dt_morning), dt_morning.date())
        res_morning = resolve_tariff(hass, opts, None, at_dt=dt_morning)
        self.assertEqual(res_morning.tempo_color, "blue")
        self.assertEqual(res_morning.period, "hp")
        self.assertEqual(res_morning.price, 0.16)

    def test_session_cost_calculated_per_timeslot(self) -> None:
        hass = FakeHass()
        opts = {
            OPTION_TARIFF_MODE: TARIFF_MODE_TOU,
            OPTION_TARIFF_HC_START: "22:00:00",
            OPTION_TARIFF_HC_END: "06:00:00",
            OPTION_TARIFF_HC_PRICE: 0.20,
            OPTION_TARIFF_HP_PRICE: 0.40,
        }
        # Session 05:00 -> 07:00 (2h, total 10 kWh : 6 kWh pendant l'heure HC, 4 kWh pendant l'heure HP)
        t0 = datetime(2026, 12, 26, 5, 0, tzinfo=timezone.utc)
        t_switch = datetime(2026, 12, 26, 6, 0, tzinfo=timezone.utc)
        t1 = datetime(2026, 12, 26, 7, 0, tzinfo=timezone.utc)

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

        # Même sans checkpoint intermédiaire à 06:00, la frontière tarifaire est interpolée sur le temps
        cost_interp, _ = calculate_session_cost(hass, t0, t1, 10.0, [], [], opts)
        # 50% en HC (0.20) + 50% en HP (0.40) => 5*0.20 + 5*0.40 = 3.00
        self.assertEqual(cost_interp, 3.00)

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

        # Utilisateur connecté sans droit de contrôle sur l'entité -> ERR_UNAUTHORIZED
        unauth_conn = FakeConnection(FakeUser(user_id="guest", is_admin=False))
        await websocket_action(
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
        await websocket_action(hass, auth_conn, msg)  # type: ignore[arg-type]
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


if __name__ == "__main__":
    unittest.main()
