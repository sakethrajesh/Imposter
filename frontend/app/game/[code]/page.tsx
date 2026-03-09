"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { GameBoard } from "@/components/GameBoard";

export default function GamePage() {
  const params = useParams();
  const router = useRouter();
  const code = (params.code as string) || "";
  const [player, setPlayer] = useState<{ playerId: string; token: string } | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("imposter_player");
    if (!stored) {
      router.push("/");
      return;
    }
    try {
      const parsed = JSON.parse(stored);
      if (parsed.playerId && parsed.token) {
        setPlayer({ playerId: parsed.playerId, token: parsed.token });
      } else {
        router.push("/");
      }
    } catch {
      router.push("/");
    }
  }, [router]);

  if (!player || !code) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-background">
        <div className="animate-pulse text-neon-cyan/80">Loading...</div>
      </div>
    );
  }

  return <GameBoard code={code.toUpperCase()} playerId={player.playerId} token={player.token} />;
}
