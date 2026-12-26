"""Tests de l'API REST Daze et de l'authentification Cognito avec backend simulé."""

from __future__ import annotations

import asyncio
import unittest

from tests.ha_compat import FakeClientSession, FakeDazeBackend  # noqa: E402,F401
from custom_components.daze_home.api import DazeApiClient  # noqa: E402
from custom_components.daze_home.auth import CognitoDirectAuthStrategy, DazeAuth  # noqa: E402
from custom_components.daze_home.exceptions import DazeCannotConnectError  # noqa: E402


class TestDazeApiAndAuth(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self) -> None:
        self.backend = FakeDazeBackend()
        self.session = FakeClientSession(self.backend)
        self.auth = DazeAuth(self.session, CognitoDirectAuthStrategy())  # type: ignore[arg-type]
        await self.auth.async_login(self.backend.email, self.backend.password)
        self.api = DazeApiClient(self.session, self.auth)  # type: ignore[arg-type]

    async def test_simulated_full_flow_and_command(self) -> None:
        profile = await self.api.async_get_user_profile(self.backend.email)
        self.assertIsNotNone(profile)
        self.assertEqual(profile["identityId"], self.backend.identity_id)

        networks = await self.api.async_get_networks(self.backend.email)
        self.assertEqual(len(networks), 1)
        self.assertEqual(networks[0].uid, "net-home-01")

        evses = await self.api.async_get_network_evses("net-home-01")
        self.assertEqual(len(evses), 1)
        self.assertEqual(evses[0].serial_number, "DBH0001")

        await self.api.async_start_charge("DBH0001-S1")
        self.assertEqual(self.backend.commands_executed, [("DBH0001-S1", "startcharge")])

    async def test_get_retries_on_timeout_but_post_never_retries(self) -> None:
        # Un timeout sur GET est rejoué une fois et aboutit au 2e essai
        self.backend.queue_fault("GET", "/v3/sockets/DBH0001-S1/remoteInfo", TimeoutError())
        self.backend.requests.clear()
        info = await self.api.async_get_socket_remote_info("DBH0001-S1")
        self.assertIsNotNone(info)
        get_calls = [r for r in self.backend.requests if r["method"] == "GET"]
        self.assertEqual(len(get_calls), 2)

        # Un timeout sur POST (start/stop/play) NE doit JAMAIS être rejoué
        for cmd_fn, cmd_name in (
            (self.api.async_start_charge, "startcharge"),
            (self.api.async_stop_charge, "stopcharge"),
            (self.api.async_play_charge, "playcharge"),
        ):
            path = f"/v3/sockets/DBH0001-S1/commands/{cmd_name}"
            self.backend.queue_fault("POST", path, TimeoutError())
            self.backend.requests.clear()
            with self.assertRaises(DazeCannotConnectError):
                await cmd_fn("DBH0001-S1")
            post_calls = [r for r in self.backend.requests if r["path"] == path]
            self.assertEqual(
                len(post_calls),
                1,
                f"Le POST {cmd_name} ne doit pas être rejoué après un timeout",
            )

    async def test_404_returns_none_on_get_and_raises_on_post(self) -> None:
        self.assertIsNone(await self.api.async_get_socket_remote_info("UNKNOWN-SOCKET"))

        self.backend.queue_fault(
            "POST",
            "/v3/sockets/DBH0001-S1/commands/stopcharge",
            (404, {"message": "Socket command endpoint not found"}),
        )
        with self.assertRaises(DazeCannotConnectError):
            await self.api.async_stop_charge("DBH0001-S1")

    async def test_concurrent_401_triggers_single_refresh(self) -> None:
        # Force l'expiration côté serveur simulé sans que le client le sache encore
        self.backend.access_token = "server-rotated-token"
        self.backend.requests.clear()

        r1, r2 = await asyncio.gather(
            self.api.async_get_networks(self.backend.email),
            self.api.async_get_network_evses("net-home-01"),
        )
        self.assertEqual(len(r1), 1)
        self.assertEqual(len(r2), 1)
        cognito_refreshes = [
            r
            for r in self.backend.requests
            if r["path"] == "cognito"
            and (r.get("body") or {}).get("AuthFlow") == "REFRESH_TOKEN_AUTH"
        ]
        self.assertEqual(len(cognito_refreshes), 1)


if __name__ == "__main__":
    unittest.main()
