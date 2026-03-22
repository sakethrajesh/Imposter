"""FastAPI backend for Imposter game."""

import json
from contextlib import asynccontextmanager

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from game_manager import GameManager
from websocket_handler import ConnectionManager

game_manager = GameManager()
ws_manager = ConnectionManager(game_manager)


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield


app = FastAPI(lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"ok": True}


@app.post("/api/games")
def create_game(data: dict):
    try:
        name = (data.get("name") or "Player").strip()[:20] or "Player"
        code, player_id, token = game_manager.create_game(name)
        return {"code": code, "playerId": player_id, "token": token}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/games/{code}/join")
def join_game(code: str, data: dict):
    name = (data.get("name") or "Player").strip()[:20] or "Player"
    result = game_manager.join_game(code, name)
    if not result:
        raise HTTPException(status_code=400, detail="Cannot join game")
    player_id, token = result
    return {"playerId": player_id, "token": token}


@app.websocket("/ws/game/{code}")
async def websocket_endpoint(websocket: WebSocket, code: str):
    qs = (websocket.scope.get("query_string") or b"").decode()
    params = {}
    for part in qs.split("&"):
        if "=" in part:
            k, v = part.split("=", 1)
            params[k] = v

    player_id = params.get("playerId")
    token = params.get("token")
    if not player_id or not token:
        await websocket.close(code=4000)
        return

    if not await ws_manager.connect(websocket, code, player_id, token):
        await websocket.close(code=4001)
        return

    try:
        await ws_manager.broadcast_state(code)
        while True:
            data = await websocket.receive_text()
            msg = json.loads(data)
            action = msg.get("action")

            if action == "start":
                if game_manager.start_game(code, player_id):
                    await ws_manager.broadcast_state(code)
            elif action == "vote":
                target = msg.get("targetPlayerId")
                if target and game_manager.submit_vote(code, player_id, target):
                    await ws_manager.broadcast_state(code)
            elif action == "lock":
                if game_manager.lock_vote(code, player_id):
                    await ws_manager.broadcast_state(code)
            elif action == "create_category":
                name = msg.get("categoryName")
                if isinstance(name, str) and game_manager.create_category(
                    code, player_id, name
                ):
                    await ws_manager.broadcast_state(code)
            elif action == "set_theme":
                # Host selects which category/theme is used for the next round word.
                name = msg.get("categoryName")
                if isinstance(name, str) and game_manager.set_selected_category(
                    code, player_id, name
                ):
                    await ws_manager.broadcast_state(code)
            elif action == "add_word":
                name = msg.get("categoryName")
                word = msg.get("word")
                if (
                    isinstance(name, str)
                    and isinstance(word, str)
                    and game_manager.add_word(code, player_id, name, word)
                ):
                    await ws_manager.broadcast_state(code)
            elif action == "request_return_to_lobby":
                if game_manager.request_return_to_lobby(code, player_id):
                    await ws_manager.broadcast_state(code)
    except WebSocketDisconnect:
        pass
    finally:
        ws_manager.disconnect(player_id)
        await ws_manager.broadcast_state(code)
