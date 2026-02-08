"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useChatStore } from "@/hooks/use-chat-store";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { ChatHeader } from "./chat-header";
import { ChatMessageList } from "./chat-message-list";
import { ChatInput } from "./chat-input";
import { ChatEmptyState } from "./chat-empty-state";

/**
 * Main container component that orchestrates the entire chat interface.
 * Wires together the header, message list, empty state, and input area.
 * @returns A React element for the full chat application.
 */
export function ChatContainer() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();

  const {
    messages,
    selectedModel,
    isGenerating,
    inputValue,
    pendingImages,
    setInputValue,
    addPendingImage,
    removePendingImage,
    sendMessage,
    stopGeneration,
    clearMessages,
    changeModel,
  } = useChatStore();

  const { theme, toggleTheme } = useTheme();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [isLoading, user, router]);

  const hasMessages = messages.length > 0;

  // Show loading spinner while auth state resolves
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Don't render chat until auth is confirmed
  if (!user) {
    return null;
  }

  /**
   * Handles suggestion click from empty state by setting the input value.
   * @param suggestion - The suggested prompt text.
   */
  function handleSuggestionClick(suggestion: string) {
    setInputValue(suggestion);
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      <ChatHeader
        selectedModel={selectedModel}
        onModelChange={changeModel}
        isGenerating={isGenerating}
        onClearMessages={clearMessages}
        messageCount={messages.length}
        theme={theme}
        onToggleTheme={toggleTheme}
        userName={user.name}
        onLogout={logout}
      />

      {hasMessages ? (
        <ChatMessageList messages={messages} />
      ) : (
        <ChatEmptyState onSuggestionClick={handleSuggestionClick} />
      )}

      <ChatInput
        inputValue={inputValue}
        onInputChange={setInputValue}
        onSendMessage={sendMessage}
        isGenerating={isGenerating}
        onStopGeneration={stopGeneration}
        pendingImages={pendingImages}
        onAddImage={addPendingImage}
        onRemoveImage={removePendingImage}
      />
    </div>
  );
}
