"use client";

import { useEffect, useSyncExternalStore } from "react";

function readDarkMode() {
  const stored = window.localStorage.getItem("theme");
  if (stored === "light" || stored === "dark") return stored === "dark";
  return !window.matchMedia("(prefers-color-scheme: light)").matches;
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("theme-change", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("theme-change", onChange);
  };
}

/** Small theme toggle (dark/light) persisted in localStorage. */
export function ThemeToggle() {
  const isDark = useSyncExternalStore(subscribe, readDarkMode, () => true);

  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
  }, [isDark]);

  function toggleTheme() {
    window.localStorage.setItem("theme", isDark ? "light" : "dark");
    window.dispatchEvent(new Event("theme-change"));
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="focusable border border-line-strong bg-ink-sunken px-2 py-1 text-2xs text-ash-dim transition-colors hover:bg-ink-hover hover:text-ash"
      title={isDark ? "Light mode" : "Dark mode"}
    >
      {!isDark ? "dark" : "light"}
    </button>
  );
}

