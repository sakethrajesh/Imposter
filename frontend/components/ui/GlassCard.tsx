"use client";

import { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  glow?: "cyan" | "magenta" | "none";
}

export function GlassCard({
  children,
  className = "",
  glow = "cyan",
}: GlassCardProps) {
  const borderClass =
    glow === "magenta"
      ? "border-4 border-foreground bg-accent-red/10"
      : "border-4 border-foreground bg-white";

  return (
    <div
      className={`${borderClass} shadow-brutal ${className}`}
    >
      {children}
    </div>
  );
}
