"use client";

import { useEffect } from "react";
import { MessageSquare, Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/use-theme";
import type { ReactNode } from "react";

interface AuthLayoutProps {
  /** The form card to render in the center of the page. */
  children: ReactNode;
}

/**
 * Shared layout wrapper for login and signup pages.
 * Provides a centered card layout with branding and theme toggle.
 */
export function AuthLayout({ children }: AuthLayoutProps) {
  const { theme, toggleTheme } = useTheme();

  // Prevent scroll on auth pages
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Top bar with theme toggle */}
      <header className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <MessageSquare className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-lg font-semibold text-foreground">
            Priyam Chatbot
          </span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          className="text-muted-foreground hover:text-foreground"
        >
          {theme === "dark" ? (
            <Sun className="h-5 w-5" />
          ) : (
            <Moon className="h-5 w-5" />
          )}
        </Button>
      </header>

      {/* Centered content area */}
      <main className="flex flex-1 items-center justify-center px-4 pb-16">
        <div className="w-full max-w-sm">{children}</div>
      </main>

      {/* Subtle footer */}
      <footer className="py-4 text-center text-xs text-muted-foreground">
        <p>Frontend-only demo. No data is stored on any server.</p>
      </footer>
    </div>
  );
}
