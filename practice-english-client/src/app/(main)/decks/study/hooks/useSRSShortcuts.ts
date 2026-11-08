"use client";

import { useEffect } from "react";
import { SrsRating } from "@/types/deck";

interface UseSRSShortcutsOptions {
  isFlipped: boolean;
  isFinished: boolean;
  onFlip: () => void;
  onRate: (rating: SrsRating) => void;
  onReplayAudio: () => void;
  isReviewMode?: boolean;
}

export function useSRSShortcuts({
  isFlipped,
  isFinished,
  onFlip,
  onRate,
  onReplayAudio,
  isReviewMode = false,
}: UseSRSShortcutsOptions) {
  useEffect(() => {
    if (isFinished) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Bỏ qua khi người dùng đang nhập vào input/textarea
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        onFlip();
        return;
      }

      if (e.key.toLowerCase() === "r") {
        e.preventDefault();
        onReplayAudio();
        return;
      }

      if (isFlipped) {
        if (isReviewMode) {
          if (e.key === "1") {
            e.preventDefault();
            onRate(SrsRating.Again);
          } else if (e.key === "2") {
            e.preventDefault();
            onRate(SrsRating.Good);
          }
          return;
        }

        if (e.key === "1") {
          e.preventDefault();
          onRate(SrsRating.Again);
        } else if (e.key === "2") {
          e.preventDefault();
          onRate(SrsRating.Hard);
        } else if (e.key === "3") {
          e.preventDefault();
          onRate(SrsRating.Good);
        } else if (e.key === "4") {
          e.preventDefault();
          onRate(SrsRating.Easy);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFlipped, isFinished, onFlip, onRate, onReplayAudio, isReviewMode]);
}

