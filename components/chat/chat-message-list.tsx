"use client";

import { useEffect, useRef } from "react";
import type { ChatMessage as ChatMessageType } from "@/lib/types";
import { ChatMessage } from "./chat-message";

/**
 * Props for the ChatMessageList component.
 */
interface ChatMessageListProps {
  /** Array of messages to render in the list. */
  messages: ChatMessageType[];
}

/**
 * Scrollable container for rendering the list of chat messages.
 * Automatically scrolls to the bottom when new messages arrive or content streams.
 * @param props - The component props.
 * @returns A React element containing all chat messages.
 */
export function ChatMessageList({ messages }: ChatMessageListProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const scrollAnchorRef = useRef<HTMLDivElement>(null);

  /**
   * Auto-scroll to bottom when messages change (new message or streaming update).
   */
  useEffect(() => {
    if (scrollAnchorRef.current) {
      scrollAnchorRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  return (
    <div
      ref={scrollContainerRef}
      className="flex-1 overflow-y-auto scrollbar-thin p-4"
      role="log"
      aria-label="Chat messages"
      aria-live="polite"
    >
      <div className="max-w-3xl mx-auto flex flex-col gap-6">
        {messages.map((message) => (
          <ChatMessage key={message.messageId} message={message} />
        ))}
        <div ref={scrollAnchorRef} aria-hidden="true" />
      </div>
    </div>
  );
}
