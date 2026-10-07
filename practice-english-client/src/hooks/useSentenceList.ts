import { useState, useRef, useEffect, useCallback } from "react";

export interface UseSentenceListOptions<T extends { orderIndex: number }> {
  sentences: T[];
  onChange: (
    updater: T[] | ((prev: T[]) => T[])
  ) => void;
  cardIdPrefix?: string;
}

export function useSentenceList<T extends { orderIndex: number }>({
  sentences,
  onChange,
  cardIdPrefix = "sentence-card-",
}: UseSentenceListOptions<T>) {
  const [activeOrderIndex, setActiveOrderIndex] = useState<number | null>(() =>
    sentences.length > 0 ? 1 : null
  );
  const [highlightedOrderIndex, setHighlightedOrderIndex] = useState<number | null>(null);
  const highlightTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const handleSelectSentence = useCallback(
    (orderIndex: number) => {
      setActiveOrderIndex(orderIndex);
      setHighlightedOrderIndex(orderIndex);

      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current);
      }

      const card = document.getElementById(`${cardIdPrefix}${orderIndex}`);
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
      }

      highlightTimerRef.current = setTimeout(() => {
        setHighlightedOrderIndex(null);
      }, 2000);
    },
    [cardIdPrefix]
  );

  const handleAddSentence = useCallback(
    (newSentenceFactory: (nextOrder: number) => T) => {
      const nextOrder = sentences.length + 1;
      const newSentence = newSentenceFactory(nextOrder);

      onChange((prev) => [
        ...prev,
        { ...newSentence, orderIndex: prev.length + 1 },
      ]);

      setTimeout(() => {
        handleSelectSentence(nextOrder);
      }, 100);
    },
    [sentences.length, onChange, handleSelectSentence]
  );

  const handleUpdateSentence = useCallback(
    (index: number, updated: T | ((prev: T) => T)) => {
      onChange((prev) =>
        prev.map((s, i) => {
          if (i !== index) return s;
          return typeof updated === "function"
            ? (updated as (prev: T) => T)(s)
            : updated;
        })
      );
    },
    [onChange]
  );

  const handleMoveSentence = useCallback(
    (index: number, direction: "up" | "down") => {
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      onChange((prev) => {
        if (targetIndex < 0 || targetIndex >= prev.length) return prev;
        const copy = [...prev];
        const temp = copy[index];
        copy[index] = copy[targetIndex];
        copy[targetIndex] = temp;
        return copy.map((s, i) => ({ ...s, orderIndex: i + 1 }));
      });
      handleSelectSentence(targetIndex + 1);
    },
    [onChange, handleSelectSentence]
  );

  const handleDeleteSentence = useCallback(
    (index: number) => {
      const deletedOrder = index + 1;
      onChange((prev) =>
        prev.filter((_, i) => i !== index).map((s, i) => ({ ...s, orderIndex: i + 1 }))
      );

      setActiveOrderIndex((prev) => {
        if (prev === null) return null;
        if (prev === deletedOrder) {
          const nextActive = Math.min(deletedOrder, Math.max(0, sentences.length - 1));
          return nextActive > 0 ? nextActive : null;
        }
        if (deletedOrder < prev) {
          return prev - 1;
        }
        return prev;
      });
    },
    [onChange, sentences.length]
  );

  return {
    activeOrderIndex,
    setActiveOrderIndex,
    highlightedOrderIndex,
    handleSelectSentence,
    handleAddSentence,
    handleUpdateSentence,
    handleMoveSentence,
    handleDeleteSentence,
  };
}
