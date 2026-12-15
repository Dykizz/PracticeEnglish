"use client";

import { use, useState, useMemo, useCallback, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useToeicExamData, useToeicExamSession } from "./hooks/useToeicExamSession";
import { useToeicShortcuts } from "./hooks/useToeicShortcuts";
import ToeicExamHeader from "./components/ToeicExamHeader";
import ToeicExamBottomBar from "./components/ToeicExamBottomBar";
import ToeicContextPane from "./components/ToeicContextPane";
import ToeicQuestionPane from "./components/ToeicQuestionPane";
import ToeicQuestionPalette from "./components/ToeicQuestionPalette";
import ToeicSubmitDialog from "./components/ToeicSubmitDialog";
import ToeicPartDirectionsView from "./components/ToeicPartDirectionsView";
import ToeicSplitWorkspace from "../components/ToeicSplitWorkspace";
import { ToeicQuickWordOverlay } from "../components/ToeicQuickWordOverlay";
import { hasActiveSessionProgress } from "../utils/toeic-session-utils";
import { ALL_TOEIC_PARTS, ToeicExamMode, ToeicPartNumber } from "@/types/toeic";
import { ToeicExamDetailDto, ToeicSessionStateDto } from "@/types/toeic-dto";
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowLeft, Loader2, RotateCw } from "lucide-react";
import { useIsClient } from "@/hooks/useIsClient";

interface ExamPageProps {
  params: Promise<{ id: string }>;
}

export default function ToeicExamPage({ params }: ExamPageProps) {
  const resolvedParams = use(params);
  const examId = resolvedParams.id;
  const searchParams = useSearchParams();
  const isClient = useIsClient();

  const rawMode = searchParams.get("mode") as ToeicExamMode | null;
  const modeParam =
    rawMode && Object.values(ToeicExamMode).includes(rawMode)
      ? rawMode
      : ToeicExamMode.Full;
  const partsParam = useMemo(() => {
    const raw = searchParams.get("parts");
    if (!raw) return ALL_TOEIC_PARTS;
    return raw
      .split(",")
      .map(Number)
      .filter((n) => n >= ToeicPartNumber.Part1 && n <= ToeicPartNumber.Part7) as ToeicPartNumber[];
  }, [searchParams]);

  const durationParam = useMemo(() => {
    const raw = searchParams.get("duration");
    if (raw !== null && raw !== undefined) {
      const parsed = Number(raw);
      if (!Number.isNaN(parsed)) return parsed;
    }
    return modeParam === ToeicExamMode.Full ? 120 : 0;
  }, [searchParams, modeParam]);

  // Chờ mount ở client để tránh lệch hydration giữa SSR và phiên làm bài
  if (!isClient) {
    return <div className="fixed inset-0 z-50 bg-background" />;
  }

  return (
    <ToeicExamWorkspace
      examId={examId}
      modeParam={modeParam}
      partsParam={partsParam}
      durationParam={durationParam}
    />
  );
}

interface ToeicExamWorkspaceProps {
  examId: string;
  modeParam: ToeicExamMode;
  partsParam: ToeicPartNumber[];
  durationParam: number;
}

function ToeicExamWorkspace({
  examId,
  modeParam,
  partsParam,
  durationParam,
}: ToeicExamWorkspaceProps) {
  const router = useRouter();
  const { exam, initialSession, isPending, isError, refetch } = useToeicExamData({
    examId,
    initialMode: modeParam,
    initialParts: partsParam,
  });

  if (isPending) {
    return (
      <div className="fixed inset-0 z-50 bg-background flex flex-col items-center justify-center p-6 gap-3 text-muted-foreground">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm font-medium">Đang tải đề thi TOEIC...</p>
      </div>
    );
  }

  if (isError || !exam) {
    return (
      <div className="fixed inset-0 z-50 bg-background flex flex-col items-center justify-center p-6 text-center">
        <div className="size-14 mb-4 rounded-2xl bg-destructive/10 flex items-center justify-center text-destructive">
          <AlertCircle className="size-7" />
        </div>
        <h2 className="text-xl font-bold mb-2">Không thể tải bài thi</h2>
        <p className="text-sm text-muted-foreground mb-6 max-w-md">
          Đề thi không tồn tại, đã bị xóa hoặc kết nối tới máy chủ gặp sự cố.
        </p>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => refetch()} className="rounded-xl gap-2">
            <RotateCw className="size-4" />
            Thử lại
          </Button>
          <Button onClick={() => router.push("/toeic/lr")} className="rounded-xl">
            <ArrowLeft className="size-4 mr-2" />
            Quay lại danh mục đề thi
          </Button>
        </div>
      </div>
    );
  }

  return (
    <ToeicExamSessionContent
      key={`${exam.id}-${modeParam}-${partsParam.join(",")}`}
      exam={exam}
      initialSession={initialSession}
      modeParam={modeParam}
      partsParam={partsParam}
      durationParam={durationParam}
    />
  );
}

interface ToeicExamSessionContentProps {
  exam: ToeicExamDetailDto;
  initialSession: ToeicSessionStateDto | null;
  modeParam: ToeicExamMode;
  partsParam: ToeicPartNumber[];
  durationParam: number;
}

function ToeicExamSessionContent({
  exam,
  initialSession,
  modeParam,
  partsParam,
  durationParam,
}: ToeicExamSessionContentProps) {
  const router = useRouter();

  // Khi khác null, cột trái hiển thị hướng dẫn Part và đồng hồ tạm dừng
  const [directions, setDirections] = useState<{
    part: ToeicPartNumber;
    targetQuestionNumber: number | null;
  } | null>(() => {
    if (hasActiveSessionProgress(initialSession)) return null;
    const firstPart =
      exam.groups
        .filter((g) => partsParam.length === 0 || partsParam.includes(g.partNumber))
        .sort((a, b) => a.partNumber - b.partNumber || a.orderIndex - b.orderIndex)[0]
        ?.partNumber ?? (partsParam[0] as ToeicPartNumber) ?? ToeicPartNumber.Part1;
    return { part: firstPart, targetQuestionNumber: null };
  });

  const [seenDirectionsParts, setSeenDirectionsParts] = useState<Set<ToeicPartNumber>>(() => {
    if (hasActiveSessionProgress(initialSession)) {
      const savedQ = initialSession?.currentQuestionNumber;
      const resumed = savedQ
        ? exam.groups.find((g) => g.questions.some((q) => q.questionNumber === savedQ))
        : null;
      return new Set(resumed ? [resumed.partNumber] : []);
    }
    return new Set(directions ? [directions.part] : []);
  });

  const activeDirectionsPart = directions?.part ?? null;

  const {
    activeQuestions,
    currentItem,
    currentQuestionNumber,
    currentIndex,
    nextGroupItem,
    hasPrevGroup,
    hasNextGroup,
    answers,
    flags,
    remainingTime,
    elapsedTime,
    hasTimeLimit,
    isPracticeTimeUp,
    isFullTestTimeUp,
    isPracticeMode,
    isSubmitting,
    isAbandoning,
    isSubmitDialogOpen,
    setIsSubmitDialogOpen,
    handleSelectAnswer,
    handleToggleFlag,
    jumpToQuestion,
    nextGroup,
    prevGroup,
    handleSubmitExamDirect,
    handleAbandonSession,
    answeredCount,
    flaggedCount,
    unansweredCount,
    totalQuestions,
  } = useToeicExamSession({
    exam,
    initialSession,
    initialMode: modeParam,
    initialParts: partsParam,
    initialDurationMinutes: durationParam,
    isTimerPaused: directions !== null,
  });

  const markPartDirectionsSeen = useCallback((part: ToeicPartNumber) => {
    setSeenDirectionsParts((prev) => {
      if (prev.has(part)) return prev;
      const next = new Set(prev);
      next.add(part);
      return next;
    });
  }, []);

  const handleStartDirectionsPart = useCallback(() => {
    if (!directions) return;
    markPartDirectionsSeen(directions.part);
    if (directions.targetQuestionNumber !== null) {
      jumpToQuestion(directions.targetQuestionNumber);
    }
    setDirections(null);
  }, [directions, markPartDirectionsSeen, jumpToQuestion]);

  const advanceToNextGroup = useCallback(() => {
    if (!nextGroupItem || !currentItem) return;
    if (
      nextGroupItem.partNumber !== currentItem.question.partNumber &&
      !seenDirectionsParts.has(nextGroupItem.partNumber)
    ) {
      setDirections({
        part: nextGroupItem.partNumber,
        targetQuestionNumber: nextGroupItem.firstQuestionNumber,
      });
      return;
    }
    nextGroup();
  }, [nextGroupItem, currentItem, seenDirectionsParts, nextGroup]);

  const handleNext = useCallback(() => {
    if (directions !== null) {
      handleStartDirectionsPart();
      return;
    }
    advanceToNextGroup();
  }, [directions, handleStartDirectionsPart, advanceToNextGroup]);

  const handlePrev = useCallback(() => {
    if (directions !== null) {
      if (directions.targetQuestionNumber !== null) {
        setDirections(null);
      }
      return;
    }
    if (hasPrevGroup) {
      prevGroup();
    }
  }, [directions, hasPrevGroup, prevGroup]);

  const handleJumpToQuestionFromPalette = useCallback(
    (qNum: number) => {
      const target = activeQuestions.find((item) => item.question.questionNumber === qNum);
      if (target) {
        markPartDirectionsSeen(target.question.partNumber);
      }
      setDirections(null);
      jumpToQuestion(qNum);
    },
    [activeQuestions, markPartDirectionsSeen, jumpToQuestion]
  );

  const isContinuous = modeParam === ToeicExamMode.Full;
  const isFullTestListeningLocked =
    isContinuous &&
    activeDirectionsPart === null &&
    (currentItem?.question.partNumber ?? ToeicPartNumber.Part1) <= ToeicPartNumber.Part4;

  useToeicShortcuts({
    currentQuestionNumber,
    onSelectAnswer: (qNum, choice) => {
      if (activeDirectionsPart === null) {
        handleSelectAnswer(qNum, choice);
      }
    },
    onToggleFlag: (qNum) => {
      if (activeDirectionsPart === null && !isFullTestListeningLocked) {
        handleToggleFlag(qNum);
      }
    },
    onNext: () => {
      if (!isFullTestListeningLocked) {
        handleNext();
      }
    },
    onPrev: () => {
      if (!isFullTestListeningLocked) {
        handlePrev();
      }
    },
    enabled: !isSubmitDialogOpen && !isFullTestTimeUp,
  });

  const [isPaletteOpen, setIsPaletteOpen] = useState<boolean>(false);
  const [audioVolume, setAudioVolume] = useState<number>(0.8);
  const [isManualAddWordOpen, setIsManualAddWordOpen] = useState<boolean>(false);
  const workspaceContainerRef = useRef<HTMLDivElement>(null);

  // Câu hỏi đang được chọn để liên kết dẫn chứng hai chiều (tự động reset khi đổi nhóm)
  const [focusedEvidence, setFocusedEvidence] = useState<{
    groupId: string;
    qNum: number;
  } | null>(null);
  const activeEvidenceQNum =
    currentItem && focusedEvidence?.groupId === currentItem.group.id
      ? focusedEvidence.qNum
      : null;

  const handleFocusEvidence = useCallback(
    (qNum: number) => {
      if (!currentItem) return;
      const groupId = currentItem.group.id;
      setFocusedEvidence((prev) =>
        prev?.groupId === groupId && prev.qNum === qNum ? null : { groupId, qNum }
      );
    },
    [currentItem]
  );

  // Tự động chuyển nhóm câu nghe tiếp theo khi hết audio ở chế độ thi liên tục
  const handleListeningAudioEnded = useCallback(() => {
    if (!isContinuous || directions !== null) return;
    advanceToNextGroup();
  }, [isContinuous, directions, advanceToNextGroup]);

  if (!currentItem) {
    return (
      <div className="fixed inset-0 z-50 bg-background flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-xl font-bold mb-2">Không có câu hỏi phù hợp</h2>
        <p className="text-sm text-muted-foreground mb-6">
          Bộ đề thi này hiện chưa có câu hỏi cho các Part đã chọn.
        </p>
        <Button onClick={() => router.push("/toeic/lr")} className="rounded-xl">
          <ArrowLeft className="size-4 mr-2" />
          Quay lại danh mục đề thi
        </Button>
      </div>
    );
  }

  const isListeningSection = currentItem.question.partNumber <= 4;
  // Theo chuẩn ETS CBT: trong phần Listening liên tục, thí sinh không được quay lại
  const canGoBack = hasPrevGroup && !(isContinuous && isListeningSection);

  const isClusteredGroup = currentItem.group.questions.length > 1;
  const isGroupAllAnswered = isClusteredGroup && currentItem.group.questions.every(
    (q) => answers[q.questionNumber] !== null && answers[q.questionNumber] !== undefined
  );
  const isAnswersRevealed = isPracticeMode && (
    !isClusteredGroup
      ? (answers[currentItem.question.questionNumber] !== null && answers[currentItem.question.questionNumber] !== undefined)
      : isGroupAllAnswered
  );
  const canQuickAddWord = isPracticeMode && isAnswersRevealed && activeDirectionsPart === null;

  return (
    <div className="fixed inset-0 h-dvh z-50 bg-background flex flex-col overflow-hidden select-none animate-fade-in font-sans">
      <ToeicExamHeader
        examTitle={exam.title}
        partNumber={activeDirectionsPart ?? currentItem.question.partNumber}
        currentQuestionNumber={currentIndex + 1}
        remainingTimeSeconds={remainingTime}
        elapsedTimeSeconds={elapsedTime}
        totalQuestions={totalQuestions}
        onSubmitClick={() => setIsSubmitDialogOpen(true)}
        isPracticeMode={isPracticeMode}
        hasTimeLimit={hasTimeLimit}
        isPracticeTimeUp={isPracticeTimeUp}
        volume={audioVolume}
        onVolumeChange={setAudioVolume}
        onAbandonSession={handleAbandonSession}
        isAbandoning={isAbandoning}
      />

      <div ref={workspaceContainerRef} className="flex-1 flex overflow-hidden min-h-0">
        <ToeicSplitWorkspace
          resetKey={activeDirectionsPart !== null ? `dir-${activeDirectionsPart}` : currentItem.group.id}
          mobileLayout={
            activeDirectionsPart !== null
              ? "left-only"
              : currentItem.question.partNumber >= 6
                ? "tabs"
                : "stack"
          }
          mobileLeftLabel="Đoạn văn"
          mobileRightLabel={`Câu hỏi (${currentItem.group.questions.length})`}
          leftPane={
            activeDirectionsPart !== null ? (
              <ToeicPartDirectionsView
                key={`directions-${activeDirectionsPart}`}
                partNumber={activeDirectionsPart}
                onStartPart={handleStartDirectionsPart}
                isContinuousSimulation={isContinuous}
                audioVolume={audioVolume}
              />
            ) : (
              <ToeicContextPane
                key={currentItem.group.id}
                group={currentItem.group}
                isContinuousSimulation={isContinuous}
                audioVolume={audioVolume}
                isPracticeMode={isPracticeMode}
                isAnswersRevealed={isAnswersRevealed}
                focusedEvidenceQNum={activeEvidenceQNum}
                onSelectQuestion={jumpToQuestion}
                onListeningAudioEnded={handleListeningAudioEnded}
              />
            )
          }
          rightPane={
            activeDirectionsPart !== null ? (
              <div
                role="presentation"
                aria-hidden="true"
                className="h-full w-full bg-background select-none"
              />
            ) : (
              <ToeicQuestionPane
                key={currentItem.group.id}
                questions={currentItem.group.questions}
                currentQuestionNumber={currentQuestionNumber}
                answers={answers}
                flags={flags}
                onSelectAnswer={handleSelectAnswer}
                onToggleFlag={handleToggleFlag}
                onSelectQuestion={jumpToQuestion}
                isPracticeMode={isPracticeMode}
                focusedEvidenceQNum={activeEvidenceQNum}
                onFocusEvidence={handleFocusEvidence}
                groupVocabularies={currentItem.group.vocabularies}
                hideMark={isContinuous && isListeningSection}
                onOpenAddCustomWord={
                  canQuickAddWord ? () => setIsManualAddWordOpen(true) : undefined
                }
              />
            )
          }
          sidebar={
            <ToeicQuestionPalette
              questions={
                isContinuous
                  ? activeQuestions.filter((item) => item.question.partNumber >= 5)
                  : activeQuestions
              }
              currentQuestionNumber={currentQuestionNumber}
              answers={answers}
              flags={flags}
              onJumpToQuestion={handleJumpToQuestionFromPalette}
              isOpen={isPaletteOpen && !(isContinuous && isListeningSection)}
              onClose={() => setIsPaletteOpen(false)}
              isPracticeMode={isPracticeMode}
            />
          }
        />
      </div>

      <ToeicExamBottomBar
        onPrev={handlePrev}
        onNext={handleNext}
        hasPrev={
          isFullTestListeningLocked
            ? false
            : directions !== null
              ? directions.targetQuestionNumber !== null
              : canGoBack
        }
        hasNext={
          isFullTestListeningLocked
            ? false
            : directions !== null || hasNextGroup
        }
        isFlagged={!!flags[currentQuestionNumber]}
        onToggleFlag={() => handleToggleFlag(currentQuestionNumber)}
        onToggleReview={() => setIsPaletteOpen((prev) => !prev)}
        isReviewOpen={isPaletteOpen}
        currentQuestionNumber={currentIndex + 1}
        answeredCount={answeredCount}
        totalQuestions={totalQuestions}
        flaggedCount={flaggedCount}
        hidePrevNext={isFullTestListeningLocked}
        hideReview={isContinuous && isListeningSection}
        hideFlag={isContinuous && isListeningSection}
      />

      <ToeicSubmitDialog
        isOpen={isSubmitDialogOpen || isFullTestTimeUp}
        onClose={() => {
          if (!isFullTestTimeUp) setIsSubmitDialogOpen(false);
        }}
        onConfirmSubmit={handleSubmitExamDirect}
        totalQuestions={totalQuestions}
        answeredCount={answeredCount}
        unansweredCount={unansweredCount}
        flaggedCount={flaggedCount}
        isPracticeMode={isPracticeMode}
        isTimeUp={isFullTestTimeUp}
        isSubmitting={isSubmitting}
      />

      <ToeicQuickWordOverlay
        containerRef={workspaceContainerRef}
        enabled={canQuickAddWord}
        isManualOpen={isManualAddWordOpen}
        onCloseManual={() => setIsManualAddWordOpen(false)}
      />
    </div>
  );
}
