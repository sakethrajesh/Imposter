"use client";

import { useState, useEffect, useCallback } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { NeonButton } from "@/components/ui/NeonButton";

interface Player {
  id: string;
  name: string;
  disconnected?: boolean;
}

interface PlayingViewProps {
  code: string;
  word: string;
  players: Player[];
  votes: { voterId: string; targetId: string }[];
  lockedPlayers: string[];
  tieUnlock?: boolean;
  currentPlayerId: string;
  onVote: (targetId: string) => void;
  onLock: () => void;
}

const NOTES_KEY = (code: string, playerId: string) =>
  `imposter_notes_${code}_${playerId}`;

export function PlayingView({
  code,
  word,
  players,
  votes,
  lockedPlayers,
  tieUnlock = false,
  currentPlayerId,
  onVote,
  onLock,
}: PlayingViewProps) {
  const [notes, setNotes] = useState("");
  const isLocked = lockedPlayers.includes(currentPlayerId);
  const myVote = votes.find((v) => v.voterId === currentPlayerId);
  const activePlayers = players.filter((p) => !p.disconnected);
  const allLocked = activePlayers.length > 0 && activePlayers.every((p) => lockedPlayers.includes(p.id));

  // Load notes from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(NOTES_KEY(code, currentPlayerId));
      if (saved != null) setNotes(saved);
    } catch {
      // ignore
    }
  }, [code, currentPlayerId]);

  const saveNotes = useCallback(
    (value: string) => {
      setNotes(value);
      try {
        localStorage.setItem(NOTES_KEY(code, currentPlayerId), value);
      } catch {
        // ignore
      }
    },
    [code, currentPlayerId]
  );

  const handleLock = () => {
    if (!myVote || isLocked) return;
    onLock();
    if (navigator.vibrate) navigator.vibrate(50);
  };

  return (
    <div className="flex flex-col h-full">
      <GlassCard className="p-6 mb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-foreground/70 mb-2">Your word</p>
        <p className="text-2xl font-mono font-bold text-foreground">{word}</p>
      </GlassCard>

      <GlassCard className="flex-1 min-h-[100px] p-4 mb-4 flex flex-col">
        <p className="text-xs font-bold uppercase tracking-wider text-foreground/70 mb-2">My notes</p>
        <textarea
          value={notes}
          onChange={(e) => saveNotes(e.target.value)}
          onBlur={(e) => saveNotes(e.target.value)}
          placeholder="Private notes (only you see these)..."
          className="flex-1 w-full min-h-[80px] border-4 border-foreground bg-white p-3 text-foreground placeholder:text-gray-500 focus:outline-none font-mono text-sm resize-none"
          disabled={isLocked}
        />
      </GlassCard>

      <GlassCard className="p-6 mb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-foreground/70 mb-4">
          Who is the imposter?
        </p>
        <div className="grid grid-cols-2 gap-3">
          {activePlayers
            .filter((p) => p.id !== currentPlayerId)
            .map((p) => (
              <button
                key={p.id}
                onClick={() => !isLocked && onVote(p.id)}
                className={`py-4 px-4 border-4 border-foreground transition-all min-h-[44px] touch-manipulation font-bold ${
                  myVote?.targetId === p.id
                    ? "bg-accent shadow-brutal"
                    : "bg-white shadow-brutal-sm hover:bg-accent/30"
                } ${isLocked ? "opacity-80 cursor-default" : ""}`}
                disabled={isLocked}
              >
                <div className="w-12 h-12 border-3 border-foreground bg-white flex items-center justify-center font-mono text-lg mx-auto mb-2 shadow-brutal-sm">
                  {p.name.charAt(0).toUpperCase()}
                </div>
                <span className="font-mono text-sm">{p.name}</span>
              </button>
            ))}
        </div>
      </GlassCard>

      <div className="safe-bottom space-y-2">
        {tieUnlock && (
          <p className="text-center text-sm font-bold text-accent-red py-2">
            Tie! Vote again.
          </p>
        )}
        {allLocked && !tieUnlock && (
          <p className="text-center text-sm font-bold text-foreground/70">
            Counting votes...
          </p>
        )}
        {isLocked ? (
          <div className="py-3 px-4 border-4 border-foreground bg-accent/50 text-center">
            <p className="font-bold text-foreground">Locked in</p>
          </div>
        ) : (
          <NeonButton
            variant="cyan"
            className="w-full"
            onClick={handleLock}
            disabled={!myVote}
          >
            Lock it in
          </NeonButton>
        )}
      </div>
    </div>
  );
}
