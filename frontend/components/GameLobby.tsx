"use client";

import { useEffect, useMemo, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { NeonButton } from "@/components/ui/NeonButton";
import type { Category } from "@/lib/game-types";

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

  selectedCategory: string;
  categories: Record<string, Category>;
  onCreateCategory: (categoryName: string) => void;
  onSelectTheme: (categoryName: string) => void;
  onAddWord: (categoryName: string, word: string) => void;
}

export function GameLobby({
  code,
  players,
  isHost,
  onStart,
  selectedCategory,
  categories,
  onCreateCategory,
  onSelectTheme,
  onAddWord,
}: GameLobbyProps) {
  const [newCategoryName, setNewCategoryName] = useState("");
  const [addToCategory, setAddToCategory] = useState("");
  const [word, setWord] = useState("");

  const categoryNames = useMemo(() => {
    return Object.keys(categories).sort((a, b) => a.localeCompare(b));
  }, [categories]);

  const addableCategoryNames = useMemo(() => {
    return categoryNames.filter((name) => categories[name]?.canEveryoneAdd);
  }, [categoryNames, categories]);

  useEffect(() => {
    if (!addableCategoryNames.length) {
      setAddToCategory("");
      return;
    }
    if (!addableCategoryNames.includes(addToCategory)) {
      setAddToCategory(addableCategoryNames[0]);
    }
  }, [addableCategoryNames, addToCategory]);

  const themeWordCount = categories[selectedCategory]?.words?.length ?? 0;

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

  const handleCreateCategory = () => {
    const name = newCategoryName.trim();
    if (!name) return;
    onCreateCategory(name);
    setNewCategoryName("");
  };

  const handleAddWord = () => {
    const w = word.trim();
    if (!w) return;
    onAddWord(addToCategory, w);
    setWord("");
    if (navigator.vibrate) navigator.vibrate(20);
  };

  return (
    <div className="flex flex-col h-full">
      <GlassCard className="p-6 mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-foreground/70 mb-2">
          Game Code
        </p>
        <p className="text-3xl font-mono font-bold text-foreground tracking-[0.3em]">
          {code}
        </p>
      </GlassCard>

      <GlassCard className="p-6 mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-foreground/70 mb-4">
          Players ({players.length}/8)
        </p>
        <div className="space-y-3 max-h-40 overflow-y-auto">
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

      <GlassCard className="p-6 mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-foreground/70 mb-4">
          Theme (host picks)
        </p>
        <div className="space-y-2">
          {categoryNames.map((name) => {
            const count = categories[name]?.words?.length ?? 0;
            const selected = name === selectedCategory;
            return (
              <button
                key={name}
                type="button"
                onClick={() => isHost && onSelectTheme(name)}
                disabled={!isHost}
                className={`w-full text-left px-4 py-3 border-3 border-foreground shadow-brutal-sm transition-all ${
                  selected ? "bg-accent" : "bg-white/40 hover:bg-accent/30"
                } ${!isHost ? "opacity-60 cursor-not-allowed" : ""}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono font-bold">{name}</span>
                  <span className="text-sm font-mono font-bold">
                    {count} words
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </GlassCard>

      {isHost && (
        <GlassCard className="p-6 mb-6">
          <p className="text-xs font-bold uppercase tracking-wider text-foreground/70 mb-4">
            Create Custom Category
          </p>
          <div className="flex flex-col gap-3">
            <input
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="e.g. Sports, History, Pop Culture"
              maxLength={24}
              className="w-full border-4 border-foreground bg-white px-4 py-3 text-foreground placeholder:text-gray-500 focus:outline-none font-mono shadow-brutal-sm"
            />
            <NeonButton
              variant="cyan"
              className="w-full"
              onClick={handleCreateCategory}
              disabled={!newCategoryName.trim()}
            >
              Create
            </NeonButton>
          </div>
        </GlassCard>
      )}

      <GlassCard className="p-6 mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-foreground/70 mb-4">
          Add Words (to host-created writable categories)
        </p>
        <div className="flex flex-col gap-3">
          <select
            value={addToCategory}
            onChange={(e) => setAddToCategory(e.target.value)}
            className="w-full border-4 border-foreground bg-white px-4 py-3 text-foreground font-mono shadow-brutal-sm"
          >
            {addableCategoryNames.length === 0 ? (
              <option value="" disabled>
                Create a writable category first
              </option>
            ) : (
              addableCategoryNames.map((name) => (
                <option key={name} value={name}>
                  {name} ({categories[name]?.words?.length ?? 0})
                </option>
              ))
            )}
          </select>
          <input
            value={word}
            onChange={(e) => setWord(e.target.value)}
            placeholder="Type a word/phrase"
            maxLength={32}
            className="w-full border-4 border-foreground bg-white px-4 py-3 text-foreground placeholder:text-gray-500 focus:outline-none font-mono shadow-brutal-sm"
          />
          <NeonButton
            variant="cyan"
            className="w-full"
            onClick={handleAddWord}
            disabled={!word.trim() || !addToCategory}
          >
            Add Word
          </NeonButton>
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
            disabled={players.length < 3 || themeWordCount < 1}
          >
            Start Game{" "}
            {players.length < 3
              ? `(need ${3 - players.length} more)`
              : themeWordCount < 1
                ? `(add words to ${selectedCategory})`
                : ""}
          </NeonButton>
        )}
      </div>
    </div>
  );
}
