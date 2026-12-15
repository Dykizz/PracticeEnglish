"use client";

import { createPortal } from "react-dom";
import { Search } from "lucide-react";

const POPOVER_HALF_WIDTH = 110;
const POPOVER_TOP_THRESHOLD = 56;
const MAX_DISPLAY_LENGTH = 22;

interface FloatingSelectionActionProps {
  selectedPhrase: {
    text: string;
    contextSentence?: string;
    rect: DOMRect;
  } | null;
  onClear: () => void;
  onLookupWord?: (
    word: string,
    rect: DOMRect,
    contextSentence?: string
  ) => void;
}

export function FloatingSelectionAction({
  selectedPhrase,
  onClear,
  onLookupWord,
}: FloatingSelectionActionProps) {
  if (!selectedPhrase || typeof document === "undefined") return null;

  const { rect, text, contextSentence } = selectedPhrase;
  const viewportWidth =
    typeof window !== "undefined" ? window.innerWidth : 1024;
  const clampedLeft = Math.min(
    viewportWidth - POPOVER_HALF_WIDTH,
    Math.max(POPOVER_HALF_WIDTH, rect.left + rect.width / 2)
  );
  const topPos =
    rect.top < POPOVER_TOP_THRESHOLD
      ? rect.bottom + 8
      : Math.max(12, rect.top - 46);
  const displayLabel =
    text.length > MAX_DISPLAY_LENGTH
      ? `${text.slice(0, MAX_DISPLAY_LENGTH)}…`
      : text;

  return createPortal(
    <div
      data-selection-popover="true"
      style={{
        position: "fixed",
        top: `${topPos}px`,
        left: `${clampedLeft}px`,
        transform: "translateX(-50%)",
        zIndex: 115,
      }}
      className="animate-in fade-in-0 zoom-in-95 duration-150 select-none cursor-default"
    >
      <button
        type="button"
        onMouseDown={(e) => {
          // Ngăn chặn sự kiện làm mất selection trước khi click
          e.preventDefault();
          e.stopPropagation();
        }}
        onClick={(e) => {
          e.stopPropagation();
          onLookupWord?.(text, rect, contextSentence);
          onClear();
          window.getSelection()?.removeAllRanges();
        }}
        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-bold shadow-2xl border border-primary/20 hover:scale-105 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
      >
        <Search className="size-3.5 opacity-90" />
        <span>Tra: &ldquo;{displayLabel}&rdquo;</span>
      </button>
    </div>,
    document.body
  );
}
