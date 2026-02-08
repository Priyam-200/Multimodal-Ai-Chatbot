"use client";

import { ImagePlus, MessageSquare, Sparkles, Zap } from "lucide-react";

/**
 * Props for the ChatEmptyState component.
 */
interface ChatEmptyStateProps {
  /** Callback to pre-fill the input with a suggested prompt. */
  onSuggestionClick: (suggestion: string) => void;
}

/**
 * Suggested prompts displayed when the chat is empty.
 */
const SUGGESTIONS = [
  {
    icon: MessageSquare,
    label: "Explain a concept",
    prompt: "Explain how neural networks learn through backpropagation",
  },
  {
    icon: Sparkles,
    label: "Write some code",
    prompt: "Write a TypeScript function that debounces API calls",
  },
  {
    icon: ImagePlus,
    label: "Analyze an image",
    prompt: "What can you tell me about this image?",
  },
  {
    icon: Zap,
    label: "Quick question",
    prompt: "What are the key differences between REST and GraphQL?",
  },
];

/**
 * Displays a welcome screen with suggested prompts when the chat has no messages.
 * @param props - The component props.
 * @returns A React element for the empty chat state.
 */
export function ChatEmptyState({ onSuggestionClick }: ChatEmptyStateProps) {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="max-w-lg w-full text-center">
        <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
          <Sparkles className="h-8 w-8 text-primary" />
        </div>

        <h2 className="text-2xl font-semibold text-foreground mb-2 text-balance">
          How can I help you today?
        </h2>
        <p className="text-sm text-muted-foreground mb-8 text-pretty">
          Send a message or attach an image to get started. Toggle between Gemini and Groq models above.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion.label}
              type="button"
              onClick={() => onSuggestionClick(suggestion.prompt)}
              className="flex items-start gap-3 p-4 rounded-xl border border-border bg-card hover:bg-secondary/50 hover:border-primary/30 transition-all text-left group"
            >
              <suggestion.icon className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors mt-0.5 flex-shrink-0" />
              <div>
                <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                  {suggestion.label}
                </span>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {suggestion.prompt}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
