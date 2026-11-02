"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { VocabularyItem } from "@/types/vocabulary";
import { synthesizeSingleAudio } from "@/lib/audio-batch-synthesizer";
import { bulkSynthesizeVocabularyAudio } from "@/lib/context-article-helpers";

export function useVocabularyAudio(
  vocabularyList: VocabularyItem[],
  onChange: (vocabularyList: VocabularyItem[]) => void
) {
  const [activePlayerVocabId, setActivePlayerVocabId] = useState<string | null>(null);
  const [generatingVocabId, setGeneratingVocabId] = useState<string | null>(null);
  const [isGeneratingBulkAudio, setIsGeneratingBulkAudio] = useState(false);
  const [bulkProgressText, setBulkProgressText] = useState("");

  const totalExampleSentences = useMemo(
    () => vocabularyList.filter((v) => Boolean((v.example || "").trim())).length,
    [vocabularyList]
  );

  const audioCount = useMemo(
    () =>
      vocabularyList.filter((v) => Boolean(v.exampleAudioUrl || v.audioUrl)).length,
    [vocabularyList]
  );

  // Mở/Đóng thanh AudioPlayer inline cho một từ vựng
  const handleTogglePlayer = (vocabId: string) => {
    setActivePlayerVocabId((prev) => (prev === vocabId ? null : vocabId));
  };

  // Sinh giọng đọc Kokoro AI cho câu ví dụ của 1 từ vựng
  const handleGenerateSingleAudio = async (index: number) => {
    const target = vocabularyList[index];
    const text = (target?.example || "").trim();
    if (!target || !text) {
      toast.error("Từ vựng này chưa có nội dung câu ví dụ tiếng Anh.");
      return;
    }

    try {
      setGeneratingVocabId(target.id);
      const blobUrl = await synthesizeSingleAudio(text);

      const nextList = vocabularyList.map((v, idx) => {
        if (idx !== index) return v;
        return { ...v, exampleAudioUrl: blobUrl, audioUrl: blobUrl };
      });
      onChange(nextList);
      toast.success(`Đã sinh audio AI cho câu ví dụ của từ "${target.word}"!`);
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error?.message || "Sinh audio thất bại, vui lòng thử lại.");
    } finally {
      setGeneratingVocabId(null);
    }
  };

  // Gỡ audio của câu ví dụ
  const handleRemoveAudio = (index: number) => {
    const nextList = vocabularyList.map((v, idx) => {
      if (idx !== index) return v;
      return { ...v, exampleAudioUrl: null, audioUrl: null };
    });
    onChange(nextList);
    toast.success("Đã gỡ audio câu ví dụ.");
  };

  // Sinh audio câu ví dụ hàng loạt
  const handleBulkGenerateAudio = async () => {
    if (totalExampleSentences === 0) {
      toast.warning("Chưa có từ vựng nào có câu ví dụ tiếng Anh để sinh audio.");
      return;
    }

    setIsGeneratingBulkAudio(true);
    setBulkProgressText("Đang khởi tạo tiến trình sinh audio...");

    try {
      const { vocabularyList: nextList, successCount, failedCount } =
        await bulkSynthesizeVocabularyAudio(vocabularyList, {
          onlyMissing: true,
          concurrency: 3,
          onProgress: (done, total) => {
            setBulkProgressText(`Đang sinh audio... (${done}/${total})`);
          },
        });

      onChange(nextList);

      if (successCount === 0 && failedCount === 0) {
        toast.info("Tất cả câu ví dụ của từ vựng đều đã có audio.");
      } else if (failedCount === 0) {
        toast.success(`Đã sinh thành công ${successCount} audio câu ví dụ từ vựng! `);
      } else {
        toast.warning(
          `Đã hoàn thành sinh audio: ${successCount} thành công, ${failedCount} thất bại.`
        );
      }
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error?.message || "Có lỗi xảy ra khi sinh audio hàng loạt.");
    } finally {
      setIsGeneratingBulkAudio(false);
      setBulkProgressText("");
    }
  };

  return {
    activePlayerVocabId,
    generatingVocabId,
    isGeneratingBulkAudio,
    bulkProgressText,
    totalExampleSentences,
    audioCount,
    handleTogglePlayer,
    handleGenerateSingleAudio,
    handleRemoveAudio,
    handleBulkGenerateAudio,
  };
}

