"use client";

import { useState, useCallback, useEffect } from "react";

export function useToeicDeckSaver() {
  const [savedVocabIds, setSavedVocabIds] = useState<Set<string>>(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("toeic_saved_vocab_ids");
        if (stored) return new Set(JSON.parse(stored));
      } catch {
        return new Set<string>();
      }
    }
    return new Set<string>();
  });

  const [isVocabDrawerOpen, setIsVocabDrawerOpen] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(
        "toeic_saved_vocab_ids",
        JSON.stringify(Array.from(savedVocabIds))
      );
    } catch {
      // Bỏ qua lỗi quota localStorage
    }
  }, [savedVocabIds]);

  const markSavedIds = useCallback((ids: string[]) => {
    if (ids.length === 0) return;
    setSavedVocabIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.add(id));
      return next;
    });
  }, []);

  const isSaved = useCallback(
    (vocabId: string) => savedVocabIds.has(vocabId),
    [savedVocabIds]
  );

  return {
    isSaved,
    markSavedIds,
    isVocabDrawerOpen,
    setIsVocabDrawerOpen,
  };
}

