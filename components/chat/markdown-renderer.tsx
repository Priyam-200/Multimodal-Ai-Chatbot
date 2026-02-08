"use client";

import { useMemo } from "react";

/**
 * Props for the MarkdownRenderer component.
 */
interface MarkdownRendererProps {
  /** The raw markdown text content to render. */
  content: string;
  /** Whether the content is actively being streamed. */
  isStreaming: boolean;
}

/**
 * Parses a simplified subset of markdown into HTML.
 * Handles headings, bold, italic, code blocks, inline code, lists, blockquotes, links, and horizontal rules.
 * @param markdownText - The raw markdown string.
 * @returns An HTML string representation.
 */
function parseMarkdown(markdownText: string): string {
  let htmlOutput = markdownText;

  // Escape HTML entities first (but preserve markdown chars)
  htmlOutput = htmlOutput
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Code blocks (triple backtick)
  htmlOutput = htmlOutput.replace(
    /```(\w*)\n([\s\S]*?)```/g,
    (_match, language: string, code: string) => {
      const langLabel = language ? `<div class="text-xs text-muted-foreground mb-2 font-mono">${language}</div>` : "";
      return `<pre class="bg-secondary rounded-lg p-4 mb-3 overflow-x-auto">${langLabel}<code class="text-sm font-mono text-secondary-foreground">${code.trim()}</code></pre>`;
    }
  );

  // Inline code
  htmlOutput = htmlOutput.replace(
    /`([^`]+)`/g,
    '<code class="bg-secondary text-secondary-foreground px-1.5 py-0.5 rounded text-sm font-mono">$1</code>'
  );

  // Tables
  htmlOutput = htmlOutput.replace(
    /(?:^|\n)((?:\|[^\n]+\|\n)+)/g,
    (_match, tableBlock: string) => {
      const rows = tableBlock.trim().split("\n");
      if (rows.length < 2) return tableBlock;

      const headerRow = rows[0];
      const dataRows = rows.slice(2); // Skip separator row

      const headerCells = headerRow?.split("|").filter((cell: string) => cell.trim()) ?? [];
      const headerHtml = headerCells
        .map((cell: string) => `<th class="px-3 py-2 text-left text-sm font-semibold border-b border-border">${cell.trim()}</th>`)
        .join("");

      const bodyHtml = dataRows
        .map((row: string) => {
          const cells = row.split("|").filter((cell: string) => cell.trim());
          return `<tr>${cells.map((cell: string) => `<td class="px-3 py-2 text-sm border-b border-border">${cell.trim()}</td>`).join("")}</tr>`;
        })
        .join("");

      return `<div class="overflow-x-auto mb-3"><table class="w-full"><thead><tr>${headerHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`;
    }
  );

  // Headings
  htmlOutput = htmlOutput.replace(/^### (.+)$/gm, '<h3 class="text-base font-semibold mb-2 mt-4">$1</h3>');
  htmlOutput = htmlOutput.replace(/^## (.+)$/gm, '<h2 class="text-lg font-semibold mb-2 mt-4">$1</h2>');
  htmlOutput = htmlOutput.replace(/^# (.+)$/gm, '<h1 class="text-xl font-semibold mb-2 mt-4">$1</h1>');

  // Blockquotes
  htmlOutput = htmlOutput.replace(
    /^&gt; (.+)$/gm,
    '<blockquote class="border-l-2 border-primary pl-4 italic mb-3 text-muted-foreground">$1</blockquote>'
  );

  // Bold and italic
  htmlOutput = htmlOutput.replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>");
  htmlOutput = htmlOutput.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  htmlOutput = htmlOutput.replace(/\*(.+?)\*/g, "<em>$1</em>");

  // Links
  htmlOutput = htmlOutput.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a href="$2" class="text-primary underline underline-offset-2" target="_blank" rel="noopener noreferrer">$1</a>'
  );

  // Horizontal rules
  htmlOutput = htmlOutput.replace(/^---$/gm, '<hr class="my-4 border-border" />');

  // Unordered lists
  htmlOutput = htmlOutput.replace(
    /^- (.+)$/gm,
    '<li class="ml-4 mb-1 list-disc">$1</li>'
  );

  // Ordered lists
  htmlOutput = htmlOutput.replace(
    /^\d+\. (.+)$/gm,
    '<li class="ml-4 mb-1 list-decimal">$1</li>'
  );

  // Wrap consecutive list items
  htmlOutput = htmlOutput.replace(
    /(<li class="ml-4 mb-1 list-disc">[\s\S]*?<\/li>\n?)+/g,
    '<ul class="mb-3">$&</ul>'
  );
  htmlOutput = htmlOutput.replace(
    /(<li class="ml-4 mb-1 list-decimal">[\s\S]*?<\/li>\n?)+/g,
    '<ol class="mb-3">$&</ol>'
  );

  // Paragraphs - wrap remaining text lines
  htmlOutput = htmlOutput
    .split("\n\n")
    .map((block) => {
      const trimmed = block.trim();
      if (!trimmed) return "";
      if (
        trimmed.startsWith("<h") ||
        trimmed.startsWith("<pre") ||
        trimmed.startsWith("<ul") ||
        trimmed.startsWith("<ol") ||
        trimmed.startsWith("<blockquote") ||
        trimmed.startsWith("<hr") ||
        trimmed.startsWith("<div") ||
        trimmed.startsWith("<table")
      ) {
        return trimmed;
      }
      return `<p class="mb-3">${trimmed.replace(/\n/g, "<br />")}</p>`;
    })
    .join("\n");

  return htmlOutput;
}

/**
 * Renders markdown content as styled HTML with optional streaming cursor.
 * Uses memoized parsing for performance during streaming updates.
 * @param props - The component props containing content and streaming state.
 * @returns A React element displaying the rendered markdown.
 */
export function MarkdownRenderer({ content, isStreaming }: MarkdownRendererProps) {
  const renderedHtml = useMemo(() => parseMarkdown(content), [content]);

  return (
    <div className="prose-chat">
      <div
        dangerouslySetInnerHTML={{ __html: renderedHtml }}
      />
      {isStreaming && (
        <span className="inline-block w-2 h-5 bg-primary ml-0.5 animate-blink rounded-sm" />
      )}
    </div>
  );
}
