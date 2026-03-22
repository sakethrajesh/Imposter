"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { NeonButton } from "@/components/ui/NeonButton";

interface Player {
  id: string;
  name: string;
  isImposter?: boolean;
}

interface ResultsOverlayProps {
  word: string;
  imposter: Player | undefined;
  roundWinner: "imposter" | "players";
  onPlayAgain?: () => void;
  onBackToLobby?: () => void;
  backToLobbyDisabled?: boolean;
  onExit?: () => void;
}

export function ResultsOverlay({
  word,
  imposter,
  roundWinner,
  onPlayAgain,
  onBackToLobby,
  backToLobbyDisabled = false,
  onExit,
}: ResultsOverlayProps) {
  const imposterWon = roundWinner === "imposter";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-foreground/20">
      <GlassCard glow={imposterWon ? "magenta" : "cyan"} className="w-full max-w-md p-8">
        <h2 className="text-2xl font-black uppercase text-center mb-2">
          {imposterWon ? "Imposter Wins" : "Imposter Found"}
        </h2>
        <p
          className={`text-center text-sm font-bold uppercase tracking-widest mb-6 ${
            imposterWon ? "text-accent-red" : "text-foreground"
          }`}
        >
          {imposterWon ? "They fooled you!" : "Good detective work!"}
        </p>

        <div className="space-y-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase text-foreground/70 mb-1">The word was</p>
            <p className="text-xl font-mono font-bold text-foreground">{word}</p>
          </div>
          {imposter && (
            <div>
              <p className="text-xs font-bold uppercase text-foreground/70 mb-1">The imposter was</p>
              <div className="flex items-center gap-3 py-2 px-4 border-4 border-foreground bg-accent-red/20 shadow-brutal-sm">
                <div className="w-10 h-10 border-3 border-foreground bg-white flex items-center justify-center font-mono font-bold shadow-brutal-sm">
                  {imposter.name.charAt(0).toUpperCase()}
                </div>
                <span className="font-mono font-bold">{imposter.name}</span>
              </div>
            </div>
          )}
        </div>

        {(onBackToLobby || onPlayAgain || onExit) && (
          <div className="space-y-3">
            {onBackToLobby && (
              <NeonButton
                variant="cyan"
                className="w-full"
                onClick={onBackToLobby}
                disabled={backToLobbyDisabled}
              >
                Back to Lobby
              </NeonButton>
            )}

            {onExit && (
              <NeonButton variant="outline" className="w-full" onClick={onExit}>
                Exit
              </NeonButton>
            )}

            {onPlayAgain && (
              <NeonButton variant="cyan" className="w-full" onClick={onPlayAgain}>
                Play Again
              </NeonButton>
            )}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
