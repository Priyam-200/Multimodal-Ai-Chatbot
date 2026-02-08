"use client";

import { ChevronDown, Sparkles, Zap } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import type { ModelProvider } from "@/lib/types";
import { MODEL_OPTIONS } from "@/lib/models";

/**
 * Props for the ModelSelector component.
 */
interface ModelSelectorProps {
  /** The currently selected model provider. */
  selectedModel: ModelProvider;
  /** Callback fired when the user selects a different model. */
  onModelChange: (model: ModelProvider) => void;
  /** Whether selection should be disabled (e.g., during generation). */
  isDisabled: boolean;
}

/**
 * Dropdown selector for choosing the AI model provider.
 * Displays model name, description, and an icon for each option.
 * @param props - The component props.
 * @returns A React element for model selection.
 */
export function ModelSelector({
  selectedModel,
  onModelChange,
  isDisabled,
}: ModelSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentModel = MODEL_OPTIONS.find(
    (model) => model.provider === selectedModel
  );

  /**
   * Closes the dropdown when clicking outside.
   */
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /**
   * Handles selecting a model option from the dropdown.
   * @param provider - The selected model provider.
   */
  function handleSelectModel(provider: ModelProvider) {
    onModelChange(provider);
    setIsOpen(false);
  }

  /**
   * Returns the appropriate icon for each provider.
   * @param provider - The model provider.
   * @returns A Lucide icon component.
   */
  function getProviderIcon(provider: ModelProvider) {
    if (provider === "gemini") {
      return <Sparkles className="h-4 w-4" />;
    }
    return <Zap className="h-4 w-4" />;
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => !isDisabled && setIsOpen(!isOpen)}
        disabled={isDisabled}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
        aria-label="Select AI model"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        {currentModel && getProviderIcon(currentModel.provider)}
        <span>{currentModel?.displayName ?? "Select Model"}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <div
          className="absolute top-full left-0 mt-2 w-72 rounded-lg border border-border bg-card shadow-lg z-50"
          role="listbox"
          aria-label="AI model options"
        >
          {MODEL_OPTIONS.map((model) => (
            <button
              key={model.provider}
              type="button"
              onClick={() => handleSelectModel(model.provider)}
              className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-colors first:rounded-t-lg last:rounded-b-lg ${
                model.provider === selectedModel
                  ? "bg-primary/10 text-foreground"
                  : "text-foreground hover:bg-secondary"
              }`}
              role="option"
              aria-selected={model.provider === selectedModel}
            >
              <div className="mt-0.5">
                {getProviderIcon(model.provider)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">
                    {model.displayName}
                  </span>
                  {model.hasVision && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/20 text-primary font-medium">
                      Vision
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {model.description}
                </p>
              </div>
              {model.provider === selectedModel && (
                <div className="h-2 w-2 rounded-full bg-primary mt-2" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
