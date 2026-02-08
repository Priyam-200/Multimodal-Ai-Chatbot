"use client";

import { useState, useEffect, useCallback } from "react";

type Theme = "light" | "dark";

const THEME_STORAGE_KEY = "priyam-chatbot-theme";

/**
 * Retrieves the initial theme from localStorage or system preference.
 * @returns The resolved initial theme.
 */
function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "dark";

  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === "light" || stored === "dark") return stored;

  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  return prefersDark ? "dark" : "light";
}

/**
 * Custom hook that manages dark/light mode toggling.
 * Persists the preference in localStorage and applies the "dark" class to <html>.
 * @returns An object with the current theme and a toggle function.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>("dark");

  // Sync on mount
  useEffect(() => {
    const resolved = getInitialTheme();
    setTheme(resolved);
    document.documentElement.classList.toggle("dark", resolved === "dark");
  }, []);

  /**
   * Toggles between light and dark themes.
   */
  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      localStorage.setItem(THEME_STORAGE_KEY, next);
      document.documentElement.classList.toggle("dark", next === "dark");
      return next;
    });
  }, []);

  return { theme, toggleTheme } as const;
}
