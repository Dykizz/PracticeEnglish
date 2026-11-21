"use client";

import { use, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ReviewFilterType, useToeicReview } from "./hooks/useToeicReview";
import { useToeicDeckSaver } from "./hooks/useToeicDeckSaver";
import ToeicScoreHeader from "./components/ToeicScoreHeader";
import ToeicPartPerformance from "./components/ToeicPartPerformance";
import ToeicVocabDrawer from "./components/ToeicVocabDrawer";
import { ToeicVocabularyItemDto } from "@/types/toeic-dto";
import { useAuthStore } from "@/store/use-auth-store";
import { useLoginModalStore } from "@/store/use-login-modal-store";
import { Button } from "@/components/ui/button";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Loader2,
  RotateCw,
} from "lucide-react";

interface ResultPageProps {
  params: Promise<{ id: string; submissionId: string }>;
}

export default function ToeicResultPage({ params }: ResultPageProps) {
  const resolvedParams = use(params);
  const { id: examId, submissionId } = resolvedParams;
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const openLoginModal = useLoginModalStore((s) => s.openLoginModal);

  const {
    review,
    submission,
    answersMap,
    isPending,
    isError,
    refetch,
    allQuestionsWithGroups,
    currentItem,
  } = useToeicReview({ submissionId });

  const {
    isSaved,
    markSavedIds,
    isVocabDrawerOpen,
    setIsVocabDrawerOpen,
  } = useToeicDeckSaver();

  const allExamVocabularies = useMemo(() => {
    const list: ToeicVocabularyItemDto[] = [];
    allQuestionsWithGroups.forEach(({ question }) => {
      if (question.vocabularies) {
        list.push(...question.vocabularies);
      }
    });
    return list;
  }, [allQuestionsWithGroups]);

  const incorrectCount = useMemo(() => {
    if (!submission) return 0;
    return allQuestionsWithGroups.filter(({ question }) => {
      const uChoice = answersMap[question.questionNumber];
      return uChoice !== null && uChoice !== undefined && uChoice !== question.correctChoice;
    }).length;
  }, [allQuestionsWithGroups, submission, answersMap]);

  const unansweredCount = useMemo(() => {
    if (!submission) return 0;
    return allQuestionsWithGroups.filter(({ question }) => {
      const uChoice = answersMap[question.questionNumber];
      return uChoice === null || uChoice === undefined;
    }).length;
  }, [allQuestionsWithGroups, submission, answersMap]);

  if (isPending) {
    return (
      <div className="flex flex-col items-center justify-center py-28 gap-3 text-muted-foreground">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm font-medium">Đang tải kết quả và bài giải chi tiết...</p>
      </div>
    );
  }

  if (isError || !review || !submission || !currentItem) {
    return (
      <div className="text-center py-20 space-y-4">
        <div className="size-14 mx-auto rounded-2xl bg-destructive/10 flex items-center justify-center text-destructive">
          <AlertCircle className="size-7" />
        </div>
        <h2 className="text-xl font-bold">Không thể tải bài nộp</h2>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Bài nộp không tồn tại hoặc kết nối tới máy chủ gặp sự cố.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Button variant="outline" onClick={() => refetch()} className="rounded-xl gap-2">
            <RotateCw className="size-4" />
            Thử lại
          </Button>
          <Button onClick={() => router.push("/toeic/lr")} className="rounded-xl">
            Quay lại danh mục đề thi
          </Button>
        </div>
      </div>
    );
  }

  const examSlugOrId = review.slug || examId;
  const reviewBaseUrl = `/toeic/lr/${examSlugOrId}/result/${submissionId}/review`;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16 animate-fade-in">
      <div>
        <Link
          href={`/toeic/lr/${examSlugOrId}/overview`}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Quay lại tổng quan đề thi</span>
        </Link>
      </div>

      <ToeicScoreHeader
        examTitle={review.title}
        submission={submission}
        totalVocabCount={allExamVocabularies.length}
        onOpenVocabDrawer={() => setIsVocabDrawerOpen(true)}
        onRetakeExam={() => router.push(`/toeic/lr/${examSlugOrId}/overview`)}
      />

      <section className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base sm:text-lg font-bold text-foreground">
            Xem chi tiết bài làm & Lời giải
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Mở lại giao diện làm bài kèm đáp án đúng/sai, giải thích chi tiết và dẫn chứng song ngữ.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {incorrectCount > 0 && (
            <>
              <Link
                href={`${reviewBaseUrl}?filter=${ReviewFilterType.Incorrect}`}
                className="inline-flex items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300 px-3.5 h-9 text-xs font-semibold hover:bg-rose-500/15 transition-colors"
              >
                Xem câu sai ({incorrectCount})
              </Link>
              {isAuthenticated && (
                <Link
                  href={`/toeic/wrong-answers/drill?examId=${review.examId}`}
                  className="inline-flex items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300 px-3.5 h-9 text-xs font-semibold hover:bg-amber-500/15 transition-colors"
                >
                  Ôn câu sai trong Sổ tay
                </Link>
              )}
            </>
          )}
          {unansweredCount > 0 && (
            <Link
              href={`${reviewBaseUrl}?filter=${ReviewFilterType.Unanswered}`}
              className="inline-flex items-center justify-center rounded-xl border border-border bg-muted/50 text-foreground px-3.5 h-9 text-xs font-medium hover:bg-muted transition-colors"
            >
              Câu bỏ qua ({unansweredCount})
            </Link>
          )}
          <Link
            href={reviewBaseUrl}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground px-4 h-10 sm:h-9 text-xs sm:text-sm font-semibold hover:bg-primary/90 transition-colors shadow-xs"
          >
            <span>Xem bài làm</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {!isAuthenticated && (
        <div className="rounded-2xl border border-border/70 bg-card/80 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-muted-foreground">
            Kết quả này đang được lưu tạm trên trình duyệt. Đăng nhập Google để lưu lịch sử thi và tự động đưa câu sai vào Sổ tay ôn tập.
          </p>
          <Button
            type="button"
            size="sm"
            onClick={() =>
              openLoginModal({
                title: "Đăng nhập để lưu kết quả TOEIC",
                description:
                  "Đăng nhập Google để lưu lịch sử bài thi, biểu đồ tiến bộ và Sổ tay câu sai.",
              })
            }
            className="rounded-xl shrink-0 cursor-pointer"
          >
            Đăng nhập ngay
          </Button>
        </div>
      )}

      <ToeicPartPerformance
        partPerformance={submission.partPerformance}
        mode={submission.mode}
      />

      <ToeicVocabDrawer
        isOpen={isVocabDrawerOpen}
        onClose={() => setIsVocabDrawerOpen(false)}
        vocabularies={allExamVocabularies}
        onSavedIds={markSavedIds}
        isVocabSaved={isSaved}
      />
    </div>
  );
}
