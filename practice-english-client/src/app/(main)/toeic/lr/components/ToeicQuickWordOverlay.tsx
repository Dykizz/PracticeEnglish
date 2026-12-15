"use client";

import { useState, RefObject } from "react";
import { createPortal } from "react-dom";
import { BookmarkPlus } from "lucide-react";
import { useIsClient } from "@/hooks/useIsClient";
import { QuickAddWordToDeckModal } from "@/components/decks/dialogs/QuickAddWordToDeckModal";
import {
  ToeicTextSelection,
  useToeicTextSelection,
} from "../hooks/useToeicTextSelection";

const POPOVER_HALF_WIDTH = 120;
const POPOVER_TOP_THRESHOLD = 56;
const POPOVER_MAX_LABEL_LENGTH = 24;

interface ToeicQuickWordOverlayProps {
  containerRef: RefObject<HTMLElement | null>;
  enabled: boolean;
  isManualOpen: boolean;
  onCloseManual: () => void;
  defaultNewDeckTitle?: string;
}

interface SelectionDraft {
  word: string;
  example: string;
}

export function ToeicQuickWordOverlay({
  containerRef,
  enabled,
  isManualOpen,
  onCloseManual,
  defaultNewDeckTitle = "Từ vựng TOEIC",
}: ToeicQuickWordOverlayProps) {
  const isClient = useIsClient();
  const [selectionDraft, setSelectionDraft] = useState<SelectionDraft | null>(
    null
  );
  const isModalOpen = enabled && (isManualOpen || selectionDraft !== null);

  const { selection, clearSelection } = useToeicTextSelection(
    containerRef,
    enabled && !isModalOpen
  );

  const handleOpenFromSelection = () => {
    if (!selection) return;
    setSelectionDraft({
      word: selection.text,
      example: selection.contextSentence,
    });
    clearSelection();
    window.getSelection()?.removeAllRanges();
  };

  const handleCloseModal = () => {
    setSelectionDraft(null);
    clearSelection();
    window.getSelection()?.removeAllRanges();
    onCloseManual();
  };

  return (
    <>
      {isClient && selection && !isModalOpen && (
        <SelectionFloatingButton
          selection={selection}
          onConfirm={handleOpenFromSelection}
        />
      )}
      <QuickAddWordToDeckModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        initialWord={selectionDraft?.word}
        initialExample={selectionDraft?.example}
        defaultNewDeckTitle={defaultNewDeckTitle}
      />
    </>
  );
}

function SelectionFloatingButton({
  selection,
  onConfirm,
}: {
  selection: ToeicTextSelection;
  onConfirm: () => void;
}) {
  const { rect, text } = selection;
  const displayLabel =
    text.length > POPOVER_MAX_LABEL_LENGTH
      ? `${text.slice(0, POPOVER_MAX_LABEL_LENGTH)}…`
      : text;
  const viewportWidth =
    typeof window !== "undefined" ? window.innerWidth : 1024;
  const clampedLeft = Math.min(
    viewportWidth - POPOVER_HALF_WIDTH,
    Math.max(POPOVER_HALF_WIDTH, rect.left + rect.width / 2)
  );
  const showBelow = rect.top < POPOVER_TOP_THRESHOLD;
  const topPos = showBelow ? rect.bottom + 8 : Math.max(12, rect.top - 44);

  return createPortal(
    <div
      data-toeic-selection-popover="true"
      style={{
        position: "fixed",
        top: `${topPos}px`,
        left: `${clampedLeft}px`,
        transform: "translateX(-50%)",
        zIndex: 115,
      }}
      className="animate-in fade-in-0 zoom-in-95 duration-150 select-none"
    >
      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onClick={(e) => {
          e.stopPropagation();
          onConfirm();
        }}
        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-semibold shadow-2xl border border-primary/20 hover:scale-105 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
      >
        <BookmarkPlus className="size-3.5 shrink-0" />
        <span>Lưu từ: &ldquo;{displayLabel}&rdquo;</span>
      </button>
    </div>,
    document.body
  );
}
