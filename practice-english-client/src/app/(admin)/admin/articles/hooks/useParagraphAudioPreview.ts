"use client";

import { useMemo } from "react";
import { toast } from "sonner";
import { ArticleParagraph } from "@/types/article";
import { useAudioPreviewState } from "./useAudioPreviewState";

export function useParagraphAudioPreview(paragraphs: ArticleParagraph[]) {
  const {
    activePlayerId: activePlayerSentenceId,
    generatingId: generatingSentenceId,
    previewAudioMap,
    togglePlayer: handleTogglePlayer,
    generatePreviewAudio,
  } = useAudioPreviewState();

  const totalSentences = useMemo(
    () => paragraphs.reduce((acc, p) => acc + (p.sentences?.length || 0), 0),
    [paragraphs]
  );

  const audioCount = useMemo(
    () =>
      paragraphs.reduce(
        (acc, p) =>
          acc +
          (p.sentences?.filter((s) => Boolean(s.audioUrl || previewAudioMap[s.id])).length || 0),
        0
      ),
    [paragraphs, previewAudioMap]
  );

  const handleGenerateSingleSentenceAudio = async (pIndex: number, sIndex: number) => {
    const targetSentence = paragraphs[pIndex]?.sentences?.[sIndex];
    const text = (targetSentence?.englishText || "").trim();
    if (!targetSentence || !text) {
      toast.error("Câu này chưa có nội dung tiếng Anh.");
      return;
    }

    try {
      await generatePreviewAudio(targetSentence.id, text);
      toast.success(`Đã phát giọng đọc nghe thử cho câu #${sIndex + 1}!`);
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error?.message || "Không thể sinh audio cho câu này.");
    }
  };

  return {
    activePlayerSentenceId,
    generatingSentenceId,
    previewAudioMap,
    totalSentences,
    audioCount,
    handleTogglePlayer,
    handleGenerateSingleSentenceAudio,
  };
}
