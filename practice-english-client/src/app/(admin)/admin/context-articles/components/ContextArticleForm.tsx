"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, BookmarkCheck, Layers, Eye } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ContextParagraph, VocabularyItem } from "@/types/vocabulary";
import { ArticleLevel, ContextArticleDetailDto } from "@/types/context-article";
import { groupSentencesIntoParagraphs } from "@/lib/sentence-splitter";
import { countWords } from "@/lib/utils";
import { useContextArticleSubmit } from "@/hooks/useContextArticleSubmit";
import { ArticleGeneralInfoStep, ArticleGeneralInfoState } from "./general-info/ArticleGeneralInfoStep";
import { ParagraphsEditorStep } from "./paragraphs-editor/ParagraphsEditorStep";
import { VocabulariesEditorStep } from "./vocabularies-editor/VocabulariesEditorStep";
import { ArticlePreviewTab } from "./preview/ArticlePreviewTab";
import { ContextArticleFormHeader } from "./ContextArticleFormHeader";
import { MissingAudioConfirmModal } from "./MissingAudioConfirmModal";

interface ContextArticleFormProps {
  initialData?: ContextArticleDetailDto;
  isEdit?: boolean;
}

export function ContextArticleForm({ initialData, isEdit = false }: ContextArticleFormProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("general");

  const [generalInfo, setGeneralInfo] = useState<ArticleGeneralInfoState>({
    topicId: initialData?.topicId || "",
    topicName: initialData?.topicName || "",
    slug: initialData?.slug || "",
    titleEn: initialData?.titleEn || "",
    titleVi: initialData?.titleVi || "",
    level: initialData?.level || ArticleLevel.Intermediate,
    readTimeMinutes: initialData?.readTimeMinutes ?? 3,
    summary: initialData?.summary || "",
    isPublished: initialData?.isPublished ?? true,
  });

  const [paragraphs, setParagraphs] = useState<ContextParagraph[]>(() => {
    if (initialData?.sentences && initialData.sentences.length > 0) {
      return groupSentencesIntoParagraphs(initialData.sentences);
    }
    return [];
  });

  const [vocabularyList, setVocabularyList] = useState<VocabularyItem[]>(
    initialData?.vocabularies || []
  );

  const totalWords = useMemo(() => {
    return paragraphs.reduce((acc, p) => acc + countWords(p.englishText), 0);
  }, [paragraphs]);

  const {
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
  } = useContextArticleSubmit({
    initialData,
    isEdit,
    generalInfo,
    paragraphs,
    setParagraphs,
    vocabularyList,
    setVocabularyList,
    totalWords,
    setActiveTab,
  });

  const handleGeneralInfoChange = <K extends keyof ArticleGeneralInfoState>(
    field: K,
    value: ArticleGeneralInfoState[K]
  ) => {
    setGeneralInfo((prev) => ({ ...prev, [field]: value }));
  };

  const previewArticle = useMemo(() => ({
    id: initialData?.id || "preview-id",
    ...generalInfo,
    topicName: generalInfo.topicName,
    topicSlug: initialData?.topicSlug || "",
    readTimeMinutes: generalInfo.readTimeMinutes,
    wordCount: totalWords,
    totalSentences: paragraphs.reduce((acc, p) => acc + (p.sentences?.length || 0), 0),
    totalVocabularies: vocabularyList.length,
    isPublished: generalInfo.isPublished,
    createdAt: initialData?.createdAt || new Date().toISOString(),
    paragraphs,
    vocabularies: vocabularyList,
    vocabularyIds: vocabularyList.map((v) => v.id),
  }), [initialData, generalInfo, totalWords, paragraphs, vocabularyList]);

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-7xl mx-auto pb-16">
      <ContextArticleFormHeader
        isEdit={isEdit}
        isSubmitting={isSubmitting}
        initialDataId={initialData?.id}
        initialTitleEn={initialData?.titleEn}
        onCancel={() => router.back()}
      />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-2 sm:grid-cols-4 w-full bg-muted/70 border border-border/60 rounded-2xl shadow-xs h-auto p-1.5 gap-1.5">
          <TabsTrigger
            value="general"
            className="gap-1.5 text-xs sm:text-sm font-semibold rounded-xl h-10 transition-all cursor-pointer"
          >
            <Layers className="size-4" />
            <span>1. Thông tin</span>
          </TabsTrigger>
          <TabsTrigger
            value="paragraphs"
            className="gap-1.5 text-xs sm:text-sm font-semibold rounded-xl h-10 transition-all cursor-pointer"
          >
            <BookOpen className="size-4" />
            <span>2. Đoạn & Câu ({paragraphs.length})</span>
          </TabsTrigger>
          <TabsTrigger
            value="vocabularies"
            className="gap-1.5 text-xs sm:text-sm font-semibold rounded-xl h-10 transition-all cursor-pointer"
          >
            <BookmarkCheck className="size-4" />
            <span>3. Từ vựng ({vocabularyList.length})</span>
          </TabsTrigger>
          <TabsTrigger
            value="preview"
            className="gap-1.5 text-xs sm:text-sm font-semibold rounded-xl h-10 transition-all cursor-pointer text-primary"
          >
            <Eye className="size-4" />
            <span>4. Xem trước</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" keepMounted className="mt-0 space-y-6">
          <ArticleGeneralInfoStep data={generalInfo} onChange={handleGeneralInfoChange} />
        </TabsContent>
        <TabsContent value="paragraphs" keepMounted className="mt-0 space-y-6">
          <ParagraphsEditorStep paragraphs={paragraphs} onChange={setParagraphs} />
        </TabsContent>
        <TabsContent value="vocabularies" keepMounted className="mt-0 space-y-6">
          <VocabulariesEditorStep vocabularyList={vocabularyList} onChange={setVocabularyList} />
        </TabsContent>
        <TabsContent value="preview" keepMounted className="mt-0 space-y-6">
          <ArticlePreviewTab article={previewArticle} />
        </TabsContent>
      </Tabs>

      <MissingAudioConfirmModal
        isOpen={isConfirmModalOpen}
        onOpenChange={setIsConfirmModalOpen}
        missingSentenceCount={missingSentenceCount}
        missingVocabCount={missingVocabCount}
        isProcessing={isGeneratingMissingAudio}
        progressText={missingAudioProgressText}
        onAutoGenerateAndSave={handleAutoGenerateAndSave}
        onSaveWithoutAudio={handleSaveWithoutAudio}
      />
    </form>
  );
}
