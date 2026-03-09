"use client";

import { InputHTMLAttributes, forwardRef } from "react";

interface GlowInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const GlowInput = forwardRef<HTMLInputElement, GlowInputProps>(
  ({ label, className = "", ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-xs font-bold uppercase tracking-wider text-foreground mb-2">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`w-full border-4 border-foreground bg-white px-4 py-3 text-foreground placeholder:text-gray-500 focus:outline-none focus:ring-0 focus:shadow-brutal-sm font-mono shadow-brutal-sm ${className}`}
          {...props}
        />
      </div>
    );
  }
);

GlowInput.displayName = "GlowInput";
