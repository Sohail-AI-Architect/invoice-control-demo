"use client";

import { useEffect, useState } from "react";

/** Small theme toggle (dark/light) persisted in localStorage. */
export function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem("theme");
    const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
    const initial = stored === "light" || stored === "dark" ? stored : (prefersLight ? "light" : "dark");
    setTheme(initial);
    document.documentElement.dataset.theme = initial;
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("theme", theme);
  }, [theme, mounted]);

  const isDark = theme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="focusable border border-line-strong bg-ink-sunken px-2 py-1 text-2xs text-ash-dim transition-colors hover:bg-ink-hover hover:text-ash"
      title={isDark ? "Light mode" : "Dark mode"}
    >
      {mounted && !isDark ? "dark" : "light"}
    </button>
  );
}

