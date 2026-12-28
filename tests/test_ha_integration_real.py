"""Tests d'intégration réalistes avec pytest-homeassistant-custom-component."""

from __future__ import annotations

import time
from datetime import UTC, datetime
from unittest.mock import patch

try:
    import pytest
except ImportError:  # Exécution stdlib unittest sans pytest installé
    pytest = None  # type: ignore[assignment]

if pytest is None:
    import unittest

    class TestRealHomeAssistantIntegration(unittest.TestCase):
        @unittest.skip("pytest-homeassistant-custom-component non installé dans cet environnement")
        def test_real_ha_suite_requires_pytest_plugin(self) -> None:
            pass
else:
    pytest.importorskip("pytest_homeassistant_custom_component")

    from homeassistant.const import CONF_EMAIL
    from homeassistant.core import HomeAssistant
    from homeassistant.data_entry_flow import FlowResultType
    from homeassistant.helpers import device_registry as dr
    from homeassistant.helpers import entity_registry as er
    from homeassistant.util import dt as dt_util
    from pytest_homeassistant_custom_component.common import (
        CLIENT_ID,
        MockConfigEntry,
        MockUser,
    )

    from custom_components.daze_home.const import (
        CONF_SCAN_INTERVAL,
        CONF_TOKEN,
        DOMAIN,
        OPTION_TARIFF_CURRENCY,
        OPTION_TARIFF_HC_END,
        OPTION_TARIFF_HC_START,
        OPTION_TARIFF_MODE,
        OPTION_TARIFF_TEMPO_BLUE_HC,
        OPTION_TARIFF_TEMPO_BLUE_HP,
        OPTION_TARIFF_TEMPO_COLOR_ENTITY,
        OPTION_TARIFF_TEMPO_DEFAULT_COLOR,
        OPTION_TARIFF_TEMPO_RED_HC,
        OPTION_TARIFF_TEMPO_RED_HP,
        OPTION_TARIFF_TEMPO_WHITE_HC,
        OPTION_TARIFF_TEMPO_WHITE_HP,
        TARIFF_MODE_TEMPO,
    )
    from custom_components.daze_home.tariff import (
        async_load_tempo_cache,
        resolve_tariff,
    )

    def _make_entry(backend) -> MockConfigEntry:
        return MockConfigEntry(
            domain=DOMAIN,
            version=2,
            unique_id=backend.identity_id,
            title=backend.email,
            data={
                CONF_EMAIL: backend.email,
                CONF_TOKEN: {
                    "access_token": backend.access_token,
                    "id_token": backend.id_token,
                    "refresh_token": backend.refresh_token,
                    "expires_at": time.time() + 3600,
                },
            },
            options={},
        )

    async def test_real_setup_devices_disabled_remote_and_dynamic_charger(
        hass: HomeAssistant, fake_daze_backend
    ) -> None:
        entry = _make_entry(fake_daze_backend)
        entry.add_to_hass(hass)

        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

        dev_reg = dr.async_get(hass)
        ent_reg = er.async_get(hass)

        net_dev = dev_reg.async_get_device(identifiers={(DOMAIN, "net-home-01")})
        evse_dev = dev_reg.async_get_device(identifiers={(DOMAIN, "DBH0001")})
        sock_dev = dev_reg.async_get_device(identifiers={(DOMAIN, "sock-01")})
        assert net_dev is not None
        assert evse_dev is not None and evse_dev.via_device_id == net_dev.id
        assert sock_dev is not None and sock_dev.via_device_id == evse_dev.id

        # session_energy actif par défaut, session_energy_remote désactivé par défaut
        energy_ent = ent_reg.async_get_entity_id("sensor", DOMAIN, "sock-01_session_energy")
        remote_ent = ent_reg.async_get_entity_id(
            "sensor", DOMAIN, "sock-01_session_energy_remote"
        )
        assert energy_ent is not None
        assert remote_ent is not None
        assert ent_reg.async_get(energy_ent).disabled_by is None
        assert (
            ent_reg.async_get(remote_ent).disabled_by
            == er.RegistryEntryDisabler.INTEGRATION
        )

        # Ajout dynamique d'une seconde borne sans rechargement
        fake_daze_backend.add_second_charger()
        await entry.runtime_data.async_refresh()
        await hass.async_block_till_done()

        evse2_dev = dev_reg.async_get_device(identifiers={(DOMAIN, "DBH0002")})
        sock2_dev = dev_reg.async_get_device(identifiers={(DOMAIN, "sock-02")})
        assert evse2_dev is not None and evse2_dev.via_device_id == net_dev.id
        assert sock2_dev is not None and sock2_dev.via_device_id == evse2_dev.id
        assert ent_reg.async_get_entity_id("switch", DOMAIN, "sock-02_charging") is not None

    async def test_real_switch_standby_off_vs_unknown(
        hass: HomeAssistant, fake_daze_backend
    ) -> None:
        fake_daze_backend.command_auth_by_evse["DBH0001"]["socketAvailableChargeCommand"] = []
        fake_daze_backend.remote_info_by_socket["DBH0001-S1"]["chargeSession"] = {}
        entry = _make_entry(fake_daze_backend)
        entry.add_to_hass(hass)

        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

        sw_entity_id = er.async_get(hass).async_get_entity_id(
            "switch", DOMAIN, "sock-01_charging"
        )
        assert sw_entity_id is not None
        assert hass.states.get(sw_entity_id).state == "off"

        # Dès qu'une session reste signalée sans commande connue -> unknown
        fake_daze_backend.remote_info_by_socket["DBH0001-S1"]["chargeSession"] = {
            "sessionId": "sess-ambigu"
        }
        await entry.runtime_data.async_refresh()
        await hass.async_block_till_done()
        assert hass.states.get(sw_entity_id).state == "unknown"

    async def test_real_tariff_name_dedup(hass: HomeAssistant, fake_daze_backend) -> None:
        fake_daze_backend.networks[0]["name"] = "Tarif"
        entry = _make_entry(fake_daze_backend)
        entry.add_to_hass(hass)

        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

        tariff_entity_id = er.async_get(hass).async_get_entity_id(
            "sensor", DOMAIN, "net-home-01_tariff"
        )
        assert tariff_entity_id is not None
        reg_entry = er.async_get(hass).async_get(tariff_entity_id)
        assert reg_entry.translation_key is None
        state = hass.states.get(tariff_entity_id)
        assert state is not None
        assert not state.name.lower().startswith("tarif tarif")

    async def test_real_websocket_permissions_enforced(
        hass: HomeAssistant,
        fake_daze_backend,
        hass_ws_client,
        hass_admin_user: MockUser,
    ) -> None:
        entry = _make_entry(fake_daze_backend)
        entry.add_to_hass(hass)

        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

        limited_user = MockUser(groups=[]).add_to_hass(hass)
        limited_refresh = await hass.auth.async_create_refresh_token(
            limited_user, CLIENT_ID
        )
        limited_token = hass.auth.async_create_access_token(limited_refresh)
        unauth_client = await hass_ws_client(hass, limited_token)
        await unauth_client.send_json(
            {"id": 1, "type": "daze_home/dashboard_action", "action": "start"}
        )
        resp = await unauth_client.receive_json()
        assert not resp["success"]
        assert resp["error"]["code"] == "unauthorized"
        assert fake_daze_backend.commands_executed == []

        admin_refresh = await hass.auth.async_create_refresh_token(
            hass_admin_user, CLIENT_ID
        )
        admin_token = hass.auth.async_create_access_token(admin_refresh)
        admin_client = await hass_ws_client(hass, admin_token)
        await admin_client.send_json(
            {"id": 2, "type": "daze_home/dashboard_action", "action": "start"}
        )
        ok_resp = await admin_client.receive_json()
        assert ok_resp["success"] is True
        assert fake_daze_backend.commands_executed == [("DBH0001-S1", "startcharge")]

    async def test_real_options_flow_and_tempo_store_restart(
        hass: HomeAssistant, fake_daze_backend
    ) -> None:
        hass.states.async_set("sensor.rte_tempo", "Rouge")
        entry = _make_entry(fake_daze_backend)
        entry.add_to_hass(hass)

        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

        result = await hass.config_entries.options.async_init(entry.entry_id)
        assert result["type"] is FlowResultType.FORM
        result2 = await hass.config_entries.options.async_configure(
            result["flow_id"],
            user_input={CONF_SCAN_INTERVAL: 60, OPTION_TARIFF_MODE: TARIFF_MODE_TEMPO},
        )
        assert result2["type"] is FlowResultType.FORM
        assert result2["step_id"] == "tariff_tempo"

        result3 = await hass.config_entries.options.async_configure(
            result2["flow_id"],
            user_input={
                OPTION_TARIFF_CURRENCY: "EUR",
                OPTION_TARIFF_TEMPO_COLOR_ENTITY: "sensor.rte_tempo",
                OPTION_TARIFF_TEMPO_DEFAULT_COLOR: "blue",
                OPTION_TARIFF_HC_START: "22:00:00",
                OPTION_TARIFF_HC_END: "06:00:00",
                OPTION_TARIFF_TEMPO_BLUE_HC: 0.1296,
                OPTION_TARIFF_TEMPO_BLUE_HP: 0.1609,
                OPTION_TARIFF_TEMPO_WHITE_HC: 0.1486,
                OPTION_TARIFF_TEMPO_WHITE_HP: 0.1894,
                OPTION_TARIFF_TEMPO_RED_HC: 0.1568,
                OPTION_TARIFF_TEMPO_RED_HP: 0.7562,
            },
        )
        assert result3["type"] is FlowResultType.CREATE_ENTRY
        await hass.async_block_till_done()

        with patch.object(dt_util, "DEFAULT_TIME_ZONE", UTC):
            # Enregistre la couleur Tempo du jour puis décharge (sauvegarde sur .storage)
            resolve_tariff(
                hass,
                entry.options,
                None,
                at_dt=datetime(2026, 12, 25, 14, 0, tzinfo=UTC),
            )
            assert await hass.config_entries.async_unload(entry.entry_id)
            await hass.async_block_till_done()

            # Simule un redémarrage : vide le cache mémoire, recharge depuis Store,
            # puis vérifie à 02:30 le 26/12 alors que l'entité affiche déjà Bleu.
            hass.data.pop("_daze_tempo_day_colors", None)
            hass.data.pop("_daze_tempo_store", None)
            await async_load_tempo_cache(hass)
            hass.states.async_set("sensor.rte_tempo", "Bleu")

            night = resolve_tariff(
                hass,
                entry.options,
                None,
                at_dt=datetime(2026, 12, 26, 2, 30, tzinfo=UTC),
            )
        assert night.tempo_color == "red"
