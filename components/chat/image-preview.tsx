"use client";

import { X } from "lucide-react";
import type { ImageAttachment } from "@/lib/types";
import { formatFileSize } from "@/lib/file-validation";

/**
 * Props for the ImagePreview component.
 */
interface ImagePreviewProps {
  /** The image attachment to display. */
  imageAttachment: ImageAttachment;
  /** Optional callback to remove the image; hides remove button if not provided. */
  onRemove?: (imageId: string) => void;
  /** Size variant for the preview. */
  sizeVariant?: "small" | "medium" | "large";
}

/**
 * Displays a preview thumbnail for an attached image.
 * Supports an optional remove button and different size variants.
 * @param props - The component props.
 * @returns A React element showing the image preview.
 */
export function ImagePreview({
  imageAttachment,
  onRemove,
  sizeVariant = "medium",
}: ImagePreviewProps) {
  const sizeClasses = {
    small: "h-16 w-16",
    medium: "h-20 w-20",
    large: "h-32 w-32",
  };

  return (
    <div className="relative group">
      <div
        className={`${sizeClasses[sizeVariant]} rounded-lg overflow-hidden border border-border bg-secondary`}
      >
        <img
          src={imageAttachment.previewUrl || "/placeholder.svg"}
          alt={imageAttachment.fileName}
          className="h-full w-full object-cover"
        />
      </div>
      {onRemove && (
        <button
          type="button"
          onClick={() => onRemove(imageAttachment.imageId)}
          className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          aria-label={`Remove ${imageAttachment.fileName}`}
        >
          <X className="h-3 w-3" />
        </button>
      )}
      <div className="absolute bottom-0 left-0 right-0 bg-background/80 backdrop-blur-sm px-1 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity rounded-b-lg">
        <p className="text-[10px] text-muted-foreground truncate">
          {imageAttachment.fileName}
        </p>
        <p className="text-[10px] text-muted-foreground">
          {formatFileSize(imageAttachment.file.size)}
        </p>
      </div>
    </div>
  );
}
