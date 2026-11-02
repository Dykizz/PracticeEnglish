"use client";

import { use, useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil, BookMarked, ExternalLink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LevelBadge } from "@/components/common/LevelBadge";
import { useContextArticleDetail } from "@/hooks/useContextArticles";
import { groupSentencesIntoParagraphs } from "@/lib/sentence-splitter";
import { useArticleDetailAudio } from "./hooks/useArticleDetailAudio";
import { ArticleBilingualSection } from "./components/ArticleBilingualSection";
import { ArticleVocabularySection } from "./components/ArticleVocabularySection";

interface AdminContextArticleDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function AdminContextArticleDetailPage({
  params,
}: AdminContextArticleDetailPageProps) {
  const { id } = use(params);
  const { data: article, isPending: isLoading } = useContextArticleDetail(id);

  const {
    playingSentenceId,
    playingWordId,
    handlePlaySentence,
    handlePlayWord,
  } = useArticleDetailAudio();

  const sentences = article?.sentences;
  const paragraphs = useMemo(
    () => (sentences ? groupSentencesIntoParagraphs(sentences) : []),
    [sentences]
  );

  const totalSentences = article?.sentences?.length || 0;
  const wordCount = article?.wordCount || 0;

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
          render={<Link href="/admin/context-articles" />}
          variant="outline"
          size="sm"
          className="gap-2 rounded-xl text-sm"
        >
          <ArrowLeft className="size-4" />
          <span>Quay lại danh sách bài đọc</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      <AdminPageHeader
        backHref="/admin/context-articles"
        backLabel="Quay lại danh sách bài đọc"
        title={article.titleEn}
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
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-xs font-semibold">
              {article.topicName || "Chung"}
            </Badge>
            <LevelBadge level={article.level} />
            <Badge variant="secondary" className="text-xs font-medium">~{wordCount} từ tiếng Anh</Badge>
            <Badge variant="secondary" className="text-xs font-medium">{article.readTimeMinutes} phút đọc</Badge>
          </div>
        }
        actions={
          <div className="flex items-center gap-2">
            <Button
              render={<Link href={`/context-articles/${article.slug || article.id}`} target="_blank" />}
              variant="outline"
              size="sm"
              className="rounded-xl h-10 px-3.5 gap-2 cursor-pointer text-xs sm:text-sm font-semibold"
              title="Mở giao diện người học để trải nghiệm thực tế"
            >
              <ExternalLink className="size-4 text-primary" />
              <span className="hidden sm:inline">Xem ở trang Học viên</span>
            </Button>

            <Button
              render={<Link href={`/admin/context-articles/${article.id}/edit`} />}
              size="sm"
              className="rounded-xl h-10 px-4 gap-2 cursor-pointer bg-primary text-primary-foreground font-semibold text-xs sm:text-sm shadow-xs"
            >
              <Pencil className="size-4" />
              <span>Chỉnh sửa bài đọc</span>
            </Button>
          </div>
        }
      />

      <Tabs defaultValue="bilingual" className="space-y-5">
        <TabsList className="h-11 p-1 bg-muted/70 rounded-2xl border border-border/70 flex flex-wrap gap-1">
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
            <span>Từ vựng mục tiêu ({article.vocabularies?.length || 0})</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bilingual">
          <ArticleBilingualSection
            paragraphs={paragraphs}
            playingSentenceId={playingSentenceId}
            onPlaySentence={handlePlaySentence}
          />
        </TabsContent>

        <TabsContent value="vocabularies">
          <ArticleVocabularySection
            vocabularyList={article.vocabularies}
            playingWordId={playingWordId}
            onPlayWord={handlePlayWord}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
