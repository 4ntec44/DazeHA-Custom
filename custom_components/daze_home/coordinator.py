"""DataUpdateCoordinator pour l'intégration Daze."""

from __future__ import annotations

import asyncio
import logging
from datetime import timedelta

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .api import DazeApiClient
from .const import DOMAIN, MAX_CONCURRENT_SOCKET_REQUESTS
from .exceptions import DazeCannotConnectError
from .models import DazeAccountData, DazeEvse, DazeNetworkData, DazeSocket

_LOGGER = logging.getLogger(__name__)


class DazeCoordinator(DataUpdateCoordinator[DazeAccountData]):
    """Un coordinateur par compte Daze (multi-réseaux et multi-bornes)."""

    def __init__(
        self,
        hass: HomeAssistant,
        api: DazeApiClient,
        email: str,
        identity_id: str,
        update_interval: timedelta,
        config_entry: ConfigEntry | None = None,
    ) -> None:
        super().__init__(
            hass,
            _LOGGER,
            config_entry=config_entry,
            name=f"{DOMAIN} ({email})",
            update_interval=update_interval,
        )
        self._api = api
        self._email = email
        self._identity_id = identity_id
        self._semaphore = asyncio.Semaphore(MAX_CONCURRENT_SOCKET_REQUESTS)

    @property
    def api(self) -> DazeApiClient:
        return self._api

    def _previous_socket(self, socket_id: str) -> DazeSocket | None:
        if self.data is None:
            return None
        for network_data in self.data.networks.values():
            for evse in network_data.evses:
                for socket in evse.sockets:
                    if socket.id == socket_id:
                        return socket
        return None

    async def _async_update_data(self) -> DazeAccountData:
        try:
            networks = await self._api.async_get_networks(self._email)
            networks_data: dict[str, DazeNetworkData] = {}
            for network in networks:
                evses = await self._api.async_get_network_evses(network.uid)
                await asyncio.gather(
                    self._async_fill_socket_remote_info(evses),
                    self._async_fill_command_authorizations(evses),
                )
                networks_data[network.uid] = DazeNetworkData(
                    network=network, evses=evses
                )
            return DazeAccountData(
                identity_id=self._identity_id, networks=networks_data
            )
        except ConfigEntryAuthFailed:
            raise
        except DazeCannotConnectError as err:
            raise UpdateFailed(str(err)) from err

    async def _async_fill_socket_remote_info(self, evses: list[DazeEvse]) -> None:
        async def _fetch(socket: DazeSocket) -> None:
            async with self._semaphore:
                remote_info = await self._api.async_get_socket_remote_info(
                    socket.serial_number
                )
                if remote_info is not None:
                    socket.apply_remote_info(remote_info)

        sockets = [socket for evse in evses for socket in evse.sockets]
        if not sockets:
            return

        results = await asyncio.gather(
            *(_fetch(socket) for socket in sockets), return_exceptions=True
        )
        for socket, result in zip(sockets, results, strict=True):
            if isinstance(result, ConfigEntryAuthFailed):
                raise result
            if isinstance(result, Exception):
                _LOGGER.warning(
                    "Échec partiel remoteInfo sur %s, conservation des données précédentes : %s",
                    socket.serial_number,
                    result,
                )
                prev = self._previous_socket(socket.id)
                if prev is not None:
                    socket.copy_remote_info_from(prev)

    async def _async_fill_command_authorizations(self, evses: list[DazeEvse]) -> None:
        async def _fetch(evse: DazeEvse) -> None:
            async with self._semaphore:
                raw = await self._api.async_get_command_authorizations(
                    evse.serial_number
                )
                if not raw:
                    return
                by_serial = {
                    entry.get("socketSerialNumber"): entry.get("availableChargeCommand")
                    for entry in raw.get("socketAvailableChargeCommand") or []
                }
                for socket in evse.sockets:
                    if socket.serial_number in by_serial:
                        socket.apply_command_authorization(
                            by_serial[socket.serial_number]
                        )

        evses_with_sockets = [evse for evse in evses if evse.sockets]
        if not evses_with_sockets:
            return

        results = await asyncio.gather(
            *(_fetch(evse) for evse in evses_with_sockets), return_exceptions=True
        )
        for evse, result in zip(evses_with_sockets, results, strict=True):
            if isinstance(result, ConfigEntryAuthFailed):
                raise result
            if isinstance(result, Exception):
                _LOGGER.warning(
                    "Échec partiel commandAuthorizations sur %s, "
                    "conservation de la valeur précédente : %s",
                    evse.serial_number,
                    result,
                )
                for socket in evse.sockets:
                    prev = self._previous_socket(socket.id)
                    if prev is not None:
                        socket.apply_command_authorization(prev.available_charge_command)
