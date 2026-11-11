"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { VocabularyItem, PartOfSpeech, CefrLevel } from "@/types/vocabulary";
import {
  ArticleDetailDto,
  ArticleParagraph,
  CreateArticlePayload,
  SentenceVocabInputPayload,
} from "@/types/article";
import { useCreateArticle, useUpdateArticle } from "@/hooks/useArticles";
import { articleService } from "@/services/article-service";
import { flattenParagraphsToSentences } from "@/lib/sentence-splitter";
import { isGuid } from "@/lib/text-cleaning";
import { toTrimmedString, toOptionalString } from "@/lib/utils";
import { ArticleGeneralInfoState } from "@/app/(admin)/admin/articles/components/form/ArticleGeneralInfoStep";

function mapVocabToPayload(
  v: VocabularyItem | SentenceVocabInputPayload,
  fallbackExample?: string,
  fallbackExampleVi?: string
): SentenceVocabInputPayload {
  const exampleAudioUrl = "exampleAudioUrl" in v ? v.exampleAudioUrl : undefined;
  return {
    id: isGuid(v.id) ? v.id : undefined,
    word: toTrimmedString(v.word),
    phonetic: toOptionalString(v.phonetic),
    partOfSpeech: (v.partOfSpeech as PartOfSpeech) || PartOfSpeech.Noun,
    cefrLevel: v.cefrLevel || CefrLevel.B1,
    vietnameseMeaning: toTrimmedString(v.vietnameseMeaning),
    englishDefinition: toOptionalString(v.englishDefinition),
    example: toOptionalString(v.example) || fallbackExample || null,
    exampleVi: toOptionalString(v.exampleVi) || fallbackExampleVi || null,
    collocations: v.collocations || [],
    mnemonic: toOptionalString(v.mnemonic),
    audioUrl: exampleAudioUrl || v.audioUrl || null,
  };
}

interface UseArticleSubmitParams {
  initialData?: ArticleDetailDto;
  isEdit?: boolean;
  generalInfo: ArticleGeneralInfoState;
  paragraphs: ArticleParagraph[];
  setActiveTab: (tab: string) => void;
}

export function useArticleSubmit({
  initialData,
  isEdit = false,
  generalInfo,
  paragraphs,
  setActiveTab,
}: UseArticleSubmitParams) {
  const router = useRouter();
  const createMutation = useCreateArticle();
  const updateMutation = useUpdateArticle();
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isGeneratingMissingAudio, setIsGeneratingMissingAudio] = useState(false);
  const [missingAudioProgressText, setMissingAudioProgressText] = useState("");

  const isSubmitting =
    createMutation.isPending || updateMutation.isPending || isGeneratingMissingAudio;

  const missingSentenceCount = useMemo(
    () =>
      paragraphs.reduce(
        (acc, p) =>
          acc +
          (p.sentences || []).filter(
            (s) => !s.audioUrl && Boolean((s.englishText || "").trim())
          ).length,
        0
      ),
    [paragraphs]
  );

  const missingVocabCount = useMemo(
    () =>
      paragraphs
        .flatMap((p) => p.sentences || [])
        .flatMap((s) => s.vocabularies || [])
        .filter(
          (v) =>
            Boolean((v.example || "").trim()) &&
            !v.exampleAudioUrl &&
            !v.audioUrl
        ).length,
    [paragraphs]
  );

  const totalMissingAudios = missingSentenceCount + missingVocabCount;

  const validateBeforeSubmit = (): boolean => {
    if (!generalInfo.topicId) {
      toast.error("Vui lòng chọn chủ đề cho bài học!");
      setActiveTab("general");
      return false;
    }
    if (!generalInfo.titleEn || !generalInfo.titleEn.trim()) {
      toast.error("Vui lòng nhập tiêu đề tiếng Anh!");
      setActiveTab("general");
      requestAnimationFrame(() => document.getElementById("article-title-en")?.focus());
      return false;
    }
    if (!generalInfo.titleVi || !generalInfo.titleVi.trim()) {
      toast.error("Vui lòng nhập tiêu đề tiếng Việt!");
      setActiveTab("general");
      requestAnimationFrame(() => document.getElementById("article-title-vi")?.focus());
      return false;
    }
    if (paragraphs.length === 0) {
      toast.error("Bài học cần ít nhất một đoạn văn!");
      setActiveTab("paragraphs");
      return false;
    }
    const allSentences = paragraphs.flatMap((p) => p.sentences || []);
    if (allSentences.length === 0) {
      toast.error("Bài học cần ít nhất một câu văn!");
      setActiveTab("paragraphs");
      return false;
    }
    const hasEmptySentence = allSentences.some(
      (s) => !s.englishText.trim() || !s.vietnameseText.trim()
    );
    if (hasEmptySentence) {
      toast.error("Một số câu còn thiếu nội dung tiếng Anh hoặc tiếng Việt!");
      setActiveTab("paragraphs");
      return false;
    }
    const invalidVocab = allSentences
      .flatMap((s) => s.vocabularies || [])
      .some((v) => !v.word.trim() || !v.vietnameseMeaning.trim());
    if (invalidVocab) {
      toast.error("Một số từ vựng trong danh sách còn thiếu Từ hoặc Nghĩa tiếng Việt!");
      setActiveTab("vocabularies");
      return false;
    }
    return true;
  };

  const handleAutoGenerateMissingAudio = async () => {
    try {
      setIsGeneratingMissingAudio(true);
      setMissingAudioProgressText("Đang lưu bài học và khởi tạo tiến trình sinh âm thanh ngầm...");

      // 1. Lưu bài học trước để có ID chính thức
      const savedArticle = await executeSave(paragraphs, false);
      if (!savedArticle) return;

      // 2. Kích hoạt Background Job sinh âm thanh ngầm trên Backend
      try {
        await articleService.startAudioGenerationJob(savedArticle.id);
        toast.success(
          "Đã kích hoạt tiến trình sinh âm thanh chạy ngầm! Bạn có thể theo dõi tiến độ ở trang chi tiết."
        );
      } catch (jobErr: unknown) {
        console.warn("Không thể tự động kích hoạt job âm thanh:", jobErr);
        toast.info("Đã lưu bài học. Bạn có thể bấm 'Sinh âm thanh AI' bất kỳ lúc nào.");
      }

      setIsConfirmModalOpen(false);
      router.push(`/admin/articles/${savedArticle.id}`);
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error?.message || "Lỗi khi lưu bài học. Vui lòng thử lại!");
    } finally {
      setIsGeneratingMissingAudio(false);
      setMissingAudioProgressText("");
    }
  };

  const executeSave = async (
    parasToSave: ArticleParagraph[],
    shouldRedirect = true
  ): Promise<ArticleDetailDto | null> => {
    try {
      const sentences = flattenParagraphsToSentences(parasToSave);
      const payload: CreateArticlePayload = {
        topicId: generalInfo.topicId,
        type: generalInfo.type,
        slug: generalInfo.slug || undefined,
        titleEn: generalInfo.titleEn.trim(),
        titleVi: generalInfo.titleVi.trim(),
        level: generalInfo.level,
        fullEnglishText: sentences.map((s) => s.englishText).join(" "),
        fullVietnameseText: sentences.map((s) => s.vietnameseText).join(" "),
        readTimeMinutes: generalInfo.readTimeMinutes > 0 ? generalInfo.readTimeMinutes : undefined,
        isPublished: generalInfo.isPublished,
        promptHtml: generalInfo.promptHtml?.trim() || null,
        summary: generalInfo.summary?.trim() || null,
        sentences: sentences.map((s) => ({
          orderIndex: s.orderIndex,
          paragraphIndex: s.paragraphIndex,
          englishText: s.englishText,
          vietnameseText: s.vietnameseText,
          audioUrl: s.audioUrl || null,
          vocabularies: (s.vocabularies || [])
            .filter((v) => Boolean(v.word && v.word.trim()))
            .map((v) => mapVocabToPayload(v, s.englishText, s.vietnameseText)),
          grammarHints: s.grammarHints,
        })),
      };

      let result: ArticleDetailDto;
      if (isEdit && initialData?.id) {
        result = await updateMutation.mutateAsync({
          id: initialData.id,
          payload,
        });
      } else {
        result = await createMutation.mutateAsync(payload);
      }

      if (shouldRedirect) {
        router.push(`/admin/articles/${result.id}`);
      }
      return result;
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error?.message || "Lưu bài học thất bại. Vui lòng thử lại!");
      return null;
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e && typeof e.preventDefault === "function") {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!validateBeforeSubmit()) return;
    if (totalMissingAudios > 0) {
      setIsConfirmModalOpen(true);
      return;
    }
    await executeSave(paragraphs);
  };

  const handleConfirmSaveWithoutAudio = async () => {
    setIsConfirmModalOpen(false);
    await executeSave(paragraphs);
  };

  return {
    isSubmitting,
    isConfirmModalOpen,
    setIsConfirmModalOpen,
    isGeneratingMissingAudio,
    missingAudioProgressText,
    totalMissingAudios,
    missingSentenceCount,
    missingVocabCount,
    handleSubmit,
    handleConfirmSaveWithoutAudio,
    handleAutoGenerateMissingAudio,
  };
}
