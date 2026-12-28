"""Tests d'intégration : switch, energy, via_device_id, options et ajout dynamique."""

from __future__ import annotations

import ast
import json
import time
import unittest
from pathlib import Path

from tests.ha_compat import (
    FakeClientSession,
    FakeConfigEntry,
    FakeDazeBackend,
    FakeHass,
    patch_fake_hass_env,
)

# isort: split
from homeassistant.components.sensor import SensorStateClass  # noqa: E402
from homeassistant.const import CONF_EMAIL  # noqa: E402
from homeassistant.helpers import device_registry as dr  # noqa: E402

import custom_components.daze_home as daze_init  # noqa: E402
from custom_components.daze_home.const import CONF_TOKEN, DOMAIN  # noqa: E402
from custom_components.daze_home.models import DazeNetwork  # noqa: E402
from custom_components.daze_home.sensor import (  # noqa: E402
    SOCKET_SENSOR_DESCRIPTIONS,
    DazeNetworkTariffSensor,
)

ROOT = Path(__file__).resolve().parent.parent


def _should_stop_at_0630(switch_state: str) -> bool:
    """Équivalent exact de la condition YAML: NOT (state == 'off')."""
    return switch_state != "off"


class TestIntegrationAndEntities(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self) -> None:
        self._env_cm = patch_fake_hass_env()
        self._env_cm.__enter__()
        self.backend = FakeDazeBackend()
        self.session = FakeClientSession(self.backend)
        self.hass = FakeHass(self.session)
        self.entry = FakeConfigEntry(
            data={
                CONF_EMAIL: self.backend.email,
                CONF_TOKEN: {
                    "access_token": self.backend.access_token,
                    "id_token": self.backend.id_token,
                    "refresh_token": self.backend.refresh_token,
                    "expires_at": time.time() + 3600,
                },
            },
            options={},
            unique_id=self.backend.identity_id,
        )
        self.hass.config_entries.add(self.entry)
        import contextlib

        with contextlib.suppress(ImportError):
            from homeassistant.config_entries import ConfigEntryState

            self.entry.state = ConfigEntryState.SETUP_IN_PROGRESS

    async def asyncTearDown(self) -> None:
        runtime = getattr(self.entry, "runtime_data", None)
        if runtime is not None and hasattr(runtime, "async_shutdown"):
            await runtime.async_shutdown()
        self._env_cm.__exit__(None, None, None)

    async def test_setup_coordinator_config_entry_and_device_hierarchy(self) -> None:
        ok = await daze_init.async_setup_entry(self.hass, self.entry)  # type: ignore[arg-type]
        self.assertTrue(ok)

        coordinator = self.entry.runtime_data
        self.assertIs(coordinator.config_entry, self.entry)

        dev_reg = dr.async_get(self.hass)
        # Vérifie l'ordre parent -> enfant et l'utilisation stricte de via_device_id
        self.assertGreaterEqual(len(dev_reg.creation_order), 3)
        order_idents = [ident for _, ident, _ in dev_reg.creation_order[:3]]
        self.assertEqual(
            order_idents,
            [
                (DOMAIN, "net-home-01"),
                (DOMAIN, "DBH0001"),
                (DOMAIN, "sock-01"),
            ],
        )
        net_dev = dev_reg.async_get_device({(DOMAIN, "net-home-01")})
        evse_dev = dev_reg.async_get_device({(DOMAIN, "DBH0001")})
        sock_dev = dev_reg.async_get_device({(DOMAIN, "sock-01")})
        self.assertIsNotNone(net_dev)
        self.assertIsNotNone(evse_dev)
        self.assertIsNotNone(sock_dev)
        self.assertIsNone(net_dev.via_device_id)
        self.assertEqual(evse_dev.via_device_id, net_dev.id)
        self.assertEqual(sock_dev.via_device_id, evse_dev.id)

    async def test_switch_unknown_state_and_0630_automation(self) -> None:
        await daze_init.async_setup_entry(self.hass, self.entry)  # type: ignore[arg-type]
        switches = self.hass.added_entities["switch"]
        self.assertEqual(len(switches), 1)
        sw = switches[0]

        # Commande 3 = pause -> éteint ; commande 2 = charge -> allumé
        self.assertFalse(sw.is_on)
        sw._socket.available_charge_command = 2
        self.assertTrue(sw.is_on)

        # Sans commande connue mais avec session encore signalée -> doute réel -> None (inconnu)
        sw._socket.available_charge_command = None
        self.assertIsNone(sw.is_on)
        sw._socket.available_charge_command = 0
        self.assertIsNone(sw.is_on)

        # Borne en veille propre (evse_state == 1, sans session ni puissance) -> False (éteint)
        sw._socket.session_id = None
        sw._socket.last_power = 0
        sw._socket.last_status = 1
        sw._socket.is_paused = False
        self.assertFalse(sw.is_on)

        # Doute réel si puissance > 0 ou état EVSE hors veille sans commande connue -> None
        sw._socket.last_power = 120
        self.assertIsNone(sw.is_on)
        sw._socket.last_power = 0
        sw._socket.evse_state = 2
        self.assertIsNone(sw.is_on)

        # Condition d'automatisation 06h30 : stoppe si on / unknown / unavailable, mais pas si off
        self.assertTrue(_should_stop_at_0630("on"))
        self.assertTrue(_should_stop_at_0630("unknown"))
        self.assertTrue(_should_stop_at_0630("unavailable"))
        self.assertFalse(_should_stop_at_0630("off"))

    async def test_token_refresh_does_not_trigger_options_listener(self) -> None:
        await daze_init.async_setup_entry(self.hass, self.entry)  # type: ignore[arg-type]
        coordinator = self.entry.runtime_data
        refresh_calls = 0
        original_update = coordinator.async_update_listeners

        def _spy_listeners() -> None:
            nonlocal refresh_calls
            refresh_calls += 1
            original_update()

        coordinator.async_update_listeners = _spy_listeners

        # 1. Renouvellement de token -> modifie entry.data uniquement -> aucune réaction options
        import asyncio
        self.backend.access_token = "old-token"
        await coordinator.api._auth.async_refresh()
        await asyncio.sleep(0)
        self.assertEqual(refresh_calls, 0)

        # 2. Modification d'une option -> déclenche la mise à jour
        self.hass.config_entries.async_update_entry(
            self.entry, options={"show_chart": False}
        )
        await asyncio.sleep(0)
        self.assertEqual(refresh_calls, 1)

    async def test_dynamic_new_charger_added_without_reload(self) -> None:
        await daze_init.async_setup_entry(self.hass, self.entry)  # type: ignore[arg-type]
        initial_switches = len(self.hass.added_entities["switch"])
        initial_buttons = len(self.hass.added_entities["button"])
        initial_sensors = len(self.hass.added_entities["sensor"])
        initial_binary = len(self.hass.added_entities["binary_sensor"])
        self.assertEqual(initial_switches, 1)

        # Une nouvelle borne apparaît côté API Daze
        self.backend.add_second_charger()
        await self.entry.runtime_data.async_refresh()

        self.assertEqual(len(self.hass.added_entities["switch"]), initial_switches + 1)
        self.assertEqual(len(self.hass.added_entities["button"]), initial_buttons + 3)
        self.assertGreater(len(self.hass.added_entities["sensor"]), initial_sensors)
        self.assertGreater(len(self.hass.added_entities["binary_sensor"]), initial_binary)

        dev_reg = dr.async_get(self.hass)
        net_dev = dev_reg.async_get_device({(DOMAIN, "net-home-01")})
        evse2_dev = dev_reg.async_get_device({(DOMAIN, "DBH0002")})
        sock2_dev = dev_reg.async_get_device({(DOMAIN, "sock-02")})
        self.assertIsNotNone(evse2_dev)
        self.assertIsNotNone(sock2_dev)
        self.assertEqual(evse2_dev.via_device_id, net_dev.id)
        self.assertEqual(sock2_dev.via_device_id, evse2_dev.id)

    def test_session_energy_total_increasing_and_no_last_reset(self) -> None:
        by_key = {desc.key: desc for desc in SOCKET_SENSOR_DESCRIPTIONS}
        for key in ("session_energy", "session_energy_remote"):
            self.assertEqual(by_key[key].state_class, SensorStateClass.TOTAL_INCREASING)
        self.assertTrue(by_key["session_energy"].entity_registry_enabled_default)
        self.assertFalse(by_key["session_energy_remote"].entity_registry_enabled_default)

        sensor_src = (ROOT / "custom_components/daze_home/sensor.py").read_text(encoding="utf-8")
        self.assertIn("from typing import Any", sensor_src)
        self.assertNotIn("last_reset", sensor_src)

    def test_tariff_sensor_name_avoids_tarif_repetition(self) -> None:
        class _DummyCoord:
            def __init__(self, h: FakeHass) -> None:
                self.hass = h
                self.data = None
                self.last_update_success = True

            def async_add_listener(self, listener: object, context: object = None) -> object:
                return lambda: None

        # Appareil nommé « Tarif » -> supprime le suffixe répété (« Tarif »)
        hass_tarif = FakeHass()
        dev_reg = dr.async_get(hass_tarif)
        dev_reg.async_get_or_create(
            config_entry_id="entry_1",
            identifiers={(DOMAIN, "net-tarif")},
            name="Tarif",
        )
        net_tarif = DazeNetwork.from_dict({"uid": "net-tarif", "name": "Tarif"})
        sensor_tarif = DazeNetworkTariffSensor(
            _DummyCoord(hass_tarif), self.entry, "net-tarif", net_tarif  # type: ignore[arg-type]
        )
        sensor_tarif.hass = hass_tarif
        self.assertIsNone(sensor_tarif.translation_key)
        self.assertIsNone(sensor_tarif.name)

        # Appareil nommé « Maison Principale » -> conserve « Tarif énergie »
        hass_home = FakeHass()
        dr.async_get(hass_home).async_get_or_create(
            config_entry_id="entry_1",
            identifiers={(DOMAIN, "net-home")},
            name="Maison Principale",
        )
        net_home = DazeNetwork.from_dict({"uid": "net-home", "name": "Maison Principale"})
        sensor_home = DazeNetworkTariffSensor(
            _DummyCoord(hass_home), self.entry, "net-home", net_home  # type: ignore[arg-type]
        )
        sensor_home.hass = hass_home
        self.assertEqual(sensor_home.translation_key, "tariff")
        self.assertFalse(sensor_home._device_name_starts_with_tariff())
        if getattr(sensor_home, "platform_data", "absent") is not None:
            self.assertIsNotNone(sensor_home.name)

    def test_hacs_manifest_and_clean_imports(self) -> None:
        hacs = json.loads((ROOT / "hacs.json").read_text(encoding="utf-8"))
        version_parts = tuple(int(p) for p in hacs["homeassistant"].split("."))
        self.assertGreaterEqual(version_parts, (2026, 8, 0))

        manifest = json.loads(
            (ROOT / "custom_components/daze_home/manifest.json").read_text(encoding="utf-8")
        )
        self.assertIn("4ntec44/DazeHA-Custom", manifest["documentation"])
        self.assertIn("4ntec44/DazeHA-Custom/issues", manifest["issue_tracker"])
        self.assertNotIn("Daze-Prev", manifest["documentation"])
        self.assertNotIn("Daze-Prev", manifest["issue_tracker"])

        # Vérifie l'absence d'imports inutilisés dans tariff.py
        tariff_src = (ROOT / "custom_components/daze_home/tariff.py").read_text(encoding="utf-8")
        tree = ast.parse(tariff_src)
        imported: set[str] = set()
        used: set[str] = set()
        for node in ast.walk(tree):
            if isinstance(node, ast.ImportFrom):
                if node.module == "__future__":
                    continue
                for alias in node.names:
                    imported.add(alias.asname or alias.name)
            elif isinstance(node, ast.Name):
                used.add(node.id)
        unused = imported - used
        self.assertEqual(unused, set(), f"Imports inutilisés dans tariff.py : {unused}")


if __name__ == "__main__":
    unittest.main()
