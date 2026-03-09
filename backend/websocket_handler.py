"""WebSocket handler for real-time game updates."""

import asyncio
import json
from typing import Callable

from fastapi import WebSocket

from game_manager import GameManager


class ConnectionManager:
    """Manages WebSocket connections per game room."""

    def __init__(self, game_manager: GameManager):
        self.game_manager = game_manager
        self._rooms: dict[str, dict[str, WebSocket]] = {}  # code -> {player_id: ws}
        self._player_room: dict[str, str] = {}  # player_id -> code

    async def connect(
        self, websocket: WebSocket, code: str, player_id: str, token: str
    ) -> bool:
        """Accept connection and add to room. Returns False if invalid."""
        if not self.game_manager.verify_token(player_id, token):
            return False

        game = self.game_manager.get_game(code.upper())
        if not game:
            return False

        await websocket.accept()
        code_upper = code.upper()

        if code_upper not in self._rooms:
            self._rooms[code_upper] = {}
        self._rooms[code_upper][player_id] = websocket
        self._player_room[player_id] = code_upper

        self.game_manager.set_player_disconnected(code_upper, player_id, False)
        return True

    def disconnect(self, player_id: str):
        """Remove connection and mark player disconnected."""
        code = self._player_room.pop(player_id, None)
        if not code or code not in self._rooms:
            return

        self._rooms[code].pop(player_id, None)
        if not self._rooms[code]:
            del self._rooms[code]

        self.game_manager.set_player_disconnected(code, player_id, True)

    async def broadcast_state(self, code: str):
        """Broadcast full game state to all players in room."""
        code_upper = code.upper()
        if code_upper not in self._rooms:
            return

        room = self._rooms[code_upper]
        for player_id, ws in list(room.items()):
            try:
                state = self.game_manager.get_game_for_player(code_upper, player_id)
                if state:
                    await ws.send_json({"type": "state", "payload": state})
            except Exception:
                pass

    async def send_to_player(self, code: str, player_id: str, message: dict):
        """Send message to a specific player in a room."""
        code_upper = code.upper()
        if code_upper not in self._rooms:
            return
        ws = self._rooms[code_upper].get(player_id)
        if ws:
            try:
                await ws.send_json(message)
            except Exception:
                pass
