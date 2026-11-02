"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ContextParagraph, VocabularyItem } from "@/types/vocabulary";
import {
  ContextArticleDetailDto,
  CreateContextArticlePayload,
  PartOfSpeech,
} from "@/types/context-article";
import { useCreateContextArticle, useUpdateContextArticle } from "./useContextArticles";
import { flattenParagraphsToSentences } from "@/lib/sentence-splitter";
import {
  uploadPendingBlobAudios,
  uploadPendingBlobVocabularyAudios,
  bulkSynthesizeParagraphsAudio,
  bulkSynthesizeVocabularyAudio,
} from "@/lib/context-article-helpers";
import { isGuid } from "@/lib/text-cleaning";
import { ArticleGeneralInfoState } from "@/app/(admin)/admin/context-articles/components/general-info/ArticleGeneralInfoStep";

interface UseContextArticleSubmitParams {
  initialData?: ContextArticleDetailDto;
  isEdit?: boolean;
  generalInfo: ArticleGeneralInfoState;
  paragraphs: ContextParagraph[];
  setParagraphs: React.Dispatch<React.SetStateAction<ContextParagraph[]>>;
  vocabularyList: VocabularyItem[];
  setVocabularyList: React.Dispatch<React.SetStateAction<VocabularyItem[]>>;
  totalWords: number;
  setActiveTab: (tab: string) => void;
}

export function useContextArticleSubmit({
  initialData,
  isEdit = false,
  generalInfo,
  paragraphs,
  setParagraphs,
  vocabularyList,
  setVocabularyList,
  totalWords,
  setActiveTab,
}: UseContextArticleSubmitParams) {
  const router = useRouter();
  const createMutation = useCreateContextArticle();
  const updateMutation = useUpdateContextArticle();
  const [isUploadingAudio, setIsUploadingAudio] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isGeneratingMissingAudio, setIsGeneratingMissingAudio] = useState(false);
  const [missingAudioProgressText, setMissingAudioProgressText] = useState("");

  const isSubmitting =
    createMutation.isPending || updateMutation.isPending || isUploadingAudio || isGeneratingMissingAudio;

  const missingSentenceCount = useMemo(
    () =>
      paragraphs.reduce(
        (acc, p) =>
          acc +
          (p.sentences?.filter((s) => !s.audioUrl && (s.englishText || "").trim()).length || 0),
        0
      ),
    [paragraphs]
  );

  const missingVocabCount = useMemo(
    () =>
      vocabularyList.filter(
        (v) => !v.exampleAudioUrl && !v.audioUrl && (v.example || "").trim()
      ).length,
    [vocabularyList]
  );

  const validate = (): boolean => {
    if (!generalInfo.topicId) {
      toast.error("Vui lòng chọn một chủ đề cho bài đọc!");
      setActiveTab("general");
      return false;
    }
    if (!generalInfo.titleEn.trim() || !generalInfo.titleVi.trim()) {
      toast.error("Vui lòng điền đầy đủ tiêu đề song ngữ!");
      setActiveTab("general");
      return false;
    }
    if (paragraphs.length === 0) {
      toast.error("Bài đọc phải có ít nhất 1 đoạn văn!");
      setActiveTab("paragraphs");
      return false;
    }
    if (generalInfo.readTimeMinutes < 1 || generalInfo.readTimeMinutes > 120) {
      toast.error("Thời lượng đọc ước tính phải từ 1 đến 120 phút!");
      setActiveTab("general");
      return false;
    }
    return true;
  };

  const uploadAudiosIfPending = async (
    currentParas: ContextParagraph[],
    currentVocabs: VocabularyItem[]
  ) => {
    let updatedParas = currentParas;
    let updatedVocabs = currentVocabs;

    const hasParaBlob = currentParas.some((p) =>
      p.sentences?.some((s) => s.audioUrl?.startsWith("blob:"))
    );
    if (hasParaBlob) {
      const toastId = toast.loading("Đang tải audio đoạn văn lên Cloudflare R2...");
      try {
        updatedParas = await uploadPendingBlobAudios(currentParas);
        setParagraphs(updatedParas);
      } finally {
        toast.dismiss(toastId);
      }
    }

    const hasVocabBlob = currentVocabs.some(
      (v) => (v.exampleAudioUrl || v.audioUrl)?.startsWith("blob:")
    );
    if (hasVocabBlob) {
      const toastId = toast.loading("Đang tải audio câu ví dụ lên Cloudflare R2...");
      try {
        updatedVocabs = await uploadPendingBlobVocabularyAudios(currentVocabs);
        setVocabularyList(updatedVocabs);
      } finally {
        toast.dismiss(toastId);
      }
    }

    return { updatedParas, updatedVocabs };
  };

  const executeSave = async (
    parasToSave: ContextParagraph[],
    vocabsToSave: VocabularyItem[]
  ) => {
    try {
      setIsUploadingAudio(true);
      const { updatedParas, updatedVocabs } = await uploadAudiosIfPending(
        parasToSave,
        vocabsToSave
      );
      setIsUploadingAudio(false);

      const sentences = flattenParagraphsToSentences(updatedParas);
      const payload: CreateContextArticlePayload = {
        topicId: generalInfo.topicId,
        slug: generalInfo.slug || null,
        titleEn: generalInfo.titleEn.trim(),
        titleVi: generalInfo.titleVi.trim(),
        level: generalInfo.level,
        readTimeMinutes: generalInfo.readTimeMinutes,
        wordCount: totalWords,
        summary: generalInfo.summary,
        vocabularyIds: updatedVocabs
          .map((v) => v.id)
          .filter((id): id is string => isGuid(id)),
        vocabularies: updatedVocabs
          .filter((v) => Boolean(v.word && v.word.trim()))
          .map((v) => ({
            word: v.word.trim(),
            phonetic: v.phonetic?.trim() || null,
            partOfSpeech: v.partOfSpeech as PartOfSpeech,
            cefrLevel: v.cefrLevel,
            vietnameseMeaning: v.vietnameseMeaning.trim(),
            englishDefinition: v.englishDefinition?.trim() || null,
            example: v.example?.trim() || null,
            exampleVi: v.exampleVi?.trim() || null,
            collocations: v.collocations || [],
            mnemonic: v.mnemonic?.trim() || null,
            exampleAudioUrl: v.exampleAudioUrl || v.audioUrl || null,
            audioUrl: v.exampleAudioUrl || v.audioUrl || null,
          })),
        isPublished: generalInfo.isPublished,
        sentences,
      };

      if (isEdit && initialData?.id) {
        const updated = await updateMutation.mutateAsync({
          id: initialData.id,
          payload,
        });
        router.push(`/admin/context-articles/${updated.id}`);
      } else {
        const created = await createMutation.mutateAsync(payload);
        router.push(`/admin/context-articles/${created.id}`);
      }
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error?.message || "Lưu bài đọc thất bại. Vui lòng thử lại!");
    } finally {
      setIsUploadingAudio(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (missingSentenceCount > 0 || missingVocabCount > 0) {
      setIsConfirmModalOpen(true);
      return;
    }

    await executeSave(paragraphs, vocabularyList);
  };

  const handleSaveWithoutAudio = async () => {
    setIsConfirmModalOpen(false);
    await executeSave(paragraphs, vocabularyList);
  };

  const handleAutoGenerateAndSave = async () => {
    setIsGeneratingMissingAudio(true);
    let currParas = paragraphs;
    let currVocabs = vocabularyList;

    try {
      if (missingSentenceCount > 0) {
        setMissingAudioProgressText(`Đang sinh audio đoạn văn (${missingSentenceCount} câu)...`);
        const res = await bulkSynthesizeParagraphsAudio(currParas, {
          onlyMissing: true,
          concurrency: 3,
          onProgress: (done, total) => {
            setMissingAudioProgressText(`Đang sinh audio đoạn văn (${done}/${total})...`);
          },
        });
        currParas = res.paragraphs;
        setParagraphs(currParas);
      }

      if (missingVocabCount > 0) {
        setMissingAudioProgressText(`Đang sinh audio câu ví dụ (${missingVocabCount} từ)...`);
        const res = await bulkSynthesizeVocabularyAudio(currVocabs, {
          onlyMissing: true,
          concurrency: 3,
          onProgress: (done, total) => {
            setMissingAudioProgressText(`Đang sinh audio câu ví dụ (${done}/${total})...`);
          },
        });
        currVocabs = res.vocabularyList;
        setVocabularyList(currVocabs);
      }

      setMissingAudioProgressText("Đang tải tệp âm thanh lên Cloudflare R2...");
      await executeSave(currParas, currVocabs);
      setIsConfirmModalOpen(false);
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error?.message || "Có lỗi trong quá trình tự động sinh audio.");
    } finally {
      setIsGeneratingMissingAudio(false);
      setMissingAudioProgressText("");
    }
  };

  return {
    isSubmitting,
    handleSubmit,
    isConfirmModalOpen,
    setIsConfirmModalOpen,
    missingSentenceCount,
    missingVocabCount,
    isGeneratingMissingAudio,
    missingAudioProgressText,
    handleAutoGenerateAndSave,
    handleSaveWithoutAudio,
  };
}
