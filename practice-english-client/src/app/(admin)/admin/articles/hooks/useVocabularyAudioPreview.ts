"use client";

import { useMemo } from "react";
import { toast } from "sonner";
import { VocabularyItem } from "@/types/vocabulary";
import { useAudioPreviewState } from "./useAudioPreviewState";

export function useVocabularyAudioPreview(
  vocabularyList: VocabularyItem[],
  onChange: (vocabularyList: VocabularyItem[]) => void
) {
  const {
    activePlayerId: activePlayerVocabId,
    generatingId: generatingVocabId,
    previewAudioMap,
    togglePlayer: handleTogglePlayer,
    removePreviewUrl,
    generatePreviewAudio,
  } = useAudioPreviewState();

  const totalExampleSentences = useMemo(
    () => vocabularyList.filter((v) => Boolean((v.example || "").trim())).length,
    [vocabularyList]
  );

  const audioCount = useMemo(
    () =>
      vocabularyList.filter(
        (v) => Boolean(v.exampleAudioUrl || v.audioUrl || previewAudioMap[v.id])
      ).length,
    [vocabularyList, previewAudioMap]
  );

  const handleGenerateSingleAudio = async (index: number) => {
    const target = vocabularyList[index];
    const text = (target?.example || "").trim();
    if (!target || !text) {
      toast.error("Từ vựng này chưa có nội dung câu ví dụ tiếng Anh.");
      return;
    }

    try {
      await generatePreviewAudio(target.id, text);
      toast.success(`Đã phát giọng đọc nghe thử cho câu ví dụ của từ "${target.word}"!`);
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error?.message || "Sinh audio thất bại, vui lòng thử lại.");
    }
  };

  const handleRemoveAudio = (index: number) => {
    const target = vocabularyList[index];
    if (target?.id) {
      removePreviewUrl(target.id);
    }

    const nextList = vocabularyList.map((v, idx) =>
      idx !== index ? v : { ...v, exampleAudioUrl: null, audioUrl: null }
    );
    onChange(nextList);
    toast.success("Đã gỡ audio câu ví dụ.");
  };

  return {
    activePlayerVocabId,
    generatingVocabId,
    previewAudioMap,
    totalExampleSentences,
    audioCount,
    handleTogglePlayer,
    handleGenerateSingleAudio,
    handleRemoveAudio,
  };
}
