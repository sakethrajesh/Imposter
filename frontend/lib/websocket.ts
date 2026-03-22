import type { GameState } from "./game-types";
import { getWsBase } from "./host";

export type GameStateHandler = (state: GameState) => void;
export type ErrorHandler = (error: string) => void;

export class GameWebSocket {
  private ws: WebSocket | null = null;
  private code: string;
  private playerId: string;
  private token: string;
  private onState: GameStateHandler;
  private onError?: ErrorHandler;
  private reconnectAttempts = 0;
  private maxReconnect = 5;
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;

  constructor(
    code: string,
    playerId: string,
    token: string,
    onState: GameStateHandler,
    onError?: ErrorHandler
  ) {
    this.code = code.toUpperCase();
    this.playerId = playerId;
    this.token = token;
    this.onState = onState;
    this.onError = onError;
  }

  connect() {
    const url = `${getWsBase()}/ws/game/${this.code}?playerId=${encodeURIComponent(this.playerId)}&token=${encodeURIComponent(this.token)}`;
    this.ws = new WebSocket(url);

    this.ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data);
        if (msg.type === "state" && msg.payload) {
          this.onState(msg.payload);
        } else if (msg.type === "error" && msg.payload) {
          this.onError?.(msg.payload);
        }
      } catch {
        this.onError?.("Invalid message");
      }
    };

    this.ws.onclose = () => {
      if (this.reconnectAttempts < this.maxReconnect) {
        this.reconnectAttempts++;
        this.reconnectTimeout = setTimeout(() => {
          this.connect();
        }, 1000 * this.reconnectAttempts);
      }
    };

    this.ws.onerror = () => {
      this.onError?.("Connection error");
    };
  }

  send(action: string, data?: Record<string, unknown>) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ action, ...data }));
    }
  }

  start() {
    this.send("start");
  }

  vote(targetPlayerId: string) {
    this.send("vote", { targetPlayerId });
  }

  lock() {
    this.send("lock");
  }

  createCategory(categoryName: string) {
    this.send("create_category", { categoryName });
  }

  setTheme(categoryName: string) {
    this.send("set_theme", { categoryName });
  }

  addWord(categoryName: string, word: string) {
    this.send("add_word", { categoryName, word });
  }

  requestReturnToLobby() {
    this.send("request_return_to_lobby");
  }

  disconnect() {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    this.ws?.close();
    this.ws = null;
  }
}
