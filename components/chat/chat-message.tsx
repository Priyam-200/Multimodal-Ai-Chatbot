"use client";

import { Bot, User } from "lucide-react";
import type { ChatMessage as ChatMessageType } from "@/lib/types";
import { MarkdownRenderer } from "./markdown-renderer";
import { ImagePreview } from "./image-preview";

/**
 * Props for the ChatMessage component.
 */
interface ChatMessageProps {
  /** The message data to render. */
  message: ChatMessageType;
}

/**
 * Renders a single chat message bubble with role-based styling.
 * Supports text content, image attachments, and streaming state.
 * @param props - The component props.
 * @returns A React element for the message bubble.
 */
export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";
  const isAssistant = message.role === "assistant";

  return (
    <div
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
      role="article"
      aria-label={`${message.role} message`}
    >
      {/* Avatar */}
      <div
        className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center ${
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-secondary text-secondary-foreground"
        }`}
        aria-hidden="true"
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>

      {/* Message Content */}
      <div
        className={`flex flex-col gap-2 max-w-[75%] ${isUser ? "items-end" : "items-start"}`}
      >
        {/* Role label */}
        <span className="text-xs text-muted-foreground font-medium">
          {isUser ? "You" : "Assistant"}
        </span>

        {/* Image attachments - optimistic display */}
        {message.images.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {message.images.map((image) => (
              <ImagePreview
                key={image.imageId}
                imageAttachment={image}
                sizeVariant="large"
              />
            ))}
          </div>
        )}

        {/* Text content */}
        {(message.content || isAssistant) && (
          <div
            className={`rounded-2xl px-4 py-3 ${
              isUser
                ? "bg-primary text-primary-foreground rounded-tr-sm"
                : "bg-card border border-border rounded-tl-sm"
            }`}
          >
            {isAssistant ? (
              message.content ? (
                <MarkdownRenderer
                  content={message.content}
                  isStreaming={message.isStreaming}
                />
              ) : message.isStreaming ? (
                <div className="flex items-center gap-1.5">
                  <div className="h-2 w-2 rounded-full bg-muted-foreground animate-pulse" />
                  <div
                    className="h-2 w-2 rounded-full bg-muted-foreground animate-pulse"
                    style={{ animationDelay: "0.2s" }}
                  />
                  <div
                    className="h-2 w-2 rounded-full bg-muted-foreground animate-pulse"
                    style={{ animationDelay: "0.4s" }}
                  />
                </div>
              ) : null
            ) : (
              <p className="text-sm leading-relaxed whitespace-pre-wrap">
                {message.content}
              </p>
            )}
          </div>
        )}

        {/* Timestamp */}
        <span className="text-[10px] text-muted-foreground">
          {message.createdAt.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>
    </div>
  );
}
