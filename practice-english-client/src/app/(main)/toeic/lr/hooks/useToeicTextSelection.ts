"use client";

import { useState, useEffect, useCallback, RefObject } from "react";
import { cleanSelectionPhrase } from "@/lib/text-cleaning";

export interface ToeicTextSelection {
  text: string;
  contextSentence: string;
  rect: DOMRect;
}

const VIETNAMESE_DIACRITICS_REGEX =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const ENGLISH_WORD_REGEX = /[a-zA-Z]{2,}/;
const MAX_SELECTION_WORDS = 6;
const MAX_SELECTION_LENGTH = 60;
const MAX_CONTEXT_LENGTH = 240;
const MOUSEUP_DEBOUNCE_MS = 20;
const SELECTION_CHANGE_DEBOUNCE_MS = 220;

const IGNORED_TARGET_SELECTOR =
  'input, textarea, button, a, [contenteditable="true"], [role="dialog"]';

function getAnchorElement(node: Node | null): HTMLElement | null {
  if (!node) return null;
  return node.nodeType === Node.ELEMENT_NODE
    ? (node as HTMLElement)
    : node.parentElement;
}

function isIgnoredSelectionTarget(node: Node | null): boolean {
  const el = getAnchorElement(node);
  return Boolean(el?.closest(IGNORED_TARGET_SELECTOR));
}

function isValidEnglishSelection(cleanText: string): boolean {
  if (
    !cleanText ||
    cleanText.length < 2 ||
    cleanText.length > MAX_SELECTION_LENGTH ||
    VIETNAMESE_DIACRITICS_REGEX.test(cleanText) ||
    !ENGLISH_WORD_REGEX.test(cleanText)
  ) {
    return false;
  }

  const words = cleanText.split(/\s+/);
  return words.length >= 1 && words.length <= MAX_SELECTION_WORDS;
}

function extractContextSentence(range: Range, selectedText: string): string {
  const startEl = getAnchorElement(range.startContainer);
  if (!startEl) return "";

  const sentenceContainer = startEl.closest<HTMLElement>(
    '[id^="sentence-"], p, li, td, th, blockquote'
  );
  const rawSource =
    sentenceContainer?.innerText ||
    sentenceContainer?.textContent ||
    range.startContainer.textContent ||
    "";

  if (!rawSource) return "";

  // Cắt bỏ phần dịch tiếng Việt kèm theo ký hiệu "↳" nếu đang bật chế độ song ngữ
  const primaryText = rawSource.split("↳")[0]?.replace(/\s+/g, " ").trim() ?? "";
  if (!primaryText || VIETNAMESE_DIACRITICS_REGEX.test(primaryText)) {
    return "";
  }

  if (primaryText.length <= MAX_CONTEXT_LENGTH) {
    return primaryText;
  }

  const sentences = primaryText.split(/(?<=[.!?])\s+/);
  const lowerTarget = selectedText.toLowerCase();
  const matched = sentences.find((s) => s.toLowerCase().includes(lowerTarget));
  return matched && matched.length <= MAX_CONTEXT_LENGTH ? matched.trim() : "";
}

export function useToeicTextSelection(
  containerRef: RefObject<HTMLElement | null>,
  enabled: boolean
) {
  const [selectionState, setSelectionState] = useState<ToeicTextSelection | null>(
    null
  );

  const clearSelection = useCallback(() => {
    setSelectionState(null);
  }, []);

  const evaluateSelection = useCallback(() => {
    if (!enabled) {
      setSelectionState(null);
      return;
    }

    const container = containerRef.current;
    const selection = window.getSelection();
    if (!container || !selection || selection.isCollapsed || selection.rangeCount === 0) {
      setSelectionState(null);
      return;
    }

    const range = selection.getRangeAt(0);
    if (
      !container.contains(range.commonAncestorContainer) ||
      isIgnoredSelectionTarget(range.commonAncestorContainer)
    ) {
      setSelectionState(null);
      return;
    }

    const cleanText = cleanSelectionPhrase(selection.toString());
    if (!isValidEnglishSelection(cleanText)) {
      setSelectionState(null);
      return;
    }

    const rect = range.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      setSelectionState(null);
      return;
    }

    setSelectionState({
      text: cleanText,
      contextSentence: extractContextSentence(range, cleanText),
      rect,
    });
  }, [containerRef, enabled]);

  useEffect(() => {
    if (!enabled) return;

    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    const scheduleEvaluation = (delayMs: number) => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(evaluateSelection, delayMs);
    };

    const handleMouseUp = () => scheduleEvaluation(MOUSEUP_DEBOUNCE_MS);
    const handleSelectionChange = () =>
      scheduleEvaluation(SELECTION_CHANGE_DEBOUNCE_MS);

    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-toeic-selection-popover='true']")) return;
      setSelectionState(null);
    };

    const handleScroll = () => setSelectionState(null);

    const handleKeyDown = (e: KeyboardEvent) => {
      // Giữ selection khi người dùng dùng phím tắt sao chép (Ctrl+C / Cmd+C)
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      setSelectionState(null);
    };

    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("selectionchange", handleSelectionChange);
    document.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("selectionchange", handleSelectionChange);
      document.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [enabled, evaluateSelection]);

  return {
    selection: enabled ? selectionState : null,
    clearSelection,
  };
}
