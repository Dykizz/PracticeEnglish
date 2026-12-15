"use client";

import { use, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { ReviewFilterType, useToeicReview } from "../hooks/useToeicReview";
import { useToeicDeckSaver } from "../hooks/useToeicDeckSaver";
import { useIsDesktopLg } from "@/hooks/useMediaQuery";
import ToeicContextPane from "../../../components/ToeicContextPane";
import ToeicQuestionPane from "../../../components/ToeicQuestionPane";
import ToeicQuestionPalette from "../../../components/ToeicQuestionPalette";
import ToeicExamBottomBar from "../../../components/ToeicExamBottomBar";
import ToeicSplitWorkspace from "../../../../components/ToeicSplitWorkspace";
import { ToeicQuickWordOverlay } from "../../../../components/ToeicQuickWordOverlay";
import ToeicVocabDrawer from "../components/ToeicVocabDrawer";
import { ToeicExamMode, ToeicVocabularyItemDto } from "@/types/toeic-dto";
import { Button } from "@/components/ui/button";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Loader2,
  Plus,
  RotateCw,
} from "lucide-react";

interface ReviewWorkspacePageProps {
  params: Promise<{ id: string; submissionId: string }>;
}

const VALID_FILTERS: ReviewFilterType[] = [
  ReviewFilterType.All,
  ReviewFilterType.Incorrect,
  ReviewFilterType.Unanswered,
];

export default function ToeicSubmissionReviewPage({
  params,
}: ReviewWorkspacePageProps) {
  const { id: examId, submissionId } = use(params);
  const searchParams = useSearchParams();
  const rawFilter = searchParams.get("filter") as ReviewFilterType | null;
  const initialFilter: ReviewFilterType =
    rawFilter && VALID_FILTERS.includes(rawFilter) ? rawFilter : ReviewFilterType.All;

  const {
    review,
    submission,
    answersMap,
    isPending,
    isError,
    refetch,
    filter,
    setFilter,
    allQuestionsWithGroups,
    filteredQuestions,
    activeQuestionNumber,
    setActiveQuestionNumber,
    jumpToQuestion,
  } = useToeicReview({ submissionId, initialFilter });

  const {
    isSaved,
    markSavedIds,
    isVocabDrawerOpen,
    setIsVocabDrawerOpen,
  } = useToeicDeckSaver();

  const isDesktopLg = useIsDesktopLg();
  const [desktopPaletteOpen, setDesktopPaletteOpen] = useState<boolean>(true);
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState<boolean>(false);
  const isPaletteOpen = isDesktopLg ? desktopPaletteOpen : mobilePaletteOpen;
  const setIsPaletteOpen = isDesktopLg ? setDesktopPaletteOpen : setMobilePaletteOpen;
  const [focusedEvidence, setFocusedEvidence] = useState<{
    groupId: string;
    qNum: number;
  } | null>(null);
  const [isManualAddWordOpen, setIsManualAddWordOpen] = useState(false);
  const workspaceContainerRef = useRef<HTMLDivElement>(null);

  const flagsMap = useMemo(() => {
    const map: Record<number, boolean> = {};
    allQuestionsWithGroups.forEach(({ question }) => {
      if (question.isFlagged) map[question.questionNumber] = true;
    });
    return map;
  }, [allQuestionsWithGroups]);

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
    return allQuestionsWithGroups.filter(({ question }) => {
      const u = answersMap[question.questionNumber];
      return u !== null && u !== undefined && u !== question.correctChoice;
    }).length;
  }, [allQuestionsWithGroups, answersMap]);

  const unansweredCount = useMemo(() => {
    return allQuestionsWithGroups.filter(({ question }) => {
      const u = answersMap[question.questionNumber];
      return u === null || u === undefined;
    }).length;
  }, [allQuestionsWithGroups, answersMap]);

  const activeItem = useMemo(() => {
    if (filteredQuestions.length === 0) return null;
    return (
      filteredQuestions.find(
        (item) => item.question.questionNumber === activeQuestionNumber
      ) ?? filteredQuestions[0]
    );
  }, [filteredQuestions, activeQuestionNumber]);

  const filteredGroups = useMemo(() => {
    const seen = new Set<string>();
    const list: { groupId: string; firstQuestionNumber: number }[] = [];
    filteredQuestions.forEach(({ group, question }) => {
      if (!seen.has(group.id)) {
        seen.add(group.id);
        list.push({ groupId: group.id, firstQuestionNumber: question.questionNumber });
      }
    });
    return list;
  }, [filteredQuestions]);

  const activeGroupIndex = useMemo(() => {
    if (!activeItem) return -1;
    return filteredGroups.findIndex((g) => g.groupId === activeItem.group.id);
  }, [filteredGroups, activeItem]);

  const prevGroupTarget =
    activeGroupIndex > 0 ? filteredGroups[activeGroupIndex - 1] : null;
  const nextGroupTarget =
    activeGroupIndex >= 0 && activeGroupIndex < filteredGroups.length - 1
      ? filteredGroups[activeGroupIndex + 1]
      : null;

  const activeEvidenceQNum =
    activeItem && focusedEvidence?.groupId === activeItem.group.id
      ? focusedEvidence.qNum
      : null;

  const handlePrev = () => {
    if (prevGroupTarget) {
      setActiveQuestionNumber(prevGroupTarget.firstQuestionNumber);
    }
  };

  const handleNext = () => {
    if (nextGroupTarget) {
      setActiveQuestionNumber(nextGroupTarget.firstQuestionNumber);
    }
  };

  const handleSelectFilter = (nextFilter: ReviewFilterType) => {
    setFilter(nextFilter);
  };

  if (isPending) {
    return (
      <div className="fixed inset-0 z-50 bg-background flex flex-col items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm font-medium">Đang tải chi tiết bài làm...</p>
      </div>
    );
  }

  if (isError || !review || !submission) {
    return (
      <div className="fixed inset-0 z-50 bg-background flex flex-col items-center justify-center p-6 text-center space-y-4">
        <div className="size-14 rounded-2xl bg-destructive/10 flex items-center justify-center text-destructive">
          <AlertCircle className="size-7" />
        </div>
        <h2 className="text-xl font-bold">Không thể tải chi tiết bài làm</h2>
        <p className="text-sm text-muted-foreground max-w-md">
          Bài nộp không tồn tại hoặc kết nối tới máy chủ gặp sự cố.
        </p>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => refetch()} className="rounded-xl gap-2">
            <RotateCw className="size-4" />
            Thử lại
          </Button>
          <Link
            href={`/toeic/lr/${examId}/result/${submissionId}`}
            className="inline-flex items-center justify-center rounded-xl bg-primary text-primary-foreground px-4 h-9 text-sm font-medium"
          >
            Quay lại kết quả
          </Link>
        </div>
      </div>
    );
  }

  const examSlugOrId = review.slug || examId;
  const isFull = submission.mode === ToeicExamMode.Full;
  const answeredCount = allQuestionsWithGroups.filter(({ question }) => {
    const u = answersMap[question.questionNumber];
    return u !== null && u !== undefined;
  }).length;

  return (
    <div className="fixed inset-0 h-dvh z-50 bg-background flex flex-col overflow-hidden animate-fade-in font-sans">
      <header className="shrink-0 border-b border-border/70 bg-card/95 backdrop-blur-md z-30 select-none">
        <div className="h-14 px-3 sm:px-5 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
            <Link
              href={`/toeic/lr/${examSlugOrId}/result/${submissionId}`}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-border/80 bg-background hover:bg-muted text-xs font-medium text-foreground transition-colors shrink-0"
              title="Quay lại kết quả"
            >
              <ArrowLeft className="size-3.5" />
              <span className="hidden sm:inline">Quay lại kết quả</span>
            </Link>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 min-w-0">
                <h1 className="text-xs sm:text-sm font-bold text-foreground truncate" title={review.title}>
                  {review.title}
                </h1>
                <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[11px] font-semibold tabular-nums shrink-0">
                  {isFull
                    ? `${submission.totalScore}/990 điểm`
                    : `${submission.correctCount}/${answeredCount} câu (${submission.accuracyPercentage.toFixed(2)}%)`}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:inline-flex items-center p-0.5 rounded-lg bg-muted/60 border border-border/70 text-xs">
              <button
                type="button"
                onClick={() => handleSelectFilter(ReviewFilterType.All)}
                className={cn(
                  "px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer tabular-nums",
                  filter === ReviewFilterType.All
                    ? "bg-background text-foreground shadow-2xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Tất cả ({allQuestionsWithGroups.length})
              </button>
              <button
                type="button"
                onClick={() => handleSelectFilter(ReviewFilterType.Incorrect)}
                className={cn(
                  "px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer tabular-nums",
                  filter === ReviewFilterType.Incorrect
                    ? "bg-rose-500 text-white shadow-2xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Sai ({incorrectCount})
              </button>
              <button
                type="button"
                onClick={() => handleSelectFilter(ReviewFilterType.Unanswered)}
                className={cn(
                  "px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer tabular-nums",
                  filter === ReviewFilterType.Unanswered
                    ? "bg-amber-500 text-white shadow-2xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Bỏ qua ({unansweredCount})
              </button>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsManualAddWordOpen(true)}
              className="h-8 px-2.5 rounded-lg text-xs gap-1 cursor-pointer shrink-0"
              title="Tự thêm từ vựng mới vào bộ thẻ cá nhân"
            >
              <Plus className="size-3.5" />
              <span className="hidden sm:inline">Thêm từ</span>
            </Button>

            {allExamVocabularies.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsVocabDrawerOpen(true)}
                className="h-8 px-2.5 rounded-lg text-xs gap-1.5 cursor-pointer shrink-0"
                title="Mở sổ từ vựng bài thi"
              >
                <BookOpen className="size-3.5" />
                <span className="hidden sm:inline">Từ vựng</span>
                <span className="tabular-nums">({allExamVocabularies.length})</span>
              </Button>
            )}
          </div>
        </div>

        {/* Bộ lọc trên mobile tách riêng 1 dải gọn để không ép mất tên đề thi */}
        <div className="sm:hidden px-3 pb-2 flex items-center justify-between gap-2">
          <div className="grid grid-cols-3 w-full p-0.5 rounded-lg bg-muted/60 border border-border/70 text-[11px]">
            <button
              type="button"
              onClick={() => handleSelectFilter(ReviewFilterType.All)}
              className={cn(
                "px-2 py-1 rounded-md font-medium transition-all cursor-pointer tabular-nums truncate",
                filter === ReviewFilterType.All
                  ? "bg-background text-foreground shadow-2xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Tất cả ({allQuestionsWithGroups.length})
            </button>
            <button
              type="button"
              onClick={() => handleSelectFilter(ReviewFilterType.Incorrect)}
              className={cn(
                "px-2 py-1 rounded-md font-medium transition-all cursor-pointer tabular-nums truncate",
                filter === ReviewFilterType.Incorrect
                  ? "bg-rose-500 text-white shadow-2xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Sai ({incorrectCount})
            </button>
            <button
              type="button"
              onClick={() => handleSelectFilter(ReviewFilterType.Unanswered)}
              className={cn(
                "px-2 py-1 rounded-md font-medium transition-all cursor-pointer tabular-nums truncate",
                filter === ReviewFilterType.Unanswered
                  ? "bg-amber-500 text-white shadow-2xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Bỏ qua ({unansweredCount})
            </button>
          </div>
        </div>
      </header>

      {!activeItem ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-foreground">
            Không có câu hỏi nào khớp bộ lọc đang chọn
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleSelectFilter(ReviewFilterType.All)}
            className="rounded-xl text-xs cursor-pointer"
          >
            Xem tất cả câu hỏi
          </Button>
        </div>
      ) : (
        <div
          ref={workspaceContainerRef}
          className="flex-1 flex overflow-hidden min-h-0"
        >
          <ToeicSplitWorkspace
            resetKey={activeItem.group.id}
            mobileLayout={
              activeItem.question.partNumber >= 6 ? "tabs" : "stack"
            }
            mobileLeftLabel="Đoạn văn &amp; Giải thích"
            mobileRightLabel={`Câu hỏi (${activeItem.group.questions.length})`}
            leftPane={
              <ToeicContextPane
                key={activeItem.group.id}
                group={activeItem.group}
                isContinuousSimulation={false}
                isPracticeMode={true}
                isAnswersRevealed={true}
                focusedEvidenceQNum={activeEvidenceQNum}
                onSelectQuestion={jumpToQuestion}
              />
            }
            rightPane={
              <ToeicQuestionPane
                key={activeItem.group.id}
                questions={activeItem.group.questions}
                currentQuestionNumber={activeItem.question.questionNumber}
                answers={answersMap}
                flags={flagsMap}
                onSelectAnswer={() => {}}
                onToggleFlag={() => {}}
                onSelectQuestion={jumpToQuestion}
                isPracticeMode={true}
                isReviewMode={true}
                focusedEvidenceQNum={activeEvidenceQNum}
                onFocusEvidence={(qNum) => {
                  const groupId = activeItem.group.id;
                  setFocusedEvidence((prev) =>
                    prev?.groupId === groupId && prev.qNum === qNum
                      ? null
                      : { groupId, qNum }
                  );
                }}
                groupVocabularies={activeItem.group.vocabularies}
                onOpenAddCustomWord={() => setIsManualAddWordOpen(true)}
              />
            }
            sidebar={
              <ToeicQuestionPalette
                questions={filteredQuestions}
                currentQuestionNumber={activeItem.question.questionNumber}
                answers={answersMap}
                flags={flagsMap}
                onJumpToQuestion={jumpToQuestion}
                isOpen={isPaletteOpen}
                onClose={() => setIsPaletteOpen(false)}
                isReviewMode={true}
              />
            }
          />
        </div>
      )}

      <ToeicExamBottomBar
        onPrev={handlePrev}
        onNext={handleNext}
        hasPrev={prevGroupTarget !== null}
        hasNext={nextGroupTarget !== null}
        isFlagged={false}
        onToggleFlag={() => {}}
        onToggleReview={() => setIsPaletteOpen((prev) => !prev)}
        isReviewOpen={isPaletteOpen}
        currentQuestionNumber={
          Math.max(
            1,
            allQuestionsWithGroups.findIndex(
              (item) => item.question.questionNumber === activeItem?.question.questionNumber
            ) + 1
          )
        }
        answeredCount={answeredCount}
        totalQuestions={allQuestionsWithGroups.length}
        flaggedCount={0}
        hideFlag={true}
      />

      <ToeicVocabDrawer
        isOpen={isVocabDrawerOpen}
        onClose={() => setIsVocabDrawerOpen(false)}
        vocabularies={allExamVocabularies}
        onSavedIds={markSavedIds}
        isVocabSaved={isSaved}
      />

      <ToeicQuickWordOverlay
        containerRef={workspaceContainerRef}
        enabled={Boolean(activeItem)}
        isManualOpen={isManualAddWordOpen}
        onCloseManual={() => setIsManualAddWordOpen(false)}
      />
    </div>
  );
}
