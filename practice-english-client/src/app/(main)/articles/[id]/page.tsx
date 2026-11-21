"use client";

import { useState, useMemo, use, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Loader2,
  BookOpen,
  PenTool,
  Lightbulb,
} from "lucide-react";
import { ArticleType, BilingualMode } from "@/types/article";
import {
  useArticleDetail,
  useEvaluateSentence,
  useEvaluateFullWriting,
  useUpdateSentenceProgress,
  ARTICLES_KEY,
} from "@/hooks/useArticles";
import { usePracticeSession } from "./hooks/usePracticeSession";
import { useAuthStore } from "@/store/use-auth-store";
import { useLoginModalStore } from "@/store/use-login-modal-store";
import { ArticleReader } from "@/components/articles/reader/ArticleReader";
import { InstantLookupPopover } from "@/components/articles/lookup/InstantLookupPopover";
import { DetailErrorState } from "@/components/common/DetailErrorState";
import { LevelBadge } from "@/components/common/LevelBadge";
import { Button } from "@/components/ui/button";
import { SentencePracticeWorkspace } from "@/components/practice/sentence-practice/SentencePracticeWorkspace";
import { SentenceProgressSelector } from "@/components/practice/SentenceProgressSelector";
import { FullWritingWorkspace } from "@/components/practice/full-writing/FullWritingWorkspace";
import { PracticeCompletionModal } from "@/components/practice/PracticeCompletionModal";
import {
  PracticeModeTabs,
  PracticeMode,
} from "@/components/practice/PracticeModeTabs";
import { cn } from "@/lib/utils";

interface ArticleDetailPageProps {
  params: Promise<{ id: string }>;
}

function ArticleDetailContent({ id }: { id: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Đọc chế độ trực tiếp từ URL query parameters (Single Source of Truth)
  const tabParam = searchParams.get("tab");
  const activeTab: "reader" | "practice" = tabParam === "practice" ? "practice" : "reader";

  const { data: detailDto, isPending: isLoading } = useArticleDetail(id);
  const article = detailDto || null;

  const isEmail = article?.type === ArticleType.Email;
  const isEssay = article?.type === ArticleType.Essay;
  const hasFullWritingMode = isEmail || isEssay;

  const modeParam = searchParams.get("mode");
  const practiceMode: PracticeMode =
    hasFullWritingMode && modeParam === "full" ? "full" : "sentence";

  const sentenceParam = searchParams.get("sentence");
  const parsedSentence = sentenceParam ? parseInt(sentenceParam, 10) : undefined;
  const initialSentenceIndex =
    parsedSentence && !isNaN(parsedSentence) && parsedSentence > 0
      ? parsedSentence
      : undefined;

  const queryClient = useQueryClient();
  const [bilingualMode, setBilingualMode] = useState<BilingualMode>("bilingual");
  const [activeVocabId, setActiveVocabId] = useState<string | null>(null);

  const [lookupTarget, setLookupTarget] = useState<{
    word: string;
    rect: DOMRect;
  } | null>(null);

  const evaluateSentenceMutation = useEvaluateSentence(article?.id || id);
  const evaluateFullMutation = useEvaluateFullWriting(article?.id || id);
  const updateProgressMutation = useUpdateSentenceProgress(article?.id || id);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const openLoginModal = useLoginModalStore((s) => s.openLoginModal);

  const totalSentences = article?.totalSentences || article?.sentences?.length || 0;

  const session = usePracticeSession({
    sentences: article?.sentences ?? [],
    totalSentences,
    lastCompletedIndex: article?.userProgress?.lastCompletedSentenceIndex,
    isCompleted: article?.userProgress?.isCompleted,
    initialIndex: initialSentenceIndex,
    sessionKey: article?.id ? `article_practice_${article.id}` : undefined,
    onProgressUpdate: async (orderIndex) => {
      if (!isAuthenticated) return;
      await updateProgressMutation.mutateAsync(orderIndex);
    },
    onEvaluate: async (sentenceId, userTranslation) => {
      if (!isAuthenticated) {
        openLoginModal({
          title: "Đăng nhập để chấm điểm AI",
          description:
            "Đăng nhập Google để AI chấm bản dịch câu và lưu tiến độ bài học của bạn.",
        });
        throw new Error("AUTH_REQUIRED");
      }
      return evaluateSentenceMutation.mutateAsync({
        sentenceId,
        userTranslation,
      });
    },
    onCompleteSession: () => {
      queryClient.invalidateQueries({ queryKey: [...ARTICLES_KEY, "detail", id] });
      if (article?.slug) {
        queryClient.invalidateQueries({ queryKey: [...ARTICLES_KEY, "detail", article.slug] });
      }
    },
  });

  // Hàm cập nhật URL query string mà không làm reload hoặc scroll giật trang
  const updateQuery = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, val]) => {
      if (val === null || val === undefined) {
        params.delete(key);
      } else {
        params.set(key, val);
      }
    });
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const handleTabChange = (newTab: "reader" | "practice") => {
    if (newTab === "reader") {
      updateQuery({ tab: null, mode: null, sentence: null });
    } else {
      updateQuery({ tab: "practice" });
    }
  };

  const handlePracticeModeChange = (newMode: PracticeMode) => {
    if (!hasFullWritingMode) return;
    updateQuery({
      tab: "practice",
      mode: newMode === "full" ? "full" : null,
      sentence:
        newMode === "full" ? null : session.currentIndex ? session.currentIndex.toString() : null,
    });
  };

  const handleSelectSentence = (targetIndex: number) => {
    session.handleSelectSentence(targetIndex);
    updateQuery({ tab: "practice", sentence: targetIndex.toString() });
  };

  const handleNext = () => {
    const nextIndex = session.currentIndex + 1;
    session.handleNext();
    if (nextIndex <= totalSentences) {
      updateQuery({ tab: "practice", sentence: nextIndex.toString() });
    }
  };

  const targetWordsSet = useMemo(() => {
    return new Set((article?.vocabularies || []).map((v) => v.word.toLowerCase()));
  }, [article?.vocabularies]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Đang tải nội dung bài học...</p>
      </div>
    );
  }

  if (!article) {
    return (
      <DetailErrorState
        title="Không tìm thấy bài học"
        message={`Bài học có mã hoặc đường dẫn "${id}" không tồn tại hoặc chưa được xuất bản.`}
        backHref="/articles"
        backLabel="Quay lại danh sách bài học"
      />
    );
  }

  const handleLookupWord = (word: string, rect: DOMRect) => {
    setLookupTarget({ word, rect });
  };

  const handleSelectVocab = (vocabId: string) => {
    setActiveVocabId(vocabId);
  };

  const itemTypeLabel = isEmail ? "email" : isEssay ? "bài luận" : "bài học";

  return (
    <div className="space-y-4 sm:space-y-6 max-w-6xl mx-auto pb-16">
      {/* Tab chuyển đổi giữa Đọc song ngữ & Luyện tập */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 border-b border-border/70 pb-3">
        <Button
          render={<Link href="/articles" />}
          variant="ghost"
          size="sm"
          className="gap-2 rounded-xl text-xs sm:text-sm font-semibold hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer -ml-2 w-fit"
        >
          <ArrowLeft className="size-4" />
          <span>Quay lại danh sách bài học</span>
        </Button>

        <div className="grid grid-cols-2 sm:inline-flex rounded-xl bg-muted/60 p-1 border border-border/60 w-full sm:w-auto">
          <button
            onClick={() => handleTabChange("reader")}
            className={cn(
              "flex items-center justify-center gap-2 px-3 sm:px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-all cursor-pointer",
              activeTab === "reader"
                ? "bg-background text-foreground shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <BookOpen className="size-4 text-primary shrink-0" />
            <span>Đọc song ngữ</span>
          </button>

          <button
            onClick={() => handleTabChange("practice")}
            className={cn(
              "flex items-center justify-center gap-2 px-3 sm:px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-all cursor-pointer",
              activeTab === "practice"
                ? "bg-background text-foreground shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <PenTool className="size-4 text-primary shrink-0" />
            <span>Luyện viết &amp; Dịch</span>
          </button>
        </div>
      </div>

      {activeTab === "reader" ? (
        <>
          <ArticleReader
            article={article}
            bilingualMode={bilingualMode}
            onModeChange={setBilingualMode}
            activeVocabId={activeVocabId}
            onSelectVocab={handleSelectVocab}
            onLookupWord={handleLookupWord}
          />

          {lookupTarget && (
            <InstantLookupPopover
              key={lookupTarget.word}
              word={lookupTarget.word}
              rect={lookupTarget.rect}
              isAlreadyInList={targetWordsSet.has(lookupTarget.word.toLowerCase())}
              onClose={() => setLookupTarget(null)}
            />
          )}
        </>
      ) : (
        <div className="space-y-4 sm:space-y-5">
          {/* Header tóm tắt & Chuyển chế độ luyện tập tinh gọn */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 rounded-2xl border border-border/80 bg-card p-3.5 sm:p-5 shadow-xs">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <LevelBadge level={article.level} />
                <span className="text-xs font-semibold text-primary/90 truncate">
                  · {article.topicName || "Chung"}
                </span>
                <span className="text-xs text-muted-foreground">
                  · {totalSentences} câu
                </span>
              </div>

              <h1 className="text-base sm:text-lg lg:text-xl font-bold text-foreground leading-snug">
                {article.titleEn}
              </h1>
              {article.titleVi && (
                <p className="hidden sm:block text-sm text-muted-foreground italic">
                  &ldquo;{article.titleVi}&rdquo;
                </p>
              )}
              {article.summary && (
                <p className="text-xs sm:text-sm text-muted-foreground/90 leading-relaxed line-clamp-3 sm:line-clamp-none pt-0.5">
                  {article.summary}
                </p>
              )}
            </div>

            {hasFullWritingMode && (
              <div className="w-full md:w-auto shrink-0">
                <PracticeModeTabs
                  mode={practiceMode}
                  onModeChange={handlePracticeModeChange}
                  sentenceLabel="Dịch từng câu"
                  fullLabel={isEmail ? "Viết Email" : "Viết bài luận"}
                  hideDescription={true}
                  className="border-b-0 pb-0"
                />
              </div>
            )}
          </div>

          {practiceMode === "sentence" ? (
            <>
              {totalSentences > 0 ? (
                <div className="space-y-4 sm:space-y-5">
                  <SentenceProgressSelector
                    totalSentences={totalSentences}
                    currentIndex={session.currentIndex}
                    completedCount={session.completedCount}
                    onSelectSentence={handleSelectSentence}
                  />

                  {session.currentSentence && (
                    <SentencePracticeWorkspace
                      currentSentence={session.currentSentence}
                      totalSentences={totalSentences}
                      currentIndex={session.currentIndex}
                      inputText={session.inputText}
                      onInputChange={session.setInputText}
                      onSubmit={session.handleSubmit}
                      isSubmitting={session.isSubmitting}
                      evaluationResult={session.evaluationResult}
                      onRetry={session.handleRetry}
                      onNext={handleNext}
                    />
                  )}

                  {session.showCompletionModal && (
                    <PracticeCompletionModal
                      title={article.titleEn}
                      itemTypeLabel={itemTypeLabel}
                      detailHref={`/articles/${article.slug || article.id}`}
                      listHref="/articles"
                      totalSentences={totalSentences}
                      onRestart={session.handleRestart}
                    />
                  )}
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground border rounded-2xl bg-muted/20">
                  Bài học này chưa có danh sách câu để luyện dịch.
                </div>
              )}
            </>
          ) : (
            <FullWritingWorkspace
              promptHeader={
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                    <Lightbulb className="size-4" />
                    <span>ĐỀ BÀI ({article.topicName || "Chung"})</span>
                  </span>
                  <h2 className="text-base sm:text-lg lg:text-xl font-bold text-foreground leading-relaxed">
                    {article.titleEn}
                  </h2>
                  {article.titleVi && (
                    <p className="text-sm text-muted-foreground italic border-t border-border/30 pt-1.5">
                      {article.titleVi}
                    </p>
                  )}
                  {article.promptHtml && (
                    <div
                      className="text-xs sm:text-sm text-muted-foreground pt-1 prose prose-sm dark:prose-invert max-w-none"
                      dangerouslySetInnerHTML={{ __html: article.promptHtml }}
                    />
                  )}
                </div>
              }
              placeholder={
                isEmail
                  ? "Tự viết toàn bộ email phản hồi của bạn bằng tiếng Anh tại đây..."
                  : "Tự viết toàn bộ bài luận của bạn bằng tiếng Anh tại đây..."
              }
              onEvaluate={async (userContent) => {
                if (!isAuthenticated) {
                  openLoginModal({
                    title: "Đăng nhập để chấm bài viết AI",
                    description:
                      "Đăng nhập Google để AI chấm bài viết và lưu vào Lịch sử bài viết của bạn.",
                  });
                  throw new Error("AUTH_REQUIRED");
                }
                return evaluateFullMutation.mutateAsync({ userContent });
              }}
              type={article.type}
              articleId={article.id}
            />
          )}
        </div>
      )}
    </div>
  );
}

export default function ArticleDetailPage({ params }: ArticleDetailPageProps) {
  const { id } = use(params);

  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Đang tải nội dung bài học...</p>
        </div>
      }
    >
      <ArticleDetailContent id={id} />
    </Suspense>
  );
}
