"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GlassCard } from "@/components/ui/GlassCard";
import { NeonButton } from "@/components/ui/NeonButton";
import { GlowInput } from "@/components/ui/GlowInput";
import { createGame, joinGame } from "@/lib/api";

export default function Home() {
  const router = useRouter();
  const [mode, setMode] = useState<"create" | "join" | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreate = async () => {
    if (!name.trim()) return;
    setLoading(true);
    setError("");
    try {
      const { code: gameCode, playerId, token } = await createGame(name.trim());
      localStorage.setItem("imposter_player", JSON.stringify({ playerId, token, name: name.trim() }));
      router.push(`/game/${gameCode}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create game");
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!name.trim() || !code.trim()) return;
    setLoading(true);
    setError("");
    try {
      const { playerId, token } = await joinGame(code.trim(), name.trim());
      localStorage.setItem("imposter_player", JSON.stringify({ playerId, token, name: name.trim() }));
      router.push(`/game/${code.trim().toUpperCase()}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to join game");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[100dvh] flex flex-col bg-background">
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 safe-top safe-bottom">
        <h1 className="text-4xl sm:text-5xl font-black uppercase tracking-tight text-foreground mb-2">
          Imposter
        </h1>
        <p className="text-foreground/70 text-sm font-bold uppercase tracking-widest mb-12">
          Find the one who doesn&apos;t know
        </p>

        {!mode ? (
          <div className="w-full max-w-sm flex flex-col gap-4">
            <NeonButton
              variant="cyan"
              size="lg"
              className="w-full"
              onClick={() => setMode("create")}
            >
              Create Game
            </NeonButton>
            <NeonButton
              variant="outline"
              size="lg"
              className="w-full"
              onClick={() => setMode("join")}
            >
              Join Game
            </NeonButton>
          </div>
        ) : mode === "create" ? (
          <GlassCard className="w-full max-w-sm p-6">
            <GlowInput
              label="Your name"
              placeholder="Enter nickname"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={20}
              className="mb-4"
            />
            {error && <p className="text-accent-red text-sm font-bold mb-4">{error}</p>}
            <div className="flex gap-3">
              <NeonButton variant="outline" className="flex-1" onClick={() => setMode(null)} disabled={loading}>
                Back
              </NeonButton>
              <NeonButton variant="cyan" className="flex-1" onClick={handleCreate} disabled={loading || !name.trim()}>
                {loading ? "..." : "Create"}
              </NeonButton>
            </div>
          </GlassCard>
        ) : (
          <GlassCard className="w-full max-w-sm p-6">
            <GlowInput
              label="Your name"
              placeholder="Enter nickname"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={20}
              className="mb-4"
            />
            <GlowInput
              label="Game code"
              placeholder="Enter 6-digit code"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              maxLength={6}
              className="mb-4"
            />
            {error && <p className="text-accent-red text-sm font-bold mb-4">{error}</p>}
            <div className="flex gap-3">
              <NeonButton variant="outline" className="flex-1" onClick={() => setMode(null)} disabled={loading}>
                Back
              </NeonButton>
              <NeonButton variant="cyan" className="flex-1" onClick={handleJoin} disabled={loading || !name.trim() || !code.trim()}>
                {loading ? "..." : "Join"}
              </NeonButton>
            </div>
          </GlassCard>
        )}
      </div>
    </div>
  );
}
