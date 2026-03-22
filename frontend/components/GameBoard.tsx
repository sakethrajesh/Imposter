"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { GameState } from "@/lib/game-types";
import { GameWebSocket } from "@/lib/websocket";
import { GameLobby } from "./GameLobby";
import { PlayingView } from "./PlayingView";
import { ResultsOverlay } from "./ResultsOverlay";
import { GlassCard } from "@/components/ui/GlassCard";

interface GameBoardProps {
  code: string;
  playerId: string;
  token: string;
}

export function GameBoard({ code, playerId, token }: GameBoardProps) {
  const router = useRouter();
  const [state, setState] = useState<GameState | null>(null);
  const [error, setError] = useState("");
  const wsRef = useRef<GameWebSocket | null>(null);

  const handleState = useCallback((s: GameState) => setState(s), []);

  useEffect(() => {
    const stored = typeof window !== "undefined" ? localStorage.getItem("imposter_player") : null;
    const parsed = stored ? JSON.parse(stored) : null;
    if (!parsed || parsed.playerId !== playerId || parsed.token !== token) {
      router.push("/");
      return;
    }

    const ws = new GameWebSocket(code, playerId, token, handleState, setError);
    wsRef.current = ws;
    ws.connect();

    return () => {
      ws.disconnect();
      wsRef.current = null;
    };
  }, [code, playerId, token, handleState, router]);

  const start = () => wsRef.current?.start();
  const vote = (targetId: string) => wsRef.current?.vote(targetId);
  const lock = () => wsRef.current?.lock();
  const createCategory = (categoryName: string) => wsRef.current?.createCategory(categoryName);
  const setTheme = (categoryName: string) => wsRef.current?.setTheme(categoryName);
  const addWord = (categoryName: string, word: string) =>
    wsRef.current?.addWord(categoryName, word);
  const requestReturnToLobby = () => wsRef.current?.requestReturnToLobby();

  const exitGame = () => {
    try {
      localStorage.removeItem("imposter_player");
    } catch {
      // ignore
    }
    wsRef.current?.disconnect();
    router.push("/");
  };

  if (!state) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center p-6 bg-background">
        <div className="animate-pulse">
          <div className="w-12 h-12 border-4 border-foreground border-t-transparent mb-4 mx-auto" />
          <p className="text-foreground font-bold">Connecting...</p>
        </div>
      </div>
    );
  }

  const isHost = state.hostId === playerId;
  const imposter = state.players.find((p) => p.id === state.imposterId);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <header className="safe-top px-4 py-3 flex items-center justify-between border-b-4 border-foreground bg-white">
        <button
          onClick={exitGame}
          className="text-sm font-bold uppercase tracking-wider text-foreground"
        >
          Exit
        </button>
        <span className="font-mono font-bold text-foreground">{state.code}</span>
        <span className="w-12" />
      </header>

      <main className="flex-1 overflow-y-auto p-6 pb-8">
        {state.phase === "lobby" && (
          <GameLobby
            code={state.code}
            players={state.players}
            isHost={isHost}
            onStart={start}
            selectedCategory={state.selectedCategory}
            categories={state.categories}
            onCreateCategory={createCategory}
            onSelectTheme={setTheme}
            onAddWord={addWord}
          />
        )}

        {state.phase === "playing" && state.word !== undefined && (
          <PlayingView
            code={state.code}
            word={state.word}
            players={state.players}
            votes={state.votes}
            lockedPlayers={state.lockedPlayers}
            tieUnlock={state.tieUnlock}
            currentPlayerId={playerId}
            onVote={vote}
            onLock={lock}
          />
        )}

        {state.phase === "reveal" && state.word && state.roundWinner && (
          <ResultsOverlay
            word={state.word}
            imposter={imposter}
            roundWinner={state.roundWinner}
            onBackToLobby={requestReturnToLobby}
            backToLobbyDisabled={state.returnRequests.includes(playerId)}
            onExit={exitGame}
          />
        )}
      </main>

      {error && (
        <GlassCard className="mx-4 mb-4 p-4 border-accent-red bg-accent-red/10" glow="magenta">
          <p className="text-accent-red text-sm font-bold">{error}</p>
        </GlassCard>
      )}
    </div>
  );
}
