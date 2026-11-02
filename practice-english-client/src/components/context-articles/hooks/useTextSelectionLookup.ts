"use client";

import { useState, useEffect } from "react";
import { cleanSelectionPhrase } from "@/lib/text-cleaning";

export function useTextSelectionLookup() {
  const [selectedPhrase, setSelectedPhrase] = useState<{
    text: string;
    rect: DOMRect;
  } | null>(null);

  const handleTextSelection = () => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) {
      setSelectedPhrase(null);
      return;
    }

    const rawText = selection.toString();
    const cleanText = cleanSelectionPhrase(rawText);

    if (!cleanText || cleanText.length < 2) {
      setSelectedPhrase(null);
      return;
    }

    const words = cleanText.split(/\s+/);
    if (words.length < 2 || words.length > 8) {
      setSelectedPhrase(null);
      return;
    }

    try {
      if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setSelectedPhrase({
            text: cleanText,
            rect,
          });
        }
      }
    } catch {
      setSelectedPhrase(null);
    }
  };

  useEffect(() => {
    const handleDocumentMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("[data-selection-popover]")) return;
      setSelectedPhrase(null);
    };
    document.addEventListener("mousedown", handleDocumentMouseDown);
    return () => document.removeEventListener("mousedown", handleDocumentMouseDown);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && selectedPhrase) {
        setSelectedPhrase(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedPhrase]);

  return {
    selectedPhrase,
    setSelectedPhrase,
    handleTextSelection,
  };
}
