"use client";

import * as React from "react";
import { useState } from "react";
import { ArrowUp, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export type FooterThemeMode = "light" | "dark";

export interface ThemeToggleProps {
  theme?: FooterThemeMode;
  onThemeChange?: (mode: FooterThemeMode) => void;
  className?: string;
}

function handleScrollTop() {
  if (typeof window !== "undefined") {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }
}

/**
 * Compact dotted-pill control providing Light/Dark surface toggle and
 * smooth scroll-to-top navigation matching the prompt's footer control.
 */
export function ThemeToggle({
  theme,
  onThemeChange,
  className,
}: ThemeToggleProps) {
  const [internalTheme, setInternalTheme] = useState<FooterThemeMode>("light");
  const activeTheme = theme ?? internalTheme;

  const selectTheme = (next: FooterThemeMode) => {
    if (theme === undefined) {
      setInternalTheme(next);
    }
    onThemeChange?.(next);
  };

  return (
    <div className={cn("flex items-center justify-center", className)}>
      <div
        role="group"
        aria-label="Footer display and navigation controls"
        className={cn(
          "flex items-center rounded-full border border-dotted p-1 transition-colors",
          activeTheme === "dark"
            ? "border-zinc-700 bg-zinc-900"
            : "border-zinc-300 bg-white"
        )}
      >
        <button
          type="button"
          onClick={() => selectTheme("light")}
          aria-label="Switch footer to light appearance"
          aria-pressed={activeTheme === "light"}
          className={cn(
            "mr-2 rounded-full p-2 transition-colors cursor-pointer",
            activeTheme === "light"
              ? "bg-[#1e1e1e] text-white"
              : "text-zinc-400 hover:text-white"
          )}
        >
          <Sun className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleScrollTop}
          aria-label="Scroll back to top"
          className={cn(
            "px-2 py-1.5 transition-colors cursor-pointer",
            activeTheme === "dark"
              ? "text-zinc-300 hover:text-white"
              : "text-zinc-600 hover:text-[#141414]"
          )}
        >
          <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => selectTheme("dark")}
          aria-label="Switch footer to dark appearance"
          aria-pressed={activeTheme === "dark"}
          className={cn(
            "ml-2 rounded-full p-2 transition-colors cursor-pointer",
            activeTheme === "dark"
              ? "bg-white text-[#141414]"
              : "text-zinc-600 hover:text-[#141414]"
          )}
        >
          <Moon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default ThemeToggle;
