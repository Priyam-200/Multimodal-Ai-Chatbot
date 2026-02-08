import type { ModelOption } from "./types";

/**
 * Available AI model options for the chatbot.
 * Each model has a provider, display name, description, and vision capability flag.
 */
export const MODEL_OPTIONS: ModelOption[] = [
  {
    provider: "gemini",
    displayName: "Gemini 1.5 Flash",
    description: "Google's multimodal model with vision capabilities",
    hasVision: true,
  },
  {
    provider: "groq",
    displayName: "Llama 3.2 Vision",
    description: "Fast inference with Groq, supports image understanding",
    hasVision: true,
  },
];

/**
 * Retrieves the model option matching the given provider.
 * @param provider - The model provider identifier.
 * @returns The matching ModelOption, or the first option as fallback.
 */
export function getModelByProvider(provider: string): ModelOption {
  return (
    MODEL_OPTIONS.find((model) => model.provider === provider) ??
    MODEL_OPTIONS[0]!
  );
}
