"use client";

import { Moon, Sun } from "lucide-react";

/**
 * Props for the ThemeToggle component.
 */
interface ThemeToggleProps {
  /** The current active theme. */
  theme: "light" | "dark";
  /** Callback to toggle between light and dark themes. */
  onToggle: () => void;
}

/**
 * A button that toggles between light and dark mode.
 * Displays a sun icon in dark mode and a moon icon in light mode.
 * @param props - The component props.
 * @returns A React element for the theme toggle button.
 */
export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
    >
      {theme === "dark" ? (
        <Sun className="h-4 w-4" />
      ) : (
        <Moon className="h-4 w-4" />
      )}
    </button>
  );
}
