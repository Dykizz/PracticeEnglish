"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { ContextParagraph } from "@/types/vocabulary";
import { synthesizeSingleAudio } from "@/lib/audio-batch-synthesizer";
import { bulkSynthesizeParagraphsAudio } from "@/lib/context-article-helpers";

export function useParagraphsAudio(
  paragraphs: ContextParagraph[],
  onChange: (paragraphs: ContextParagraph[]) => void
) {
  // ID câu văn đang mở thanh AudioPlayer inline (giống activeAudioIndex bên Speaking Practice)
  const [activePlayerSentenceId, setActivePlayerSentenceId] = useState<string | null>(null);
  const [generatingSentenceId, setGeneratingSentenceId] = useState<string | null>(null);
  const [isGeneratingBulkAudio, setIsGeneratingBulkAudio] = useState(false);
  const [bulkProgressText, setBulkProgressText] = useState("");

  const totalSentences = useMemo(
    () => paragraphs.reduce((acc, p) => acc + (p.sentences?.length || 0), 0),
    [paragraphs]
  );

  const audioCount = useMemo(
    () =>
      paragraphs.reduce(
        (acc, p) =>
          acc +
          (p.sentences?.filter((s) => Boolean(s.audioUrl)).length || 0),
        0
      ),
    [paragraphs]
  );

  // Mở/Đóng thanh AudioPlayer inline cho một câu
  const handleTogglePlayer = (sentenceId: string) => {
    setActivePlayerSentenceId((prev) => (prev === sentenceId ? null : sentenceId));
  };

  // Sinh giọng đọc Kokoro AI cho riêng 1 câu
  const handleGenerateSingleSentenceAudio = async (pIndex: number, sIndex: number) => {
    const targetSentence = paragraphs[pIndex]?.sentences?.[sIndex];
    const text = (targetSentence?.englishText || "").trim();
    if (!targetSentence || !text) {
      toast.error("Câu này chưa có nội dung tiếng Anh.");
      return;
    }

    try {
      setGeneratingSentenceId(targetSentence.id);
      const blobUrl = await synthesizeSingleAudio(text);

      const nextParagraphs = paragraphs.map((p, pIdx) => {
        if (pIdx !== pIndex) return p;
        return {
          ...p,
          sentences: (p.sentences || []).map((s, sIdx) => {
            if (sIdx !== sIndex) return s;
            return { ...s, audioUrl: blobUrl };
          }),
        };
      });

      onChange(nextParagraphs);
      // Mở luôn thanh player để Admin nghe thử ngay
      setActivePlayerSentenceId(targetSentence.id);
      toast.success(`Đã sinh xong giọng đọc AI cho câu #${sIndex + 1}!`);
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error?.message || "Không thể sinh audio cho câu này.");
    } finally {
      setGeneratingSentenceId(null);
    }
  };

  // Sinh giọng đọc Kokoro AI hàng loạt cho các câu
  const handleBulkGenerateAudio = async () => {
    if (totalSentences === 0) {
      toast.error("Bài đọc chưa có câu nào để sinh giọng đọc.");
      return;
    }

    setIsGeneratingBulkAudio(true);
    setBulkProgressText("Đang bắt đầu...");

    try {
      const { paragraphs: updated, successCount, failedCount } =
        await bulkSynthesizeParagraphsAudio(paragraphs, {
          concurrency: 3,
          onProgress: (done, total) => {
            setBulkProgressText(`${done}/${total}`);
          },
        });

      onChange(updated);

      if (failedCount === 0) {
        toast.success(`Đã sinh thành công giọng đọc AI cho toàn bộ ${successCount} câu! `);
      } else {
        toast.warning(
          `Đã sinh xong: ${successCount} câu thành công, ${failedCount} câu thất bại (có thể thử lại riêng từng câu).`
        );
      }
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error?.message || "Có lỗi xảy ra khi sinh giọng đọc hàng loạt.");
    } finally {
      setIsGeneratingBulkAudio(false);
      setBulkProgressText("");
    }
  };

  return {
    activePlayerSentenceId,
    generatingSentenceId,
    isGeneratingBulkAudio,
    bulkProgressText,
    totalSentences,
    audioCount,
    handleTogglePlayer,
    handleGenerateSingleSentenceAudio,
    handleBulkGenerateAudio,
  };
}
