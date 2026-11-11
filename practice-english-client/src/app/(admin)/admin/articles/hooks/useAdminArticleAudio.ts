"use client";

import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArticleDetailDto } from "@/types/article";
import { AudioJobTargetType } from "@/types/audio-job";
import { articleService } from "@/services/article-service";
import { useAudioJob } from "@/hooks/useAudioJob";
import { ARTICLES_KEY } from "@/hooks/useArticles";

export function useAdminArticleAudio(articleId: string, article?: ArticleDetailDto | null) {
  const queryClient = useQueryClient();

  const {
    job: audioJob,
    isRunning: isGeneratingBulkAudio,
    cancelJob: handleCancelBulkAudio,
    isCancelling,
    refresh: refreshAudioJob,
  } = useAudioJob(AudioJobTargetType.Article, articleId, {
    onProgress: () => {
      queryClient.invalidateQueries({ queryKey: [...ARTICLES_KEY, "detail", articleId] });
    },
    onCompleted: () => {
      queryClient.invalidateQueries({ queryKey: [...ARTICLES_KEY, "detail", articleId] });
      queryClient.invalidateQueries({ queryKey: ARTICLES_KEY });
    },
    onCancelled: () => {
      queryClient.invalidateQueries({ queryKey: [...ARTICLES_KEY, "detail", articleId] });
    },
  });

  const sentences = article?.sentences ?? [];
  const vocabularies = article?.vocabularies ?? [];

  const totalSentences = sentences.length;
  const sentenceAudioCount = sentences.filter((s) => Boolean(s.audioUrl)).length;
  const vocabExampleCount = vocabularies.filter((v) => Boolean(v.example?.trim())).length;
  const vocabAudioCount = vocabularies.filter(
    (v) => Boolean(v.example?.trim() && (v.audioUrl || v.exampleAudioUrl))
  ).length;

  const totalAudioTargets = totalSentences + vocabExampleCount;
  const currentAudioTargets = sentenceAudioCount + vocabAudioCount;
  const isAllAudioGenerated = totalAudioTargets > 0 && currentAudioTargets >= totalAudioTargets;

  const handleBulkGenerateAudio = useCallback(async () => {
    if (!articleId) return;
    try {
      const res = await articleService.startAudioGenerationJob(articleId);
      toast.success(
        `Đã đưa ${res.total} mục âm thanh bài đọc vào hàng đợi xử lý ngầm! Bạn có thể thoải mái rời trang.`
      );
      refreshAudioJob();
    } catch (err: unknown) {
      console.warn("Không thể khởi tạo tiến trình sinh audio:", err);
    }
  }, [articleId, refreshAudioJob]);

  return {
    audioJob,
    isGeneratingBulkAudio,
    handleCancelBulkAudio,
    isCancelling,
    sentenceAudioCount,
    totalSentences,
    vocabAudioCount,
    vocabExampleCount,
    totalAudioTargets,
    currentAudioTargets,
    isAllAudioGenerated,
    handleBulkGenerateAudio,
  };
}

