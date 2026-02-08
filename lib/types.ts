/**
 * Supported AI model providers for the chatbot.
 */
export type ModelProvider = "gemini" | "groq";

/**
 * Represents the role of a message sender in the chat.
 */
export type MessageRole = "user" | "assistant";

/**
 * Represents an image attachment within a chat message.
 */
export interface ImageAttachment {
  /** Unique identifier for the image */
  imageId: string;
  /** The file object for the image */
  file: File;
  /** Object URL for previewing the image in the browser */
  previewUrl: string;
  /** Original file name */
  fileName: string;
  /** MIME type of the image */
  mimeType: string;
}

/**
 * Represents a single chat message in the conversation.
 */
export interface ChatMessage {
  /** Unique identifier for the message */
  messageId: string;
  /** The role of the message sender */
  role: MessageRole;
  /** The text content of the message */
  content: string;
  /** Optional image attachments */
  images: ImageAttachment[];
  /** Timestamp of when the message was created */
  createdAt: Date;
  /** Whether this message is currently being streamed */
  isStreaming: boolean;
}

/**
 * Represents the overall chat application state.
 */
export interface ChatState {
  /** Array of all messages in the conversation */
  messages: ChatMessage[];
  /** Currently selected AI model provider */
  selectedModel: ModelProvider;
  /** Whether the assistant is currently generating a response */
  isGenerating: boolean;
  /** Current text input value */
  inputValue: string;
  /** Currently attached images pending send */
  pendingImages: ImageAttachment[];
  /** Abort controller for cancelling generation */
  abortController: AbortController | null;
}

/**
 * Available model options with display metadata.
 */
export interface ModelOption {
  /** The provider identifier */
  provider: ModelProvider;
  /** Human-readable display name */
  displayName: string;
  /** Short description of the model */
  description: string;
  /** Whether the model supports vision/image input */
  hasVision: boolean;
}

/**
 * Configuration for file validation constraints.
 */
export interface FileValidationConfig {
  /** Maximum file size in bytes */
  maxSizeBytes: number;
  /** Allowed MIME types */
  allowedMimeTypes: string[];
}
