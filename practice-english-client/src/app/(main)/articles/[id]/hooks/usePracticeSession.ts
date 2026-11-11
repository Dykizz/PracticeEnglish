"use client";

import { useState, useCallback, useRef, useEffect, useSyncExternalStore, useMemo } from "react";
import { SentenceEvaluationResult } from "@/types/practice";

const DRAFT_MAX_AGE_MS = 5 * 60 * 60 * 1000; // Hạn lưu bản nháp: 5 tiếng

const subscribeStorage = (callback: () => void) => {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
};

function readDraftFromStorage(key: string | undefined): string {
  if (!key || typeof window === "undefined") return "";
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return "";
    const parsed = JSON.parse(raw) as { updatedAt?: number };
    // Nếu bản nháp đã lưu quá 5 tiếng: coi như hết hạn và xóa bỏ
    if (parsed?.updatedAt && Date.now() - parsed.updatedAt > DRAFT_MAX_AGE_MS) {
      localStorage.removeItem(key);
      return "";
    }
    return raw;
  } catch {
    return "";
  }
}

export interface UsePracticeSessionProps<
  TSentence extends { id: string; orderIndex: number }
> {
  sentences: TSentence[];
  totalSentences: number;
  lastCompletedIndex?: number;
  isCompleted?: boolean;
  initialIndex?: number;
  sessionKey?: string;
  onProgressUpdate?: (orderIndex: number) => Promise<unknown> | void;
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
  initialIndex,
  sessionKey,
  onProgressUpdate,
  onEvaluate,
  onCompleteSession,
}: UsePracticeSessionProps<TSentence>) {
  // Đọc snapshot bản nháp từ localStorage qua useSyncExternalStore (Tránh Cascading Renders và Hydration Mismatch)
  const rawStorage = useSyncExternalStore(
    subscribeStorage,
    () => readDraftFromStorage(sessionKey),
    () => ""
  );

  const draft = useMemo(() => {
    if (!rawStorage) return null;
    try {
      const parsed = JSON.parse(rawStorage) as {
        savedIndex?: number;
        savedInput?: string;
        savedCompletedCount?: number;
        updatedAt?: number;
      };
      if (parsed && typeof parsed.savedIndex === "number") {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  }, [rawStorage]);

  const [userSelectedIndex, setUserSelectedIndex] = useState<number | null>(null);
  const [userEditedText, setUserEditedText] = useState<string | null>(null);
  const [evaluationResult, setEvaluationResult] =
    useState<SentenceEvaluationResult | null>(null);
  const [sessionCompletedCount, setSessionCompletedCount] = useState<number>(0);
  const [showCompletionModal, setShowCompletionModal] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const isDirtyRef = useRef<boolean>(false);
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Mặc định câu: URL params > Bản nháp đã lưu > Câu 1 nếu đã xong > Câu tiếp theo chưa làm
  const defaultIndex =
    initialIndex && initialIndex > 0 && initialIndex <= totalSentences
      ? initialIndex
      : !initialIndex && draft?.savedIndex && draft.savedIndex > 0 && draft.savedIndex <= totalSentences
      ? draft.savedIndex
      : isCompleted
      ? 1
      : Math.min((lastCompletedIndex ?? 0) + 1, totalSentences > 0 ? totalSentences : 1);

  const currentIndex = userSelectedIndex ?? defaultIndex;
  const completedCount = Math.max(
    lastCompletedIndex ?? 0,
    sessionCompletedCount,
    draft?.savedCompletedCount ?? 0
  );

  // Nội dung gõ: Ưu tiên người dùng đang gõ, nếu chưa gõ thì lấy từ bản nháp
  const inputText = userEditedText !== null ? userEditedText : (draft?.savedInput ?? "");

  const currentSentence =
    sentences.find((s) => s.orderIndex === currentIndex) || sentences[0];

  // Helper lưu bản nháp vào localStorage
  const saveDraftToStorage = useCallback(
    (textToSave: string, currentIdx: number, doneCount: number) => {
      if (!sessionKey || typeof window === "undefined") return;

      try {
        const draftData = {
          savedIndex: currentIdx,
          savedInput: textToSave,
          savedCompletedCount: doneCount,
          updatedAt: Date.now(),
        };
        localStorage.setItem(sessionKey, JSON.stringify(draftData));
        isDirtyRef.current = false;
      } catch {
        // QuotaExceeded hoặc Private mode
      }
    },
    [sessionKey]
  );

  // Dọn dẹp timer khi component unmount
  useEffect(() => {
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, []);

  // Xử lý thay đổi input kèm auto-save (debounce 5s tính từ lần gõ cuối cùng)
  const handleInputChange = useCallback(
    (newText: string) => {
      setUserEditedText(newText);
      isDirtyRef.current = true;

      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }

      // Hẹn giờ 5s kể từ lần gõ phím cuối (chuẩn debounce)
      autoSaveTimerRef.current = setTimeout(() => {
        if (isDirtyRef.current) {
          saveDraftToStorage(newText, currentIndex, completedCount);
          isDirtyRef.current = false;
        }
      }, 5000);
    },
    [currentIndex, completedCount, saveDraftToStorage]
  );

  const handleSelectSentence = useCallback(
    (targetIndex: number) => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
      setUserSelectedIndex(targetIndex);
      setUserEditedText("");
      setEvaluationResult(null);
      isDirtyRef.current = false;
      saveDraftToStorage("", targetIndex, completedCount);
    },
    [completedCount, saveDraftToStorage]
  );

  const handleSubmit = useCallback(async () => {
    if (!inputText.trim() || !currentSentence || isSubmitting) return;

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    try {
      setIsSubmitting(true);
      const res = await onEvaluate(currentSentence.id, inputText.trim());
      setEvaluationResult(res);

      if (res.isAcceptable || res.score >= 60) {
        const nextDone = Math.max(completedCount, currentIndex);
        setSessionCompletedCount(nextDone);
        saveDraftToStorage(inputText, currentIndex, nextDone);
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
    saveDraftToStorage,
  ]);

  const handleRetry = useCallback(() => {
    setUserEditedText("");
    setEvaluationResult(null);
    isDirtyRef.current = false;
    saveDraftToStorage("", currentIndex, completedCount);
  }, [currentIndex, completedCount, saveDraftToStorage]);

  const handleNext = useCallback(() => {
    const nextDone = Math.max(completedCount, currentIndex);
    setSessionCompletedCount(nextDone);

    // Đồng bộ lên backend API
    onProgressUpdate?.(currentIndex);

    if (currentIndex < totalSentences) {
      handleSelectSentence(currentIndex + 1);
      saveDraftToStorage("", currentIndex + 1, nextDone);
    } else {
      // Đã hoàn thành toàn bộ bài: xóa cache bản nháp
      if (sessionKey && typeof window !== "undefined") {
        try {
          localStorage.removeItem(sessionKey);
        } catch {}
      }
      setShowCompletionModal(true);
      onCompleteSession?.();
    }
  }, [
    currentIndex,
    totalSentences,
    completedCount,
    handleSelectSentence,
    onCompleteSession,
    onProgressUpdate,
    saveDraftToStorage,
    sessionKey,
  ]);

  const handleRestart = useCallback(() => {
    setShowCompletionModal(false);
    handleSelectSentence(1);
  }, [handleSelectSentence]);

  return {
    currentIndex,
    currentSentence,
    inputText,
    setInputText: handleInputChange,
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
