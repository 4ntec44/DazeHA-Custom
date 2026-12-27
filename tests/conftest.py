"""Fixtures pytest pour les tests avec Home Assistant réel."""

from __future__ import annotations

from collections.abc import Iterator
from unittest.mock import patch

import pytest

from tests.ha_compat import FakeClientSession, FakeDazeBackend


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations: None) -> None:
    """Autorise le chargement de custom_components/daze_home dans Home Assistant."""


@pytest.fixture
def fake_daze_backend() -> Iterator[FakeDazeBackend]:
    """Fournit une API Daze simulée raccordée à async_get_clientsession."""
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
    ):
        yield backend
