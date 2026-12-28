"""Fixtures pytest pour les tests avec Home Assistant réel."""

from __future__ import annotations

from collections.abc import AsyncIterator
from unittest.mock import AsyncMock, patch

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component

from tests.ha_compat import FakeClientSession, FakeDazeBackend


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations: None) -> None:
    """Autorise le chargement de custom_components/daze_home dans Home Assistant."""


@pytest.fixture
async def fake_daze_backend(hass: HomeAssistant) -> AsyncIterator[FakeDazeBackend]:
    """Fournit une API Daze simulée raccordée à async_get_clientsession."""
    # Conserve http et websocket_api réels (utilisés par hass_ws_client) tout en
    # évitant de charger la wheel frontend complète absente de l'environnement CI.
    hass.config.components.add("frontend")
    hass.config.components.add("panel_custom")
    if "http" not in hass.config.components:
        assert await async_setup_component(hass, "http", {"http": {}})
    if "websocket_api" not in hass.config.components:
        assert await async_setup_component(hass, "websocket_api", {})

    backend = FakeDazeBackend()
    session = FakeClientSession(backend)
    with (
        patch(
            "custom_components.daze_home.async_get_clientsession",
            return_value=session,
        ),
        patch(
            "custom_components.daze_home.config_flow.async_get_clientsession",
            return_value=session,
        ),
        patch(
            "custom_components.daze_home.panel.async_register_panel",
            new_callable=AsyncMock,
        ),
        patch("custom_components.daze_home.panel.frontend.add_extra_js_url"),
        patch("custom_components.daze_home.panel.frontend.async_remove_panel"),
    ):
        yield backend
