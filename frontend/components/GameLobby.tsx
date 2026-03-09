"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { NeonButton } from "@/components/ui/NeonButton";

interface Player {
  id: string;
  name: string;
  isHost: boolean;
}

interface GameLobbyProps {
  code: string;
  players: Player[];
  isHost: boolean;
  onStart: () => void;
}

export function GameLobby({ code, players, isHost, onStart }: GameLobbyProps) {
  const handleShare = async () => {
    const url = `${typeof window !== "undefined" ? window.location.origin : ""}/game/${code}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Imposter",
          text: `Join my Imposter game! Code: ${code}`,
          url,
        });
        if (navigator.vibrate) navigator.vibrate(50);
      } catch {
        await navigator.clipboard.writeText(url);
        if (navigator.vibrate) navigator.vibrate(50);
      }
    } else {
      await navigator.clipboard.writeText(url);
      if (navigator.vibrate) navigator.vibrate(50);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <GlassCard className="p-6 mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-foreground/70 mb-2">Game Code</p>
        <p className="text-3xl font-mono font-bold text-foreground tracking-[0.3em]">{code}</p>
      </GlassCard>

      <GlassCard className="flex-1 p-6 mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-foreground/70 mb-4">
          Players ({players.length}/8)
        </p>
        <div className="space-y-3 max-h-48 overflow-y-auto">
          {players.map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-3 py-2 px-3 border-3 border-foreground bg-accent/30 shadow-brutal-sm"
            >
              <div className="w-10 h-10 border-3 border-foreground bg-white flex items-center justify-center font-mono text-sm font-bold shadow-brutal-sm">
                {p.name.charAt(0).toUpperCase()}
              </div>
              <span className="font-mono font-bold flex-1">{p.name}</span>
              {p.isHost && (
                <span className="text-xs font-bold px-2 py-0.5 border-2 border-foreground bg-foreground text-background">
                  HOST
                </span>
              )}
            </div>
          ))}
        </div>
      </GlassCard>

      <div className="flex flex-col gap-3 safe-bottom">
        <NeonButton variant="outline" className="w-full" onClick={handleShare}>
          Share Link
        </NeonButton>
        {isHost && (
          <NeonButton
            variant="cyan"
            className="w-full"
            onClick={onStart}
            disabled={players.length < 3}
          >
            Start Game {players.length < 3 && `(need ${3 - players.length} more)`}
          </NeonButton>
        )}
      </div>
    </div>
  );
}
