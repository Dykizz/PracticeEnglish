"use client";

import { useEffect } from "react";
import { ToeicOptionChoice } from "@/types/toeic";

interface UseToeicShortcutsProps {
  currentQuestionNumber: number;
  onSelectAnswer: (questionNum: number, choice: ToeicOptionChoice) => void;
  onToggleFlag: (questionNum: number) => void;
  onNext: () => void;
  onPrev: () => void;
  enabled?: boolean;
}

export function useToeicShortcuts({
  currentQuestionNumber,
  onSelectAnswer,
  onToggleFlag,
  onNext,
  onPrev,
  enabled = true,
}: UseToeicShortcutsProps) {
  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Không kích hoạt phím tắt khi người dùng đang gõ trong ô nhập liệu hoặc đang mở dialog
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable ||
        document.querySelector('[role="dialog"]')
      ) {
        return;
      }

      const key = e.key.toUpperCase();

      if (key === "A" || key === "1") {
        e.preventDefault();
        onSelectAnswer(currentQuestionNumber, ToeicOptionChoice.A);
      } else if (key === "B" || key === "2") {
        e.preventDefault();
        onSelectAnswer(currentQuestionNumber, ToeicOptionChoice.B);
      } else if (key === "C" || key === "3") {
        e.preventDefault();
        onSelectAnswer(currentQuestionNumber, ToeicOptionChoice.C);
      } else if (key === "D" || key === "4") {
        e.preventDefault();
        onSelectAnswer(currentQuestionNumber, ToeicOptionChoice.D);
      } else if (key === "F") {
        e.preventDefault();
        onToggleFlag(currentQuestionNumber);
      } else if (key === "J" || e.key === "ArrowRight") {
        e.preventDefault();
        onNext();
      } else if (key === "K" || e.key === "ArrowLeft") {
        e.preventDefault();
        onPrev();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    currentQuestionNumber,
    onSelectAnswer,
    onToggleFlag,
    onNext,
    onPrev,
    enabled,
  ]);
}

