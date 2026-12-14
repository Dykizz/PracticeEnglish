"use client";

import { use, useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil, BookMarked, ExternalLink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LevelBadge } from "@/components/common/LevelBadge";
import { ArticleTypeBadge } from "@/components/articles/ArticleTypeBadge";
import { useArticleDetail } from "@/hooks/useArticles";
import { groupSentencesIntoParagraphs } from "@/lib/sentence-splitter";
import { useArticleDetailAudio } from "./hooks/useArticleDetailAudio";
import { useAdminArticleAudio } from "../hooks/useAdminArticleAudio";
import { ArticleAudioProgressCard } from "./components/ArticleAudioProgressCard";
import { ArticleBilingualSection } from "./components/ArticleBilingualSection";
import { ArticleVocabularySection } from "./components/ArticleVocabularySection";
import { ArticleGrammarSection } from "./components/ArticleGrammarSection";

interface AdminArticleDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function AdminArticleDetailPage({
  params,
}: AdminArticleDetailPageProps) {
  const { id } = use(params);
  const { data: article, isPending: isLoading } = useArticleDetail(id);

  const {
    playingSentenceId,
    playingWordId,
    playingExampleId,
    isPlayingAll,
    handlePlaySentence,
    handlePlayAllSentences,
    handlePlayWord,
    handlePlayExample,
  } = useArticleDetailAudio();

  const {
    audioJob,
    isGeneratingBulkAudio,
    handleCancelBulkAudio,
    isCancelling,
    sentenceAudioCount,
    vocabAudioCount,
    vocabExampleCount,
    totalAudioTargets,
    currentAudioTargets,
    isAllAudioGenerated,
    handleBulkGenerateAudio,
  } = useAdminArticleAudio(id, article);

  const sentences = article?.sentences;
  const paragraphs = useMemo(
    () => (sentences ? groupSentencesIntoParagraphs(sentences) : []),
    [sentences]
  );

  const totalSentences = article?.sentences?.length || 0;
  const wordCount = article?.wordCount || 0;
  const vocabularies = article?.vocabularies ?? [];

  const totalGrammarCount = useMemo(
    () => sentences?.reduce((acc, s) => acc + (s.grammarHints?.length || 0), 0) || 0,
    [sentences]
  );

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Đang tải thông tin bài đọc...</p>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <h2 className="text-lg font-bold text-foreground">Không tìm thấy bài đọc</h2>
        <p className="text-sm text-muted-foreground">
          Bài đọc có ID &ldquo;{id}&rdquo; không tồn tại hoặc đã bị gỡ.
        </p>
        <Button
          render={<Link href="/admin/articles" />}
          variant="outline"
          size="sm"
          className="gap-2 rounded-xl text-sm"
        >
          <ArrowLeft className="size-4" />
          <span>Quay lại danh sách bài học</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      <AdminPageHeader
        backHref="/admin/articles"
        backLabel="Quay lại danh sách bài học"
        title={article.titleEn || ""}
        description={
          <div className="space-y-1">
            <p className="text-sm md:text-base font-semibold text-foreground/80 italic">
              &ldquo;{article.titleVi}&rdquo;
            </p>
            {article.summary && (
              <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                {article.summary}
              </p>
            )}
          </div>
        }
        icon={BookMarked}
        badges={
          <div className="flex items-center gap-2.5 flex-wrap">
            <ArticleTypeBadge type={article.type} />
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-xs font-semibold rounded-lg">
              {article.topicName || "Chung"}
            </Badge>
            <LevelBadge level={article.level} className="rounded-lg" />
            <span className="text-xs text-muted-foreground font-medium">
              ~{wordCount} từ • {totalSentences} câu • {article.readTimeMinutes} phút đọc
              {totalGrammarCount > 0 && ` • ${totalGrammarCount} điểm ngữ pháp`}
            </span>
          </div>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <Button
              render={<Link href={`/articles/${article.slug || article.id}`} target="_blank" />}
              variant="outline"
              size="sm"
              className="flex-1 sm:flex-none rounded-xl h-10 px-3.5 gap-2 cursor-pointer text-xs sm:text-sm font-semibold"
              title="Mở giao diện người học để trải nghiệm thực tế"
            >
              <ExternalLink className="size-4 text-primary" />
              <span className="sm:hidden">Học viên</span>
              <span className="hidden sm:inline">Xem ở trang Học viên</span>
            </Button>

            <Button
              render={<Link href={`/admin/articles/${article.id}/edit`} />}
              size="sm"
              className="flex-1 sm:flex-none rounded-xl h-10 px-4 gap-2 cursor-pointer bg-primary text-primary-foreground font-semibold text-xs sm:text-sm shadow-xs"
            >
              <Pencil className="size-4" />
              <span>Chỉnh sửa bài đọc</span>
            </Button>
          </div>
        }
      />

      <ArticleAudioProgressCard
        isGeneratingBulkAudio={isGeneratingBulkAudio}
        audioJob={audioJob}
        onCancelBulkAudio={handleCancelBulkAudio}
        isCancelling={isCancelling}
        totalAudioTargets={totalAudioTargets}
        currentAudioTargets={currentAudioTargets}
        isAllAudioGenerated={isAllAudioGenerated}
        onBulkGenerateAudio={handleBulkGenerateAudio}
        sentenceAudioCount={sentenceAudioCount}
        totalSentences={totalSentences}
        vocabAudioCount={vocabAudioCount}
        vocabExampleCount={vocabExampleCount}
      />

      <Tabs defaultValue="bilingual" className="space-y-5">
        <TabsList className="h-auto min-h-11 w-full sm:w-fit p-1 bg-muted/70 rounded-2xl border border-border/70 flex flex-wrap gap-1">
          <TabsTrigger
            value="bilingual"
            className="rounded-xl text-xs sm:text-sm font-semibold gap-1.5 data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs cursor-pointer"
          >
            <span>Nội dung song ngữ ({totalSentences} câu)</span>
          </TabsTrigger>

          <TabsTrigger
            value="vocabularies"
            className="rounded-xl text-xs sm:text-sm font-semibold gap-1.5 data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs cursor-pointer"
          >
            <span>Từ vựng mục tiêu ({vocabularies.length})</span>
          </TabsTrigger>

          <TabsTrigger
            value="grammar"
            className="rounded-xl text-xs sm:text-sm font-semibold gap-1.5 data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-xs cursor-pointer"
          >
            <span>Điểm ngữ pháp ({totalGrammarCount})</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bilingual">
          <ArticleBilingualSection
            paragraphs={paragraphs}
            playingSentenceId={playingSentenceId}
            isPlayingAll={isPlayingAll}
            onPlaySentence={handlePlaySentence}
            onPlayAll={() => handlePlayAllSentences(sentences ?? [])}
          />
        </TabsContent>

        <TabsContent value="vocabularies">
          <ArticleVocabularySection
            vocabularyList={vocabularies}
            playingWordId={playingWordId}
            playingExampleId={playingExampleId}
            onPlayWord={handlePlayWord}
            onPlayExample={handlePlayExample}
          />
        </TabsContent>

        <TabsContent value="grammar">
          <ArticleGrammarSection
            sentences={sentences}
            playingSentenceId={playingSentenceId}
            onPlaySentence={handlePlaySentence}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
