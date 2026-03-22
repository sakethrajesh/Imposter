export type GamePhase = "lobby" | "playing" | "reveal";

export interface Player {
  id: string;
  name: string;
  isHost: boolean;
  isImposter?: boolean;
  disconnected?: boolean;
}

export interface Category {
  words: string[];
  createdBy?: string | null;
  canEveryoneAdd: boolean;
}

export interface Vote {
  voterId: string;
  targetId: string;
}

export interface GameState {
  code: string;
  phase: GamePhase;
  players: Player[];
  hostId: string;

  // Category/theme management for the next word.
  categories: Record<string, Category>;
  selectedCategory: string;
  returnRequests: string[];

  votes: Vote[];
  lockedPlayers: string[];
  tieUnlock?: boolean;
  word?: string;
  imposterId?: string;
  roundWinner?: "imposter" | "players";
}

export interface WSMessage {
  type: "state" | "error" | "player_joined" | "player_left";
  payload?: GameState | string;
}
