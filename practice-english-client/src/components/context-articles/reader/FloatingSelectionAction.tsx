"use client";

import { createPortal } from "react-dom";
import { Search } from "lucide-react";

interface FloatingSelectionActionProps {
  selectedPhrase: {
    text: string;
    rect: DOMRect;
  } | null;
  onClear: () => void;
  onLookupWord?: (word: string, rect: DOMRect) => void;
}

export function FloatingSelectionAction({
  selectedPhrase,
  onClear,
  onLookupWord,
}: FloatingSelectionActionProps) {
  if (!selectedPhrase || typeof document === "undefined") return null;

  return createPortal(
    <div
      data-selection-popover="true"
      style={{
        position: "fixed",
        top: `${Math.max(12, selectedPhrase.rect.top - 46)}px`,
        left: `${selectedPhrase.rect.left + selectedPhrase.rect.width / 2}px`,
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
          onLookupWord?.(selectedPhrase.text, selectedPhrase.rect);
          onClear();
          window.getSelection()?.removeAllRanges();
        }}
        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-bold shadow-2xl border border-primary/20 hover:scale-105 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
      >
        <Search className="size-3.5 opacity-90" />
        <span>
          Tra cụm từ: &ldquo;{selectedPhrase.text.length > 22 ? selectedPhrase.text.slice(0, 22) + "…" : selectedPhrase.text}&rdquo;
        </span>
      </button>
    </div>,
    document.body
  );
}

