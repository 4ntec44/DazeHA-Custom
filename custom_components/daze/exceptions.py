"""Hiérarchie d'exceptions partagée pour l'intégration Daze."""

from __future__ import annotations


class DazeError(Exception):
    """Erreur de base pour l'intégration Daze."""


class DazeAuthError(DazeError):
    """Erreur d'authentification Cognito."""


class DazeInvalidAuthError(DazeAuthError):
    """Identifiants rejetés ou compte introuvable."""


class DazeCannotConnectError(DazeError):
    """Erreur réseau, timeout ou réponse invalide du serveur."""
