"use client";

import { MessageSquare, Trash2, LogOut } from "lucide-react";
import type { ModelProvider } from "@/lib/types";
import { ModelSelector } from "./model-selector";
import { ThemeToggle } from "./theme-toggle";

/**
 * Props for the ChatHeader component.
 */
interface ChatHeaderProps {
  /** The currently selected model provider. */
  selectedModel: ModelProvider;
  /** Callback fired when the user selects a different model. */
  onModelChange: (model: ModelProvider) => void;
  /** Whether model selection should be disabled. */
  isGenerating: boolean;
  /** Callback to clear all messages. */
  onClearMessages: () => void;
  /** The total number of messages in the chat. */
  messageCount: number;
  /** The current active theme. */
  theme: "light" | "dark";
  /** Callback to toggle between light and dark themes. */
  onToggleTheme: () => void;
  /** The display name of the logged-in user, if any. */
  userName?: string;
  /** Callback to log the user out. */
  onLogout: () => void;
}

/**
 * Top header bar for the chat interface.
 * Contains the app title, model selector, and clear chat button.
 * @param props - The component props.
 * @returns A React element for the chat header.
 */
export function ChatHeader({
  selectedModel,
  onModelChange,
  isGenerating,
  onClearMessages,
  messageCount,
  theme,
  onToggleTheme,
  userName,
  onLogout,
}: ChatHeaderProps) {
  return (
    <header className="flex items-center justify-between px-4 py-3 border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
          <MessageSquare className="h-4 w-4 text-primary" />
        </div>
        <div>
          <h1 className="text-sm font-semibold text-foreground">Priyam Chatbot</h1>
          <p className="text-[11px] text-muted-foreground">
            Multimodal AI Assistant
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <ModelSelector
          selectedModel={selectedModel}
          onModelChange={onModelChange}
          isDisabled={isGenerating}
        />

        <ThemeToggle theme={theme} onToggle={onToggleTheme} />

        {messageCount > 0 && (
          <button
            type="button"
            onClick={onClearMessages}
            disabled={isGenerating}
            className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Clear all messages"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}

        {/* User section with avatar and logout */}
        <div className="flex items-center gap-2 ml-1 pl-2 border-l border-border">
          {userName && (
            <div className="h-7 w-7 rounded-full bg-primary/15 flex items-center justify-center" aria-label={`Logged in as ${userName}`}>
              <span className="text-xs font-medium text-primary">
                {userName.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={onLogout}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            aria-label="Log out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
