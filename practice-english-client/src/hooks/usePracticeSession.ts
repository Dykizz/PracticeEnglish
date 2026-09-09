"use client";

import { useState, useCallback } from "react";
import { SentenceEvaluationResult } from "@/types/practice";

export interface UsePracticeSessionProps<
  TSentence extends { id: string; orderIndex: number }
> {
  sentences: TSentence[];
  totalSentences: number;
  lastCompletedIndex?: number;
  isCompleted?: boolean;
  onEvaluate: (
    sentenceId: string,
    userTranslation: string
  ) => Promise<SentenceEvaluationResult>;
  onCompleteSession?: () => void;
}

export function usePracticeSession<
  TSentence extends { id: string; orderIndex: number }
>({
  sentences,
  totalSentences,
  lastCompletedIndex = 0,
  isCompleted = false,
  onEvaluate,
  onCompleteSession,
}: UsePracticeSessionProps<TSentence>) {
  const [userSelectedIndex, setUserSelectedIndex] = useState<number | null>(null);
  const [inputText, setInputText] = useState<string>("");
  const [evaluationResult, setEvaluationResult] =
    useState<SentenceEvaluationResult | null>(null);
  const [sessionCompletedCount, setSessionCompletedCount] = useState<number>(0);
  const [showCompletionModal, setShowCompletionModal] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Mặc định câu 1 nếu đã hoàn thành (luyện lại), hoặc câu kế tiếp chưa làm
  const defaultIndex = isCompleted
    ? 1
    : Math.min((lastCompletedIndex ?? 0) + 1, totalSentences > 0 ? totalSentences : 1);

  const currentIndex = userSelectedIndex ?? defaultIndex;

  const completedCount = Math.max(lastCompletedIndex, sessionCompletedCount);

  const currentSentence =
    sentences.find((s) => s.orderIndex === currentIndex) || sentences[0];

  const handleSelectSentence = useCallback((targetIndex: number) => {
    setUserSelectedIndex(targetIndex);
    setInputText("");
    setEvaluationResult(null);
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!inputText.trim() || !currentSentence || isSubmitting) return;

    try {
      setIsSubmitting(true);
      const res = await onEvaluate(currentSentence.id, inputText.trim());
      setEvaluationResult(res);

      if (res.isAcceptable || res.score >= 60) {
        const nextDone = Math.max(completedCount, currentIndex);
        setSessionCompletedCount(nextDone);
      }
    } catch {
      // Lỗi đã được xử lý hoặc toast ở onError của mutation
    } finally {
      setIsSubmitting(false);
    }
  }, [
    inputText,
    currentSentence,
    isSubmitting,
    onEvaluate,
    completedCount,
    currentIndex,
  ]);

  const handleRetry = useCallback(() => {
    setInputText("");
    setEvaluationResult(null);
  }, []);

  const handleNext = useCallback(() => {
    if (currentIndex < totalSentences) {
      handleSelectSentence(currentIndex + 1);
    } else {
      setShowCompletionModal(true);
      onCompleteSession?.();
    }
  }, [currentIndex, totalSentences, handleSelectSentence, onCompleteSession]);

  const handleRestart = useCallback(() => {
    setShowCompletionModal(false);
    handleSelectSentence(1);
  }, [handleSelectSentence]);

  return {
    currentIndex,
    currentSentence,
    inputText,
    setInputText,
    evaluationResult,
    isSubmitting,
    completedCount,
    showCompletionModal,
    setShowCompletionModal,
    handleSelectSentence,
    handleSubmit,
    handleRetry,
    handleNext,
    handleRestart,
  };
}
