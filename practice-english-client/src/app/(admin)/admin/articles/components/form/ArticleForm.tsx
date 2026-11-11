"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, BookmarkCheck, Layers, Eye, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VocabularyItem, PartOfSpeech, CefrLevel } from "@/types/vocabulary";
import {
  ArticleLevel,
  ArticleDetailDto,
  ArticleType,
  ArticleParagraph,
  ArticleSentenceDto,
  GeneratedArticleResultDto,
} from "@/types/article";
import { groupSentencesIntoParagraphs } from "@/lib/sentence-splitter";
import { generateClientUuid } from "@/lib/vocabulary-json-helpers";
import { countWords } from "@/lib/utils";
import { useArticleSubmit } from "../../hooks/useArticleSubmit";
import { ArticleGeneralInfoStep, ArticleGeneralInfoState } from "./ArticleGeneralInfoStep";
import { ParagraphsEditorStep } from "./paragraphs-editor/ParagraphsEditorStep";
import { VocabulariesEditorStep } from "./vocabularies-editor/VocabulariesEditorStep";
import { ArticlePreviewTab } from "./ArticlePreviewTab";
import { ArticleFormHeader } from "./ArticleFormHeader";
import { MissingAudioConfirmModal } from "./MissingAudioConfirmModal";
import { ImportArticleJsonModal } from "./ImportArticleJsonModal";
import { AiGenerateArticleModal } from "./AiGenerateArticleModal";
import { ParsedArticleResult } from "@/lib/article-json-helpers";
import { toast } from "sonner";

interface ArticleFormProps {
  initialData?: ArticleDetailDto;
  isEdit?: boolean;
}

export function ArticleForm({ initialData, isEdit = false }: ArticleFormProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("general");
  const [isImportJsonModalOpen, setIsImportJsonModalOpen] = useState(false);
  const [isAiGenerateModalOpen, setIsAiGenerateModalOpen] = useState(false);

  const [generalInfo, setGeneralInfo] = useState<ArticleGeneralInfoState>({
    topicId: initialData?.topicId || "",
    topicName: initialData?.topicName || "",
    type: initialData?.type || ArticleType.Reading,
    slug: initialData?.slug || "",
    titleEn: initialData?.titleEn || "",
    titleVi: initialData?.titleVi || "",
    level: initialData?.level || ArticleLevel.Intermediate,
    readTimeMinutes: initialData?.readTimeMinutes ?? 0,
    promptHtml: initialData?.promptHtml || "",
    summary: initialData?.summary || "",
    isPublished: initialData?.isPublished ?? true,
  });

  const [paragraphs, setParagraphs] = useState<ArticleParagraph[]>(() => {
    if (initialData?.sentences && initialData.sentences.length > 0) {
      return groupSentencesIntoParagraphs(initialData.sentences);
    }
    return [];
  });

  // SSOT: Tổng hợp danh sách từ vựng trực tiếp từ từng câu trong paragraphs
  const vocabularyList = useMemo<VocabularyItem[]>(() => {
    return paragraphs.flatMap((p) =>
      (p.sentences || []).flatMap((s) => s.vocabularies || [])
    );
  }, [paragraphs]);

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
    handleAutoGenerateMissingAudio,
    handleConfirmSaveWithoutAudio,
  } = useArticleSubmit({
    initialData,
    isEdit,
    generalInfo,
    paragraphs,
    setActiveTab,
  });

  const handleGeneralInfoChange = <K extends keyof ArticleGeneralInfoState>(
    field: K,
    value: ArticleGeneralInfoState[K]
  ) => {
    setGeneralInfo((prev) => ({ ...prev, [field]: value }));
  };

  const handleApplyArticleJson = (data: ParsedArticleResult) => {
    setGeneralInfo((prev) => ({
      ...prev,
      type: data.generalInfo.type,
      level: data.generalInfo.level,
      slug: data.generalInfo.slug || prev.slug,
      titleEn: data.generalInfo.titleEn,
      titleVi: data.generalInfo.titleVi,
      promptHtml: data.generalInfo.promptHtml || prev.promptHtml,
      summary: data.generalInfo.summary || prev.summary,
      readTimeMinutes: data.generalInfo.readTimeMinutes || prev.readTimeMinutes,
      isPublished: data.generalInfo.isPublished,
      topicId: prev.topicId,
      topicName: prev.topicName,
    }));

    if (data.paragraphs && data.paragraphs.length > 0) {
      setParagraphs(data.paragraphs);
    }

    toast.success(
      `Đã nạp bài học thành công: ${data.paragraphs.length} đoạn, ${data.paragraphs.reduce(
        (acc, p) => acc + (p.sentences?.length || 0),
        0
      )} câu, ${data.vocabularies.length} từ vựng!`
    );
  };

  const handleApplyAiGenerated = (data: GeneratedArticleResultDto, topicName?: string) => {
    const mappedSentences: ArticleSentenceDto[] = (data.sentences || []).map((s, sIdx) => ({
      id: generateClientUuid(),
      orderIndex: s.orderIndex ?? sIdx + 1,
      paragraphIndex: s.paragraphIndex > 0 ? s.paragraphIndex : 1,
      englishText: s.englishText || "",
      vietnameseText: s.vietnameseText || "",
      audioUrl: s.audioUrl || null,
      grammarHints: s.grammarHints || [],
      vocabularies: (s.vocabularies || []).map((v) => ({
        id: v.id || generateClientUuid(),
        word: v.word || "",
        phonetic: v.phonetic || null,
        partOfSpeech: v.partOfSpeech || PartOfSpeech.Noun,
        cefrLevel: v.cefrLevel || CefrLevel.B1,
        vietnameseMeaning: v.vietnameseMeaning || "",
        englishDefinition: v.englishDefinition || null,
        example: v.example || s.englishText || "",
        exampleVi: v.exampleVi || s.vietnameseText || "",
        collocations: v.collocations || [],
        mnemonic: v.mnemonic || null,
        exampleAudioUrl: v.audioUrl || null,
        audioUrl: v.audioUrl || null,
      })),
    }));

    const groupedParagraphs = groupSentencesIntoParagraphs(mappedSentences);
    const totalVocabs = mappedSentences.reduce(
      (acc, s) => acc + (s.vocabularies?.length || 0),
      0
    );

    setGeneralInfo((prev) => ({
      ...prev,
      topicId: data.topicId || prev.topicId,
      topicName: topicName || prev.topicName,
      type: data.type || prev.type,
      level: data.level || prev.level,
      titleEn: data.titleEn || "",
      titleVi: data.titleVi || "",
      promptHtml: data.promptHtml || "",
    }));

    setParagraphs(groupedParagraphs);

    toast.success(
      `AI đã biên soạn xong: ${groupedParagraphs.length} đoạn, ${mappedSentences.length} câu, ${totalVocabs} từ vựng!`
    );
  };

  const totalSentences = useMemo(() => {
    return paragraphs.reduce((acc, p) => acc + (p.sentences?.length || 0), 0);
  }, [paragraphs]);

  const isGeneralMissing =
    !generalInfo.topicId ||
    !(generalInfo.titleEn || "").trim() ||
    !(generalInfo.titleVi || "").trim();
  const isParagraphsMissing =
    totalSentences === 0 ||
    paragraphs.some((p) =>
      (p.sentences || []).some(
        (s) => !(s.englishText || "").trim() || !(s.vietnameseText || "").trim()
      )
    );
  const isVocabInvalid = vocabularyList.some(
    (v) => !(v.word || "").trim() || !(v.vietnameseMeaning || "").trim()
  );

  const previewArticle = useMemo(() => ({
    id: initialData?.id || "preview-id",
    ...generalInfo,
    topicName: generalInfo.topicName,
    readTimeMinutes: generalInfo.readTimeMinutes,
    wordCount: totalWords,
    totalSentences,
    totalVocabularies: vocabularyList.length,
    isPublished: generalInfo.isPublished,
    createdAt: initialData?.createdAt,
    paragraphs,
    vocabularies: vocabularyList,
  }), [initialData, generalInfo, totalWords, totalSentences, paragraphs, vocabularyList]);

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-7xl mx-auto pb-20">
      <ArticleFormHeader
        isEdit={isEdit}
        isSubmitting={isSubmitting}
        initialDataId={initialData?.id}
        initialTitleEn={initialData?.titleEn}
        onCancel={() => router.back()}
        onOpenImportJson={() => setIsImportJsonModalOpen(true)}
        onOpenGenerateAi={() => setIsAiGenerateModalOpen(true)}
      />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-2 sm:grid-cols-4 w-full bg-muted/70 border border-border/60 rounded-2xl shadow-xs h-auto p-1.5 gap-1.5">
          <TabsTrigger
            value="general"
            className="gap-1.5 text-xs sm:text-sm font-semibold rounded-xl h-10 transition-all cursor-pointer"
          >
            <Layers className="size-4" />
            <span>1. Thông tin</span>
            {isGeneralMissing && (
              <span className="size-2 rounded-full bg-amber-500 shrink-0" title="Còn thông tin bắt buộc chưa điền" />
            )}
          </TabsTrigger>
          <TabsTrigger
            value="paragraphs"
            className="gap-1.5 text-xs sm:text-sm font-semibold rounded-xl h-10 transition-all cursor-pointer"
          >
            <BookOpen className="size-4" />
            <span>2. Đoạn văn ({paragraphs.length})</span>
            {isParagraphsMissing && (
              <span className="size-2 rounded-full bg-amber-500 shrink-0" title="Cần hoàn thiện các câu song ngữ" />
            )}
          </TabsTrigger>
          <TabsTrigger
            value="vocabularies"
            className="gap-1.5 text-xs sm:text-sm font-semibold rounded-xl h-10 transition-all cursor-pointer"
          >
            <BookmarkCheck className="size-4" />
            <span>3. Từ vựng ({vocabularyList.length})</span>
            {isVocabInvalid && (
              <span className="size-2 rounded-full bg-destructive shrink-0" title="Có từ vựng thiếu thông tin" />
            )}
          </TabsTrigger>
          <TabsTrigger
            value="preview"
            className="gap-1.5 text-xs sm:text-sm font-semibold rounded-xl h-10 transition-all cursor-pointer"
          >
            <Eye className="size-4" />
            <span>4. Xem trước</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="outline-hidden m-0">
          <ArticleGeneralInfoStep
            data={generalInfo}
            onChange={handleGeneralInfoChange}
          />
        </TabsContent>

        <TabsContent value="paragraphs" className="outline-hidden m-0">
          <ParagraphsEditorStep
            paragraphs={paragraphs}
            onChange={setParagraphs}
          />
        </TabsContent>

        <TabsContent value="vocabularies" className="outline-hidden m-0">
          <VocabulariesEditorStep
            paragraphs={paragraphs}
            onChangeParagraphs={setParagraphs}
          />
        </TabsContent>

        <TabsContent value="preview" className="outline-hidden m-0">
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
        onAutoGenerateAndSave={handleAutoGenerateMissingAudio}
        onSaveWithoutAudio={handleConfirmSaveWithoutAudio}
      />

      <ImportArticleJsonModal
        isOpen={isImportJsonModalOpen}
        onOpenChange={setIsImportJsonModalOpen}
        onApply={handleApplyArticleJson}
      />

      <AiGenerateArticleModal
        isOpen={isAiGenerateModalOpen}
        onOpenChange={setIsAiGenerateModalOpen}
        defaultTopicId={generalInfo.topicId}
        defaultType={generalInfo.type}
        defaultLevel={generalInfo.level}
        onApply={handleApplyAiGenerated}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
        <div className="text-xs sm:text-sm text-muted-foreground font-medium">
          <span className="font-semibold text-foreground">{paragraphs.length}</span> đoạn •{" "}
          <span className="font-semibold text-foreground">{totalSentences}</span> câu •{" "}
          <span className="font-semibold text-foreground">{vocabularyList.length}</span> từ vựng •{" "}
          <span className="font-semibold text-foreground">~{totalWords}</span> từ
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => router.back()}
            className="rounded-xl h-9 px-4 cursor-pointer text-xs sm:text-sm font-semibold"
          >
            Hủy
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            size="sm"
            className="rounded-xl h-9 px-5 cursor-pointer bg-primary text-primary-foreground font-semibold flex items-center gap-2 shadow-xs text-xs sm:text-sm"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Đang lưu...</span>
              </>
            ) : (
              <>
                <Save className="size-4" />
                <span>{isEdit ? "Cập nhật bài học" : "Lưu bài học mới"}</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
