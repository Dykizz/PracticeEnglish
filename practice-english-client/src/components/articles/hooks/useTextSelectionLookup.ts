"use client";

import { useState, useEffect, useCallback, RefObject } from "react";
import { cleanSelectionPhrase } from "@/lib/text-cleaning";

export interface ArticleSelectionPhrase {
  text: string;
  contextSentence: string;
  rect: DOMRect;
}

const SELECTION_CHANGE_DEBOUNCE_MS = 220;
const MAX_SELECTION_WORDS = 8;
const MAX_CONTEXT_LENGTH = 260;

function extractSentenceContext(range: Range): string {
  const startNode = range.startContainer;
  const el =
    startNode.nodeType === Node.ELEMENT_NODE
      ? (startNode as HTMLElement)
      : startNode.parentElement;
  if (!el) return "";

  const sentenceEl = el.closest<HTMLElement>("[data-sentence-en='true'], p");
  const raw = (sentenceEl?.textContent ?? startNode.textContent ?? "")
    .replace(/\s+/g, " ")
    .trim();

  if (!raw || raw.length > MAX_CONTEXT_LENGTH) return "";
  return raw;
}

export function useTextSelectionLookup(
  containerRef?: RefObject<HTMLElement | null>
) {
  const [selectedPhrase, setSelectedPhrase] =
    useState<ArticleSelectionPhrase | null>(null);

  const evaluateSelection = useCallback(() => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
      setSelectedPhrase(null);
      return;
    }

    const range = selection.getRangeAt(0);
    const container = containerRef?.current;
    if (container && !container.contains(range.commonAncestorContainer)) {
      setSelectedPhrase(null);
      return;
    }

    const cleanText = cleanSelectionPhrase(selection.toString());
    if (!cleanText || cleanText.length < 2) {
      setSelectedPhrase(null);
      return;
    }

    const words = cleanText.split(/\s+/);
    if (words.length < 1 || words.length > MAX_SELECTION_WORDS) {
      setSelectedPhrase(null);
      return;
    }

    const rect = range.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      setSelectedPhrase(null);
      return;
    }

    setSelectedPhrase({
      text: cleanText,
      contextSentence: extractSentenceContext(range),
      rect,
    });
  }, [containerRef]);

  const handleTextSelection = useCallback(() => {
    setTimeout(evaluateSelection, 10);
  }, [evaluateSelection]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;

    const handleSelectionChange = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(evaluateSelection, SELECTION_CHANGE_DEBOUNCE_MS);
    };

    const handleDocumentMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-selection-popover='true']")) return;
      setSelectedPhrase(null);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedPhrase(null);
      }
    };

    document.addEventListener("selectionchange", handleSelectionChange);
    document.addEventListener("mousedown", handleDocumentMouseDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      if (timer) clearTimeout(timer);
      document.removeEventListener("selectionchange", handleSelectionChange);
      document.removeEventListener("mousedown", handleDocumentMouseDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [evaluateSelection]);

  return {
    selectedPhrase,
    setSelectedPhrase,
    handleTextSelection,
  };
}
