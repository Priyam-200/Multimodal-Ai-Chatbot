"use client";

import { useCallback, useRef, useState } from "react";
import type {
  ChatMessage,
  ChatState,
  ImageAttachment,
  ModelProvider,
} from "@/lib/types";
import {
  createPreviewUrl,
  revokePreviewUrl,
  validateImageFile,
} from "@/lib/file-validation";
import { simulateStream } from "@/lib/stream-simulator";

/**
 * Generates a unique identifier for messages and attachments.
 * @returns A unique string identifier.
 */
function generateUniqueId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

/**
 * Custom hook that manages the entire chat application state.
 * Handles messages, image attachments, model selection, and streaming simulation.
 * @returns An object containing the chat state and action dispatchers.
 */
export function useChatStore() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedModel, setSelectedModel] = useState<ModelProvider>("gemini");
  const [isGenerating, setIsGenerating] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [pendingImages, setPendingImages] = useState<ImageAttachment[]>([]);
  const abortControllerRef = useRef<AbortController | null>(null);

  /**
   * Adds an image file to the pending attachments after validation.
   * @param file - The File object to attach.
   * @returns An object with success status and optional error message.
   */
  const addPendingImage = useCallback(
    (file: File): { isSuccess: boolean; errorMessage: string | null } => {
      const validation = validateImageFile(file);
      if (!validation.isValid) {
        return { isSuccess: false, errorMessage: validation.errorMessage };
      }

      const attachment: ImageAttachment = {
        imageId: generateUniqueId(),
        file,
        previewUrl: createPreviewUrl(file),
        fileName: file.name,
        mimeType: file.type,
      };

      setPendingImages((prev) => [...prev, attachment]);
      return { isSuccess: true, errorMessage: null };
    },
    []
  );

  /**
   * Removes a pending image attachment by its ID and revokes its preview URL.
   * @param imageId - The unique ID of the image to remove.
   */
  const removePendingImage = useCallback((imageId: string) => {
    setPendingImages((prev) => {
      const imageToRemove = prev.find((img) => img.imageId === imageId);
      if (imageToRemove) {
        revokePreviewUrl(imageToRemove.previewUrl);
      }
      return prev.filter((img) => img.imageId !== imageId);
    });
  }, []);

  /**
   * Clears all pending image attachments and revokes their preview URLs.
   */
  const clearPendingImages = useCallback(() => {
    setPendingImages((prev) => {
      for (const image of prev) {
        revokePreviewUrl(image.previewUrl);
      }
      return [];
    });
  }, []);

  /**
   * Sends a message and triggers the AI response simulation.
   * Creates a user message with any pending images, then streams the assistant response.
   */
  const sendMessage = useCallback(async () => {
    const trimmedInput = inputValue.trim();
    if (!trimmedInput && pendingImages.length === 0) return;
    if (isGenerating) return;

    // Create user message with optimistic image display
    const userMessage: ChatMessage = {
      messageId: generateUniqueId(),
      role: "user",
      content: trimmedInput,
      images: [...pendingImages],
      createdAt: new Date(),
      isStreaming: false,
    };

    // Create placeholder assistant message
    const assistantMessage: ChatMessage = {
      messageId: generateUniqueId(),
      role: "assistant",
      content: "",
      images: [],
      createdAt: new Date(),
      isStreaming: true,
    };

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setInputValue("");
    setPendingImages([]);
    setIsGenerating(true);

    // Set up abort controller for mid-call stop
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const hasImage = pendingImages.length > 0;
      const streamGenerator = simulateStream(
        trimmedInput,
        selectedModel,
        hasImage,
        controller.signal
      );

      let accumulatedContent = "";

      for await (const chunk of streamGenerator) {
        accumulatedContent += chunk;
        const currentContent = accumulatedContent;
        setMessages((prev) =>
          prev.map((msg) =>
            msg.messageId === assistantMessage.messageId
              ? { ...msg, content: currentContent }
              : msg
          )
        );
      }

      // Mark streaming as complete
      setMessages((prev) =>
        prev.map((msg) =>
          msg.messageId === assistantMessage.messageId
            ? { ...msg, isStreaming: false }
            : msg
        )
      );
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        // Handle cancellation - mark as complete with current content
        setMessages((prev) =>
          prev.map((msg) =>
            msg.messageId === assistantMessage.messageId
              ? { ...msg, isStreaming: false }
              : msg
          )
        );
      } else {
        // Handle other errors
        setMessages((prev) =>
          prev.map((msg) =>
            msg.messageId === assistantMessage.messageId
              ? {
                  ...msg,
                  content:
                    "An error occurred while generating the response. Please try again.",
                  isStreaming: false,
                }
              : msg
          )
        );
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  }, [inputValue, pendingImages, isGenerating, selectedModel]);

  /**
   * Stops the current generation by aborting the stream.
   */
  const stopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  /**
   * Clears all messages from the chat history.
   */
  const clearMessages = useCallback(() => {
    setMessages((prev) => {
      for (const msg of prev) {
        for (const img of msg.images) {
          revokePreviewUrl(img.previewUrl);
        }
      }
      return [];
    });
  }, []);

  /**
   * Updates the selected AI model provider.
   * @param model - The model provider to switch to.
   */
  const changeModel = useCallback((model: ModelProvider) => {
    setSelectedModel(model);
  }, []);

  return {
    // State
    messages,
    selectedModel,
    isGenerating,
    inputValue,
    pendingImages,

    // Actions
    setInputValue,
    addPendingImage,
    removePendingImage,
    clearPendingImages,
    sendMessage,
    stopGeneration,
    clearMessages,
    changeModel,
  };
}
