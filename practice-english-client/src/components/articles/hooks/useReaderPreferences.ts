"use client";

import { useState, useEffect, useCallback } from "react";
import { BilingualMode } from "@/types/article";

export type ReaderFontSize = "sm" | "base" | "lg";

const READER_PREFS_STORAGE_KEY = "article_reader_prefs_v1";
const FONT_SIZE_ORDER: readonly ReaderFontSize[] = ["sm", "base", "lg"];

interface StoredReaderPrefs {
  fontSize?: ReaderFontSize;
  bilingualMode?: BilingualMode;
}

function readStoredPrefs(): StoredReaderPrefs {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(READER_PREFS_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as StoredReaderPrefs;
  } catch {
    return {};
  }
}

export function useReaderPreferences() {
  const [fontSize, setFontSize] = useState<ReaderFontSize>(() => {
    const saved = readStoredPrefs().fontSize;
    return saved && FONT_SIZE_ORDER.includes(saved) ? saved : "base";
  });

  const [bilingualMode, setBilingualMode] = useState<BilingualMode>(() => {
    const saved = readStoredPrefs().bilingualMode;
    return saved === "english-only" || saved === "bilingual"
      ? saved
      : "bilingual";
  });

  const [isVocabDrawerOpen, setIsVocabDrawerOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(
        READER_PREFS_STORAGE_KEY,
        JSON.stringify({ fontSize, bilingualMode })
      );
    } catch {
      // Bỏ qua lỗi quota localStorage
    }
  }, [fontSize, bilingualMode]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isVocabDrawerOpen) {
        setIsVocabDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isVocabDrawerOpen]);

  const stepFontSize = useCallback((delta: -1 | 1) => {
    setFontSize((prev) => {
      const idx = FONT_SIZE_ORDER.indexOf(prev);
      const nextIdx = Math.min(
        FONT_SIZE_ORDER.length - 1,
        Math.max(0, idx + delta)
      );
      return FONT_SIZE_ORDER[nextIdx];
    });
  }, []);

  const fontSizeClass = {
    sm: "text-sm leading-relaxed",
    base: "text-base leading-relaxed sm:leading-7",
    lg: "text-lg leading-relaxed sm:leading-8",
  }[fontSize];

  return {
    fontSize,
    canDecreaseFont: fontSize !== "sm",
    canIncreaseFont: fontSize !== "lg",
    stepFontSize,
    bilingualMode,
    setBilingualMode,
    isVocabDrawerOpen,
    setIsVocabDrawerOpen,
    fontSizeClass,
  };
}
