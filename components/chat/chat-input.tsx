"use client";

import React from "react"

import { useRef, useCallback } from "react";
import { ImagePlus, Send, Square, X } from "lucide-react";
import type { ImageAttachment } from "@/lib/types";
import { ImagePreview } from "./image-preview";

/**
 * Props for the ChatInput component.
 */
interface ChatInputProps {
  /** Current text input value. */
  inputValue: string;
  /** Callback to update the input value. */
  onInputChange: (value: string) => void;
  /** Callback triggered when the user sends a message. */
  onSendMessage: () => void;
  /** Whether the AI is currently generating a response. */
  isGenerating: boolean;
  /** Callback to stop the current generation. */
  onStopGeneration: () => void;
  /** Array of images pending attachment. */
  pendingImages: ImageAttachment[];
  /** Callback to add a new image file. */
  onAddImage: (file: File) => { isSuccess: boolean; errorMessage: string | null };
  /** Callback to remove a pending image by its ID. */
  onRemoveImage: (imageId: string) => void;
}

/**
 * Chat input area with text field, image attachment support, and send/stop controls.
 * Supports keyboard shortcuts (Enter to send, Shift+Enter for newline).
 * @param props - The component props.
 * @returns A React element for the chat input area.
 */
export function ChatInput({
  inputValue,
  onInputChange,
  onSendMessage,
  isGenerating,
  onStopGeneration,
  pendingImages,
  onAddImage,
  onRemoveImage,
}: ChatInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  /**
   * Handles keyboard events in the textarea.
   * Enter sends the message; Shift+Enter inserts a newline.
   * @param event - The keyboard event.
   */
  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (!isGenerating && (inputValue.trim() || pendingImages.length > 0)) {
        onSendMessage();
      }
    }
  }

  /**
   * Handles file selection from the file picker.
   * Validates and adds each selected file.
   * @param event - The change event from the file input.
   */
  const handleFileSelect = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFiles = event.target.files;
      if (!selectedFiles) return;

      for (let fileIndex = 0; fileIndex < selectedFiles.length; fileIndex++) {
        const file = selectedFiles[fileIndex];
        if (file) {
          const result = onAddImage(file);
          if (!result.isSuccess && result.errorMessage) {
            // In production, this would show a toast notification
            console.warn(`[v0] File validation failed: ${result.errorMessage}`);
          }
        }
      }

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    [onAddImage]
  );

  /**
   * Handles drag-and-drop file uploads.
   * @param event - The drop event.
   */
  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const droppedFiles = event.dataTransfer.files;
      for (let fileIndex = 0; fileIndex < droppedFiles.length; fileIndex++) {
        const file = droppedFiles[fileIndex];
        if (file && file.type.startsWith("image/")) {
          onAddImage(file);
        }
      }
    },
    [onAddImage]
  );

  /**
   * Prevents default behavior on drag over for drop support.
   * @param event - The drag event.
   */
  function handleDragOver(event: React.DragEvent) {
    event.preventDefault();
  }

  /**
   * Auto-resizes the textarea based on content height.
   * @param event - The change event from the textarea.
   */
  function handleTextareaChange(event: React.ChangeEvent<HTMLTextAreaElement>) {
    onInputChange(event.target.value);
    // Auto-resize
    const textarea = event.target;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
  }

  const canSend =
    !isGenerating && (inputValue.trim().length > 0 || pendingImages.length > 0);

  return (
    <div
      className="border-t border-border bg-background p-4"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      <div className="max-w-3xl mx-auto">
        {/* Pending Images */}
        {pendingImages.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3 p-3 rounded-lg bg-secondary/50 border border-border">
            {pendingImages.map((image) => (
              <ImagePreview
                key={image.imageId}
                imageAttachment={image}
                onRemove={onRemoveImage}
                sizeVariant="small"
              />
            ))}
          </div>
        )}

        {/* Input Area */}
        <div className="flex items-end gap-2 rounded-xl border border-border bg-card p-2 focus-within:border-primary transition-colors">
          {/* File Attach Button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex-shrink-0 p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            aria-label="Attach image"
            disabled={isGenerating}
          >
            <ImagePlus className="h-5 w-5" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleFileSelect}
            className="hidden"
            aria-hidden="true"
          />

          {/* Text Input */}
          <textarea
            ref={textareaRef}
            value={inputValue}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder="Type a message... (Shift+Enter for new line)"
            rows={1}
            className="flex-1 resize-none bg-transparent text-foreground placeholder:text-muted-foreground text-sm leading-relaxed focus:outline-none max-h-[200px] py-2"
            disabled={isGenerating}
            aria-label="Chat message input"
          />

          {/* Send / Stop Button */}
          {isGenerating ? (
            <button
              type="button"
              onClick={onStopGeneration}
              className="flex-shrink-0 p-2 rounded-lg bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors"
              aria-label="Stop generation"
            >
              <Square className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSendMessage}
              disabled={!canSend}
              className="flex-shrink-0 p-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Helper Text */}
        <p className="text-[11px] text-muted-foreground mt-2 text-center">
          {"Supports JPEG, PNG, WEBP images up to 5MB. Frontend-only demo with simulated streaming."}
        </p>
      </div>
    </div>
  );
}
