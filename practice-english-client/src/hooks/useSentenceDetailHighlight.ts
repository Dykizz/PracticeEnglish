import { useState, useRef, useEffect, useCallback } from "react";

export interface UseSentenceDetailHighlightOptions {
  cardIdPrefix?: string;
  durationMs?: number;
}

export function useSentenceDetailHighlight({
  cardIdPrefix = "sentence-card-",
  durationMs = 2000,
}: UseSentenceDetailHighlightOptions = {}) {
  const [highlightedOrder, setHighlightedOrder] = useState<number | null>(null);
  const highlightTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const handleScrollToSentence = useCallback(
    (orderIndex: number) => {
      setHighlightedOrder(orderIndex);

      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current);
      }

      const card = document.getElementById(`${cardIdPrefix}${orderIndex}`);
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
      }

      highlightTimerRef.current = setTimeout(() => {
        setHighlightedOrder(null);
      }, durationMs);
    },
    [cardIdPrefix, durationMs]
  );

  return {
    highlightedOrder,
    handleScrollToSentence,
  };
}
