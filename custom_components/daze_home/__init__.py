"""Intégration Home Assistant pour les bornes DAZE (Dazebox Home)."""

from __future__ import annotations

from datetime import timedelta
from typing import TypeAlias

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_EMAIL, CONF_PASSWORD, Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .api import DazeApiClient
from .auth import CognitoDirectAuthStrategy, DazeAuth, TokenSet
from .const import (
    CONF_SCAN_INTERVAL,
    CONF_TOKEN,
    DEFAULT_SCAN_INTERVAL,
    DEFAULT_SHOW_DASHBOARD,
    OPTION_SHOW_DASHBOARD,
)
from .coordinator import DazeCoordinator
from .entity import sync_ensure_devices
from .panel import (
    async_register_dashboard,
    async_register_frontend_assets,
    async_unregister_dashboard,
)
from .tariff import async_load_tempo_cache, async_save_tempo_cache

DazeConfigEntry: TypeAlias = ConfigEntry[DazeCoordinator]  # noqa: UP040

PLATFORMS: list[Platform] = [
    Platform.BINARY_SENSOR,
    Platform.BUTTON,
    Platform.SENSOR,
    Platform.SWITCH,
]


async def async_migrate_entry(hass: HomeAssistant, entry: DazeConfigEntry) -> bool:
    """Migre les anciennes entrées de configuration."""
    if entry.version == 1:
        # v2 : ne plus conserver le mot de passe en clair dans core.config_entries.
        new_data = {k: v for k, v in entry.data.items() if k != CONF_PASSWORD}
        hass.config_entries.async_update_entry(entry, data=new_data, version=2)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: DazeConfigEntry) -> bool:
    """Configure une entrée Daze et son panneau latéral intégré."""
    session = async_get_clientsession(hass)
    tokens = TokenSet.from_dict(entry.data[CONF_TOKEN])

    async def _async_persist_tokens(new_tokens: TokenSet) -> None:
        hass.config_entries.async_update_entry(
            entry, data={**entry.data, CONF_TOKEN: new_tokens.as_dict()}
        )

    auth = DazeAuth(
        session,
        CognitoDirectAuthStrategy(),
        tokens=tokens,
        token_update_callback=_async_persist_tokens,
    )
    api = DazeApiClient(session, auth)
    coordinator = DazeCoordinator(
        hass,
        api,
        email=entry.data[CONF_EMAIL],
        identity_id=entry.unique_id or "",
        update_interval=_scan_interval(entry),
        config_entry=entry,
    )
    await coordinator.async_config_entry_first_refresh()

    if coordinator.data is not None:
        sync_ensure_devices(hass, entry, coordinator.data)

    entry.runtime_data = coordinator
    last_options: dict[str, object] = dict(entry.options)

    async def _async_update_listener(
        hass: HomeAssistant, updated_entry: DazeConfigEntry
    ) -> None:
        """Applique la mise à jour d'options uniquement si entry.options a changé."""
        nonlocal last_options
        current_options = dict(updated_entry.options)
        if current_options == last_options:
            return
        last_options = current_options

        scan_interval = _scan_interval(updated_entry)
        if coordinator.update_interval != scan_interval:
            coordinator.update_interval = scan_interval
            await coordinator.async_request_refresh()
        else:
            # Notifie immédiatement les entités (notamment le capteur tarif) des nouvelles options.
            coordinator.async_update_listeners()

        await async_register_frontend_assets(hass)
        if updated_entry.options.get(OPTION_SHOW_DASHBOARD, DEFAULT_SHOW_DASHBOARD):
            await async_register_dashboard(hass)
        else:
            async_unregister_dashboard(hass)

    await async_load_tempo_cache(hass)
    entry.async_on_unload(entry.add_update_listener(_async_update_listener))

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)

    await async_register_frontend_assets(hass)
    if entry.options.get(OPTION_SHOW_DASHBOARD, DEFAULT_SHOW_DASHBOARD):
        await async_register_dashboard(hass)

    return True


def _scan_interval(entry: DazeConfigEntry) -> timedelta:
    return timedelta(
        seconds=entry.options.get(
            CONF_SCAN_INTERVAL, DEFAULT_SCAN_INTERVAL.total_seconds()
        )
    )


async def async_unload_entry(hass: HomeAssistant, entry: DazeConfigEntry) -> bool:
    """Décharge proprement l'intégration et retire le panneau si plus aucune entrée."""
    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok:
        await async_save_tempo_cache(hass)
        remaining = [
            e
            for e in hass.config_entries.async_entries(entry.domain)
            if e.entry_id != entry.entry_id
        ]
        if not remaining:
            async_unregister_dashboard(hass)
    return unload_ok
