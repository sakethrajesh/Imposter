"use client";

import { ReactNode, ButtonHTMLAttributes } from "react";

interface NeonButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "cyan" | "magenta" | "outline";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function NeonButton({
  children,
  variant = "cyan",
  size = "md",
  className = "",
  ...props
}: NeonButtonProps) {
  const base =
    "font-bold uppercase tracking-wide border-4 border-foreground transition-all duration-150 min-h-[44px] touch-manipulation active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50 disabled:active:translate-0";

  const variants = {
    cyan:
      "bg-accent text-foreground shadow-brutal hover:bg-accent/90",
    magenta:
      "bg-accent-red text-white border-foreground shadow-brutal hover:bg-accent-red/90",
    outline:
      "bg-transparent text-foreground shadow-brutal hover:bg-foreground hover:text-background",
  };

  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg",
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
