import type { ModelProvider } from "./types";

/**
 * Sample responses that simulate AI model outputs for demonstration.
 * Each response is designed to showcase markdown rendering capabilities.
 */
const SAMPLE_RESPONSES: Record<string, string[]> = {
  default: [
    `I'd be happy to help you with that! Here's what I can tell you:

## Key Points

1. **First**, let me break down the concept for you
2. **Second**, here are some practical examples
3. **Third**, some best practices to keep in mind

### Example Code

\`\`\`typescript
function greet(name: string): string {
  return \`Hello, \${name}!\`;
}

console.log(greet("World"));
\`\`\`

> Remember: The best way to learn is by doing. Try experimenting with different approaches!

Feel free to ask if you have any follow-up questions.`,

    `Great question! Let me explain this step by step.

### Overview

The concept you're asking about involves several interconnected parts:

- **Component A**: Handles the input processing
- **Component B**: Manages state transformations
- **Component C**: Renders the final output

### How It Works

First, the data flows through the pipeline:

1. Input is received and validated
2. Transformations are applied based on rules
3. Output is generated and cached

\`\`\`python
def process_data(input_data):
    validated = validate(input_data)
    transformed = apply_rules(validated)
    return cache_result(transformed)
\`\`\`

This pattern is commonly used in **data engineering** and **ML pipelines**. Let me know if you want me to dive deeper into any specific part!`,

    `Here's a comprehensive overview for you:

## Summary

| Feature | Status | Notes |
|---------|--------|-------|
| Text Input | Supported | Full markdown |
| Image Upload | Supported | JPEG, PNG, WEBP |
| Streaming | Active | Real-time rendering |

### Important Notes

- Always validate your inputs before processing
- Use *streaming* for better user experience
- Consider **error handling** in production

---

That should cover the basics. Would you like me to elaborate on any of these points?`,
  ],
  image: [
    `I can see the image you've shared! Here's my analysis:

## Image Analysis

The image appears to contain interesting visual elements. Let me break down what I observe:

1. **Composition**: The overall layout and framing
2. **Colors**: The dominant color palette and contrasts
3. **Details**: Notable features and elements

### Observations

- The image has a clear focal point
- Color balance appears well-maintained
- Resolution is sufficient for detailed analysis

> Note: In a production environment, this analysis would be performed by the vision model (Gemini 1.5 Flash or Llama 3.2 Vision).

Would you like me to focus on any specific aspect of this image?`,
  ],
};

/**
 * Selects a random sample response based on the context.
 * @param hasImage - Whether the user message includes an image.
 * @returns A randomly selected response string.
 */
function selectResponse(hasImage: boolean): string {
  if (hasImage) {
    const imageResponses = SAMPLE_RESPONSES.image;
    return imageResponses[Math.floor(Math.random() * imageResponses.length)] ?? "";
  }
  const defaultResponses = SAMPLE_RESPONSES.default;
  return defaultResponses[Math.floor(Math.random() * defaultResponses.length)] ?? "";
}

/**
 * Simulates a streaming response from an AI model.
 * Yields chunks of text with realistic timing delays.
 * @param userMessage - The user's input text.
 * @param modelProvider - The selected AI model provider.
 * @param hasImage - Whether the user attached an image.
 * @param signal - AbortSignal for cancellation support.
 * @returns An async generator yielding string chunks.
 */
export async function* simulateStream(
  userMessage: string,
  modelProvider: ModelProvider,
  hasImage: boolean,
  signal: AbortSignal
): AsyncGenerator<string> {
  const fullResponse = selectResponse(hasImage);

  // Simulate initial thinking delay based on model
  const initialDelay = modelProvider === "gemini" ? 400 : 250;
  await delay(initialDelay, signal);

  // Stream character by character with variable speed
  const words = fullResponse.split(" ");
  for (let wordIndex = 0; wordIndex < words.length; wordIndex++) {
    if (signal.aborted) {
      return;
    }

    const word = words[wordIndex];
    const separator = wordIndex === 0 ? "" : " ";
    yield separator + word;

    // Variable delay to simulate natural typing
    const charDelay = getVariableDelay(word ?? "");
    await delay(charDelay, signal);
  }
}

/**
 * Creates a promise that resolves after a delay, respecting abort signals.
 * @param milliseconds - The delay duration in milliseconds.
 * @param signal - AbortSignal for cancellation.
 * @returns A promise that resolves after the delay or rejects on abort.
 */
function delay(milliseconds: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timeoutId = setTimeout(resolve, milliseconds);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timeoutId);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true }
    );
  });
}

/**
 * Calculates a variable delay based on the current word to simulate natural typing.
 * Longer delays after punctuation, shorter for common words.
 * @param currentWord - The word just yielded.
 * @returns Delay in milliseconds.
 */
function getVariableDelay(currentWord: string): number {
  const baseDelay = 30;
  const hasEndPunctuation = /[.!?]$/.test(currentWord);
  const hasComma = /[,;:]$/.test(currentWord);
  const isCodeBlock = currentWord.includes("```");

  if (isCodeBlock) return baseDelay * 0.5;
  if (hasEndPunctuation) return baseDelay * 4;
  if (hasComma) return baseDelay * 2;
  return baseDelay + Math.random() * 20;
}
