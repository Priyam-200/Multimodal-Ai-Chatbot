import type { FileValidationConfig } from "./types";

/**
 * Default validation configuration for image uploads.
 * Max size: 5MB, Allowed types: JPEG, PNG, WEBP.
 */
const DEFAULT_IMAGE_CONFIG: FileValidationConfig = {
  maxSizeBytes: 5 * 1024 * 1024, // 5MB
  allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
};

/**
 * Validates an uploaded image file against size and type constraints.
 * @param file - The File object to validate.
 * @param config - Optional custom validation configuration.
 * @returns An object with isValid boolean and an error message if invalid.
 */
export function validateImageFile(
  file: File,
  config: FileValidationConfig = DEFAULT_IMAGE_CONFIG
): { isValid: boolean; errorMessage: string | null } {
  if (!config.allowedMimeTypes.includes(file.type)) {
    const allowedTypes = config.allowedMimeTypes
      .map((type) => type.split("/")[1]?.toUpperCase())
      .join(", ");
    return {
      isValid: false,
      errorMessage: `Invalid file type. Allowed types: ${allowedTypes}`,
    };
  }

  if (file.size > config.maxSizeBytes) {
    const maxSizeMB = config.maxSizeBytes / (1024 * 1024);
    return {
      isValid: false,
      errorMessage: `File too large. Maximum size: ${maxSizeMB}MB`,
    };
  }

  return { isValid: true, errorMessage: null };
}

/**
 * Creates a preview URL for a file using URL.createObjectURL.
 * @param file - The File to create a preview URL for.
 * @returns A string URL for previewing the file.
 */
export function createPreviewUrl(file: File): string {
  return URL.createObjectURL(file);
}

/**
 * Revokes a previously created preview URL to free memory.
 * @param previewUrl - The preview URL to revoke.
 */
export function revokePreviewUrl(previewUrl: string): void {
  URL.revokeObjectURL(previewUrl);
}

/**
 * Formats a file size in bytes to a human-readable string.
 * @param sizeBytes - The size in bytes.
 * @returns A formatted string like "2.5 MB" or "512 KB".
 */
export function formatFileSize(sizeBytes: number): string {
  if (sizeBytes < 1024) {
    return `${sizeBytes} B`;
  }
  if (sizeBytes < 1024 * 1024) {
    return `${(sizeBytes / 1024).toFixed(1)} KB`;
  }
  return `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`;
}
