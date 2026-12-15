"use client";

import { Suspense, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import { DetailErrorState } from "@/components/common/DetailErrorState";
import { EmptyState } from "@/components/common/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ALL_TOEIC_PARTS, ToeicOptionChoice, ToeicPartNumber } from "@/types/toeic";
import { ToeicWrongAnswerAttemptItemResultDto } from "@/types/toeic-dto";
import ToeicContextPane from "@/app/(main)/toeic/lr/[id]/components/ToeicContextPane";
import ToeicQuestionPane from "@/app/(main)/toeic/lr/[id]/components/ToeicQuestionPane";
import ToeicSplitWorkspace from "@/app/(main)/toeic/lr/components/ToeicSplitWorkspace";
import { ToeicQuickWordOverlay } from "@/app/(main)/toeic/lr/components/ToeicQuickWordOverlay";
import {
  useSubmitWrongAnswerAttempt,
  useToeicWrongAnswerDrill,
} from "../hooks/useToeicWrongAnswers";

const EMPTY_FLAGS: Record<number, boolean> = {};

function parsePartNumberParam(raw: string | null): ToeicPartNumber | undefined {
  if (!raw) return undefined;
  const parsed = Number(raw);
  return ALL_TOEIC_PARTS.includes(parsed as ToeicPartNumber)
    ? (parsed as ToeicPartNumber)
    : undefined;
}

function ToeicWrongAnswerDrillContent() {
  const searchParams = useSearchParams();
  const examId = searchParams.get("examId") ?? undefined;
  const partNumber = parsePartNumberParam(searchParams.get("partNumber"));
  const questionId = searchParams.get("questionId") ?? undefined;

  const { data, isLoading, isError, refetch } = useToeicWrongAnswerDrill({
    examId,
    partNumber,
    questionId,
    limit: 20,
  });

  const submitMutation = useSubmitWrongAnswerAttempt();

  const [currentGroupIndex, setCurrentGroupIndex] = useState(0);
  const [answersByQuestionId, setAnswersByQuestionId] = useState<
    Record<string, ToeicOptionChoice>
  >({});
  const [resultsByQuestionId, setResultsByQuestionId] = useState<
    Record<string, ToeicWrongAnswerAttemptItemResultDto>
  >({});
  const [focusedQuestionNumber, setFocusedQuestionNumber] = useState<number | null>(
    null
  );
  const [focusedEvidenceQNum, setFocusedEvidenceQNum] = useState<number | null>(
    null
  );
  const [isManualAddWordOpen, setIsManualAddWordOpen] = useState(false);
  const workspaceContainerRef = useRef<HTMLDivElement>(null);

  const groups = useMemo(() => data?.groups ?? [], [data?.groups]);
  const safeIndex = Math.min(currentGroupIndex, Math.max(0, groups.length - 1));
  const currentItem = groups[safeIndex];
  const currentGroup = currentItem?.group;

  const currentQuestionNumber = useMemo(() => {
    if (!currentGroup || currentGroup.questions.length === 0) return 0;
    if (
      focusedQuestionNumber !== null &&
      currentGroup.questions.some((q) => q.questionNumber === focusedQuestionNumber)
    ) {
      return focusedQuestionNumber;
    }
    return currentGroup.questions[0].questionNumber;
  }, [currentGroup, focusedQuestionNumber]);

  const groupAnswers = useMemo(() => {
    const map: Record<number, ToeicOptionChoice | null> = {};
    if (!currentGroup) return map;
    for (const q of currentGroup.questions) {
      map[q.questionNumber] = answersByQuestionId[q.id] ?? null;
    }
    return map;
  }, [currentGroup, answersByQuestionId]);

  const isCurrentGroupSubmitted = useMemo(() => {
    if (!currentGroup || currentGroup.questions.length === 0) return false;
    return currentGroup.questions.every((q) => Boolean(resultsByQuestionId[q.id]));
  }, [currentGroup, resultsByQuestionId]);

  const hasAllGroupQuestionsAnswered = useMemo(() => {
    if (!currentGroup || currentGroup.questions.length === 0) return false;
    return currentGroup.questions.every((q) => Boolean(answersByQuestionId[q.id]));
  }, [currentGroup, answersByQuestionId]);

  const removedSessionCount = useMemo(
    () =>
      Object.values(resultsByQuestionId).filter((r) => r.removedFromNotebook)
        .length,
    [resultsByQuestionId]
  );

  const totalDrillQuestions = useMemo(
    () => groups.reduce((acc, item) => acc + item.group.questions.length, 0),
    [groups]
  );

  const handleSelectAnswer = (questionNum: number, choice: ToeicOptionChoice) => {
    if (!currentGroup || isCurrentGroupSubmitted) return;
    const question = currentGroup.questions.find(
      (q) => q.questionNumber === questionNum
    );
    if (!question) return;

    setAnswersByQuestionId((prev) => ({
      ...prev,
      [question.id]: choice,
    }));
    setFocusedQuestionNumber(questionNum);
  };

  const handleCheckCurrentGroup = async () => {
    if (!currentGroup || isCurrentGroupSubmitted) return;

    const attempts = currentGroup.questions
      .filter((q) => Boolean(answersByQuestionId[q.id]))
      .map((q) => ({
        questionId: q.id,
        selectedChoice: answersByQuestionId[q.id],
      }));

    if (attempts.length === 0) {
      toast.error("Hãy chọn ít nhất một đáp án trước khi kiểm tra.");
      return;
    }

    try {
      const result = await submitMutation.mutateAsync({ attempts });
      setResultsByQuestionId((prev) => {
        const next = { ...prev };
        for (const item of result.results) {
          next[item.questionId] = item;
        }
        return next;
      });

      const reducedCount = result.results.filter(
        (r) => r.isCorrect && !r.removedFromNotebook
      ).length;

      if (result.stillWrongCount === 0 && reducedCount === 0 && result.removedCount > 0) {
        toast.success(
          `Chính xác! Đã xóa ${result.removedCount} câu khỏi Sổ tay câu sai.`
        );
      } else if (result.stillWrongCount === 0) {
        toast.success(
          `Chính xác! Đã xóa ${result.removedCount} câu và giảm nợ ${reducedCount} câu.`
        );
      } else {
        toast.info(
          `Đúng ${result.removedCount + reducedCount} câu (xóa ${result.removedCount}), sai ${result.stillWrongCount} câu. Xem giải thích bên dưới.`
        );
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể kiểm tra đáp án.");
    }
  };

  const handleMoveGroup = (nextIndex: number) => {
    setCurrentGroupIndex(nextIndex);
    setFocusedQuestionNumber(null);
    setFocusedEvidenceQNum(null);
  };

  if (isLoading) {
    return (
      <div className="h-[calc(100vh-5rem)] flex items-center justify-center">
        <div className="text-sm text-muted-foreground">
          Đang tải bài luyện câu sai...
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <DetailErrorState
        title="Không thể tải bài luyện tập"
        message="Đã có lỗi kết nối máy chủ hoặc bộ lọc không hợp lệ. Vui lòng thử lại."
        backHref="/toeic/wrong-answers"
        backLabel="Quay lại Sổ tay"
        onRetry={() => refetch()}
      />
    );
  }

  if (!currentItem || !currentGroup) {
    return (
      <div className="max-w-lg mx-auto py-16 px-4">
        <EmptyState
          icon={CheckCircle2}
          title="Không còn câu sai nào cần ôn"
          description="Tất cả câu hỏi phù hợp với bộ lọc hiện tại đã được ôn xong hoặc chưa có câu sai."
          action={
            <Link
              href="/toeic/wrong-answers"
              className={cn(buttonVariants(), "rounded-xl")}
            >
              Quay lại Sổ tay câu sai
            </Link>
          }
        />
      </div>
    );
  }

  const currentWrongSummaryText = currentGroup.questions
    .map((q) => {
      const submitted = resultsByQuestionId[q.id];
      if (submitted) {
        return submitted.removedFromNotebook
          ? `Câu ${q.questionNumber}: đã xóa khỏi Sổ tay`
          : `Câu ${q.questionNumber}: cần đúng thêm ${submitted.remainingCorrectToRemove} lần`;
      }
      const meta = data?.wrongMeta[q.id];
      return meta
        ? `Câu ${q.questionNumber}: cần đúng ${Math.ceil(meta.wrongCount / 2)} lần`
        : null;
    })
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="fixed inset-0 h-dvh z-50 bg-background flex flex-col overflow-hidden animate-fade-in font-sans">
      <header className="h-14 shrink-0 border-b border-border/70 bg-card/95 backdrop-blur-md px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-3 z-30">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
          <Link
            href="/toeic/wrong-answers"
            className="inline-flex items-center gap-1.5 h-8 px-2 sm:px-2.5 rounded-lg border border-border/80 bg-background hover:bg-muted text-xs font-medium text-foreground transition-colors shrink-0"
            title="Quay lại Sổ tay câu sai"
          >
            <ArrowLeft className="size-3.5" />
            <span className="hidden sm:inline">Sổ tay câu sai</span>
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <Badge variant="secondary" className="shrink-0">
                Part {currentGroup.partNumber}
              </Badge>
              <span className="text-xs sm:text-sm font-bold text-foreground truncate" title={currentItem.examTitle}>
                {currentItem.examTitle}
              </span>
            </div>
            {currentWrongSummaryText && (
              <p className="text-[11px] text-muted-foreground truncate">
                {currentWrongSummaryText}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 text-xs text-muted-foreground shrink-0 tabular-nums">
          {isCurrentGroupSubmitted && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsManualAddWordOpen(true)}
              className="h-8 px-2.5 rounded-lg text-xs gap-1 cursor-pointer text-foreground"
              title="Tự thêm từ vựng mới vào bộ thẻ cá nhân"
            >
              <Plus className="size-3.5" />
              <span className="hidden sm:inline">Thêm từ</span>
            </Button>
          )}
          <span>
            Nhóm {safeIndex + 1}/{groups.length}
            <span className="hidden sm:inline"> ({totalDrillQuestions} câu)</span>
          </span>
          {removedSessionCount > 0 && (
            <Badge variant="default" className="hidden sm:inline-flex">
              Đã xử lý: {removedSessionCount}
            </Badge>
          )}
        </div>
      </header>

      <div ref={workspaceContainerRef} className="flex-1 flex overflow-hidden min-h-0">
        <ToeicSplitWorkspace
          resetKey={currentGroup.id}
          mobileLayout={currentGroup.partNumber >= 6 ? "tabs" : "stack"}
          mobileLeftLabel="Đoạn văn"
          mobileRightLabel={`Câu hỏi (${currentGroup.questions.length})`}
          leftPane={
            <ToeicContextPane
              key={currentGroup.id}
              group={currentGroup}
              isPracticeMode={isCurrentGroupSubmitted}
              isAnswersRevealed={isCurrentGroupSubmitted}
              focusedEvidenceQNum={focusedEvidenceQNum}
              onSelectQuestion={(qNum) => setFocusedQuestionNumber(qNum)}
            />
          }
          rightPane={
            <ToeicQuestionPane
              key={currentGroup.id}
              questions={currentGroup.questions}
              currentQuestionNumber={currentQuestionNumber}
              answers={groupAnswers}
              flags={EMPTY_FLAGS}
              onSelectAnswer={handleSelectAnswer}
              onToggleFlag={() => {}}
              onSelectQuestion={(qNum) => setFocusedQuestionNumber(qNum)}
              isPracticeMode={false}
              isReviewMode={isCurrentGroupSubmitted}
              hideMark={true}
              focusedEvidenceQNum={focusedEvidenceQNum}
              onFocusEvidence={(qNum) =>
                setFocusedEvidenceQNum((prev) => (prev === qNum ? null : qNum))
              }
              groupVocabularies={currentGroup.vocabularies}
              onOpenAddCustomWord={
                isCurrentGroupSubmitted
                  ? () => setIsManualAddWordOpen(true)
                  : undefined
              }
            />
          }
        />
      </div>

      <footer className="h-14 shrink-0 border-t border-border/70 bg-card/95 backdrop-blur-md px-3 sm:px-6 flex items-center justify-between gap-2.5 sm:gap-3 z-30 shadow-xs">
        <Button
          variant="outline"
          className="h-9 px-3.5 rounded-xl text-xs sm:text-sm font-medium cursor-pointer"
          disabled={safeIndex === 0}
          onClick={() => handleMoveGroup(safeIndex - 1)}
        >
          <ArrowLeft className="size-4" />
          <span>Nhóm trước</span>
        </Button>

        <div className="flex items-center gap-2.5">
          {!isCurrentGroupSubmitted ? (
            <Button
              className="h-9 px-4 rounded-xl text-xs sm:text-sm font-semibold shadow-xs cursor-pointer"
              disabled={!hasAllGroupQuestionsAnswered || submitMutation.isPending}
              onClick={handleCheckCurrentGroup}
            >
              {submitMutation.isPending ? "Đang chấm..." : "Kiểm tra đáp án"}
            </Button>
          ) : safeIndex < groups.length - 1 ? (
            <Button
              className="h-9 px-4 rounded-xl text-xs sm:text-sm font-semibold shadow-xs cursor-pointer"
              onClick={() => handleMoveGroup(safeIndex + 1)}
            >
              <span>Nhóm tiếp theo</span>
              <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Link
              href="/toeic/wrong-answers"
              className={cn(
                buttonVariants(),
                "h-9 px-4 rounded-xl text-xs sm:text-sm font-semibold shadow-xs"
              )}
            >
              Hoàn thành lượt ôn
            </Link>
          )}
        </div>
      </footer>

      <ToeicQuickWordOverlay
        containerRef={workspaceContainerRef}
        enabled={isCurrentGroupSubmitted}
        isManualOpen={isManualAddWordOpen}
        onCloseManual={() => setIsManualAddWordOpen(false)}
      />
    </div>
  );
}

export default function ToeicWrongAnswerDrillPage() {
  return (
    <Suspense
      fallback={
        <div className="h-[calc(100vh-5rem)] flex items-center justify-center text-sm text-muted-foreground">
          Đang tải bài luyện câu sai...
        </div>
      }
    >
      <ToeicWrongAnswerDrillContent />
    </Suspense>
  );
}
