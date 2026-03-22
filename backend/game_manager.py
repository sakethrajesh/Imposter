"""Game state management for Imposter."""

import json
import random
import string
from pathlib import Path
from typing import Optional

# Game state types
GAME_PHASES = ("lobby", "playing", "reveal")
MIN_PLAYERS = 3
MAX_PLAYERS = 8
PRESET_CATEGORIES = ("Sports", "History", "Pop Culture")


def load_words() -> list[str]:
    """Load word list from JSON file."""
    path = Path(__file__).parent / "words.json"
    with open(path) as f:
        return json.load(f)


def generate_code() -> str:
    """Generate a 6-character game code."""
    chars = string.ascii_uppercase + string.digits
    return "".join(random.choices(chars, k=6))


class GameManager:
    """Manages game state in memory."""

    def __init__(self):
        self._games: dict[str, dict] = {}
        self._player_tokens: dict[str, str] = {}
        self._words = load_words()

    def create_game(self, player_name: str) -> tuple[str, str, str]:
        """Create a new game. Returns (code, player_id, token)."""
        code = generate_code()
        while code in self._games:
            code = generate_code()

        player_id = f"p_{random.randint(10000, 99999)}"
        token = f"t_{random.randint(100000, 999999)}"
        self._player_tokens[player_id] = token

        self._games[code] = {
            "code": code,
            "phase": "lobby",
            "players": [
                {"id": player_id, "name": player_name, "isHost": True, "disconnected": False}
            ],
            "hostId": player_id,
            # Categories (themes) for the word bank.
            "categories": {},
            # Host-selected category for choosing the next word.
            "selectedCategory": PRESET_CATEGORIES[0] if PRESET_CATEGORIES else None,
            # During reveal, players request to go back to the lobby.
            "returnRequests": [],
            "votes": [],
            "lockedPlayers": [],
            "tieUnlock": False,
            "word": None,
            "imposterId": None,
            "roundWinner": None,
        }

        # Seed preset categories with starter words so the host can pick immediately.
        # Presets are not editable by players; only host-created categories are writable.
        categories = self._games[code]["categories"]
        for preset in PRESET_CATEGORIES:
            categories[preset] = {
                "words": [],
                "createdBy": None,
                "canEveryoneAdd": False,
            }

        pool = list(self._words or [])
        if pool:
            # Distribute pool words round-robin across preset categories.
            for idx, w in enumerate(pool):
                preset = PRESET_CATEGORIES[idx % len(PRESET_CATEGORIES)]
                categories[preset]["words"].append(w)

        # Default theme to the first preset if we seeded any words.
        selected = None
        for preset in PRESET_CATEGORIES:
            if categories[preset]["words"]:
                selected = preset
                break
        if selected:
            self._games[code]["selectedCategory"] = selected

        return code, player_id, token

    def join_game(self, code: str, player_name: str) -> Optional[tuple[str, str]]:
        """Join an existing game. Returns (player_id, token) or None if full/invalid."""
        code = code.upper().strip()
        if code not in self._games:
            return None

        game = self._games[code]
        if game["phase"] != "lobby":
            return None
        if len(game["players"]) >= MAX_PLAYERS:
            return None

        player_id = f"p_{random.randint(10000, 99999)}"
        token = f"t_{random.randint(100000, 999999)}"
        self._player_tokens[player_id] = token

        game["players"].append(
            {"id": player_id, "name": player_name, "isHost": False, "disconnected": False}
        )
        return player_id, token

    def verify_token(self, player_id: str, token: str) -> bool:
        """Verify player token."""
        return self._player_tokens.get(player_id) == token

    def get_game(self, code: str) -> Optional[dict]:
        """Get game state."""
        return self._games.get(code.upper())

    def get_game_for_player(self, code: str, player_id: str) -> Optional[dict]:
        """Get game state with player-specific word (imposter sees ???)."""
        game = self._games.get(code.upper())
        if not game:
            return None

        state = dict(game)
        if state["phase"] == "playing" and state.get("word"):
            if state.get("imposterId") == player_id:
                state["word"] = "???"
        return state

    def start_game(self, code: str, player_id: str) -> bool:
        """Start the game (host only). Returns True if started."""
        game = self._games.get(code.upper())
        if not game or game["phase"] != "lobby":
            return False
        if game["hostId"] != player_id:
            return False
        if len(game["players"]) < MIN_PLAYERS:
            return False

        selected = game.get("selectedCategory") or (PRESET_CATEGORIES[0] if PRESET_CATEGORIES else None)
        categories = game.get("categories") or {}
        category = categories.get(selected)
        if not category:
            return False
        words = category.get("words") or []
        if not words:
            return False

        word = random.choice(words)
        imposter = random.choice(game["players"])
        game["word"] = word
        game["imposterId"] = imposter["id"]
        game["phase"] = "playing"
        game["votes"] = []
        game["lockedPlayers"] = []
        game["tieUnlock"] = False
        game["roundWinner"] = None

        for p in game["players"]:
            p["isImposter"] = p["id"] == imposter["id"]

        return True

    def submit_vote(self, code: str, voter_id: str, target_id: str) -> bool:
        """Submit or update vote (allowed until locked). Returns True if accepted."""
        game = self._games.get(code.upper())
        if not game or game["phase"] != "playing":
            return False
        if voter_id in game["lockedPlayers"]:
            return False  # Can't change after lock

        player_ids = {p["id"] for p in game["players"]}
        if voter_id not in player_ids or target_id not in player_ids:
            return False

        game["votes"] = [v for v in game["votes"] if v["voterId"] != voter_id]
        game["votes"].append({"voterId": voter_id, "targetId": target_id})
        game["tieUnlock"] = False  # Clear tie message once they vote again
        return True

    def lock_vote(self, code: str, player_id: str) -> bool:
        """Lock in current vote. When all locked, resolve: reveal or unlock on tie."""
        game = self._games.get(code.upper())
        if not game or game["phase"] != "playing":
            return False

        player_ids = {p["id"] for p in game["players"] if not p.get("disconnected")}
        if player_id not in player_ids:
            return False
        if player_id in game["lockedPlayers"]:
            return True  # Already locked, idempotent

        # Must have a vote to lock
        has_vote = any(v["voterId"] == player_id for v in game["votes"])
        if not has_vote:
            return False

        game["lockedPlayers"].append(player_id)

        if len(game["lockedPlayers"]) < len(player_ids):
            return True  # Not everyone locked yet

        # Everyone locked: tally votes (only locked players' votes count)
        locked_set = set(game["lockedPlayers"])
        vote_counts: dict[str, int] = {}
        for v in game["votes"]:
            if v["voterId"] in locked_set:
                vote_counts[v["targetId"]] = vote_counts.get(v["targetId"], 0) + 1

        if not vote_counts:
            game["lockedPlayers"] = []
            return True

        max_count = max(vote_counts.values())
        winners = [tid for tid, c in vote_counts.items() if c == max_count]

        if len(winners) > 1:
            # Tie: unlock everyone to vote again
            game["lockedPlayers"] = []
            game["tieUnlock"] = True
            return True

        # Definitive: one player has most votes
        most_voted = winners[0]
        game["phase"] = "reveal"
        game["roundWinner"] = (
            "players" if most_voted == game["imposterId"] else "imposter"
        )
        return True

    def set_player_disconnected(self, code: str, player_id: str, disconnected: bool):
        """Mark player as disconnected."""
        game = self._games.get(code.upper())
        if not game:
            return
        for p in game["players"]:
            if p["id"] == player_id:
                p["disconnected"] = disconnected
                break

        # Host transfer: if the host disconnects, promote another connected player.
        if disconnected and player_id == game.get("hostId"):
            active_players = [
                p
                for p in game.get("players") or []
                if p.get("id") != player_id and not p.get("disconnected")
            ]
            if active_players:
                new_host = random.choice(active_players)
                game["hostId"] = new_host["id"]
                for p in game.get("players") or []:
                    p["isHost"] = p.get("id") == game["hostId"]

    def create_category(self, code: str, player_id: str, category_name: str) -> bool:
        """Create a new custom category (host-only, lobby phase)."""
        game = self._games.get(code.upper())
        if not game or game["phase"] != "lobby":
            return False
        if game.get("hostId") != player_id:
            return False

        name = (category_name or "").strip()
        if not name or len(name) > 24:
            return False

        categories = game.setdefault("categories", {})
        if name in categories:
            return False

        categories[name] = {
            "words": [],
            "createdBy": player_id,
            "canEveryoneAdd": True,
        }
        return True

    def set_selected_category(
        self, code: str, player_id: str, category_name: str
    ) -> bool:
        """Host selects the category/theme used for the next round word."""
        game = self._games.get(code.upper())
        if not game or game["phase"] != "lobby":
            return False
        if game.get("hostId") != player_id:
            return False

        name = (category_name or "").strip()
        if not name:
            return False

        categories = game.get("categories") or {}
        if name not in categories:
            return False

        game["selectedCategory"] = name
        return True

    def add_word(
        self,
        code: str,
        player_id: str,
        category_name: str,
        word: str,
    ) -> bool:
        """Add a word into a lobby category (connected players only)."""
        game = self._games.get(code.upper())
        if not game or game["phase"] != "lobby":
            return False

        # Only allow connected (non-disconnected) players to add.
        if not any(
            p["id"] == player_id and not p.get("disconnected")
            for p in game.get("players") or []
        ):
            return False

        cat_name = (category_name or "").strip()
        w = " ".join(((word or "").strip()).split())
        if not cat_name or not w:
            return False
        if len(w) > 32:
            return False

        categories = game.get("categories") or {}
        category = categories.get(cat_name)
        if not category:
            return False
        if not category.get("canEveryoneAdd", False):
            return False

        # Deduplicate case-insensitively.
        existing_norm = {x.lower(): x for x in category.get("words") or []}
        norm = w.lower()
        if norm in existing_norm:
            return True

        category.setdefault("words", []).append(w)
        return True

    def request_return_to_lobby(self, code: str, player_id: str) -> bool:
        """During reveal, record a player's request to return to lobby.

        When all currently-connected players have requested, the game resets to lobby.
        """
        game = self._games.get(code.upper())
        if not game or game["phase"] != "reveal":
            return False

        # Only connected players can request.
        if not any(
            p["id"] == player_id and not p.get("disconnected")
            for p in game.get("players") or []
        ):
            return False

        requests = game.setdefault("returnRequests", [])
        if player_id not in requests:
            requests.append(player_id)

        active_ids = [p["id"] for p in game.get("players") or [] if not p.get("disconnected")]
        requested_ids = set(requests)
        if active_ids and all(pid in requested_ids for pid in active_ids):
            # Reset round state back to lobby (keep categories/selectedCategory).
            game["phase"] = "lobby"
            game["votes"] = []
            game["lockedPlayers"] = []
            game["tieUnlock"] = False
            game["word"] = None
            game["imposterId"] = None
            game["roundWinner"] = None
            game["returnRequests"] = []
            return True

        return True
