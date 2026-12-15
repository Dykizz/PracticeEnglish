"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Loader2,
  RotateCw,
  Trash2,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { ReportContentButton } from "@/components/common/ReportContentButton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn, formatRelativeTime } from "@/lib/utils";
import { LISTENING_PART_META_MAP } from "../constants";
import { DictationPlayerCard } from "./components/DictationPlayerCard";
import { useToeicDictationSession } from "./hooks/useToeicDictationSession";

const PART_TAB_BASE_CLASS =
  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0";
const PART_TAB_STYLES = {
  selected: "bg-primary text-primary-foreground shadow-xs",
  done: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  idle: "text-muted-foreground hover:text-foreground",
} as const;

const GROUP_PILL_BASE_CLASS =
  "shrink-0 inline-flex items-center justify-center gap-1 h-8 px-2.5 rounded-full text-xs font-semibold border transition-all cursor-pointer tabular-nums";
const GROUP_PILL_STYLES = {
  current: "bg-primary text-primary-foreground border-primary shadow-xs",
  done: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  partial: "bg-primary/10 text-primary border-primary/25",
  idle: "bg-muted/40 text-muted-foreground border-border/60 hover:text-foreground hover:bg-muted",
} as const;

function getPartTabStatus(isSelected: boolean, isDone: boolean) {
  if (isSelected) return "selected";
  if (isDone) return "done";
  return "idle";
}

function getGroupPillStatus(
  isCurrent: boolean,
  isDone: boolean,
  doneCount: number
) {
  if (isCurrent) return "current";
  if (isDone) return "done";
  if (doneCount > 0) return "partial";
  return "idle";
}

export default function ToeicDictationPracticePage() {
  const params = useParams<{ id: string }>();
  const examIdOrSlug = params?.id ?? "";
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const {
    exam,
    isPending,
    isError,
    refetch,
    isLoggedIn,
    lastPracticedAt,
    availableParts,
    activePart,
    listeningGroups,
    partGroups,
    activeGroup,
    activeSentences,
    activeSentence,
    activeSentenceIndex,
    completedSet,
    userInput,
    setUserInput,
    showAnswer,
    setShowAnswer,
    audioRef,
    isPlaying,
    setIsPlaying,
    playbackRate,
    setPlaybackRate,
    isLooping,
    toggleLoop,
    segmentProgress,
    selectPart,
    selectGroup,
    selectSentence,
    goToRelativeSentence,
    playSentence,
    togglePlay,
    markSentenceComplete,
    clearProgress,
    isClearingProgress,
  } = useToeicDictationSession(examIdOrSlug);

  if (isPending) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3 text-muted-foreground">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm font-medium">Đang tải dữ liệu nghe chép...</p>
      </div>
    );
  }

  if (isError || !exam) {
    return (
      <div className="max-w-lg mx-auto my-16 text-center py-12 px-6 bg-destructive/5 border border-destructive/20 rounded-3xl">
        <div className="size-14 mx-auto mb-4 rounded-2xl bg-destructive/10 flex items-center justify-center text-destructive">
          <AlertCircle className="size-7" />
        </div>
        <h2 className="text-lg font-bold text-foreground mb-1">
          Không thể tải đề nghe chép
        </h2>
        <p className="text-sm text-muted-foreground mb-5">
          Vui lòng kiểm tra kết nối hoặc thử tải lại.
        </p>
        <div className="flex items-center justify-center gap-2">
          <Link
            href="/toeic/dictation"
            className={cn(buttonVariants({ variant: "outline" }), "rounded-xl")}
          >
            Quay lại danh sách
          </Link>
          <Button
            onClick={() => refetch()}
            className="rounded-xl gap-1.5 cursor-pointer"
          >
            <RotateCw className="size-4" />
            <span>Thử lại</span>
          </Button>
        </div>
      </div>
    );
  }

  const activeGroupIdx = activeGroup
    ? partGroups.findIndex((g) => g.groupCode === activeGroup.groupCode)
    : -1;
  const hasPrev = activeSentenceIndex > 0 || activeGroupIdx > 0;
  const hasNext =
    activeSentenceIndex < activeSentences.length - 1 ||
    (activeGroupIdx >= 0 && activeGroupIdx < partGroups.length - 1);

  const partTotalSentences = partGroups.reduce(
    (sum, g) => sum + (g.transcriptSentences?.length ?? 0),
    0
  );
  const partCompletedSentences = partGroups.reduce(
    (sum, g) =>
      sum +
      (g.transcriptSentences ?? []).filter((s) => completedSet.has(s.id))
        .length,
    0
  );
  const lastPracticedLabel =
    completedSet.size > 0 && lastPracticedAt
      ? formatRelativeTime(lastPracticedAt)
      : null;

  return (
    <div className="space-y-4 sm:space-y-6 pb-12 animate-fade-in">
      <div className="bg-card border border-border/70 rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 shadow-xs space-y-3 sm:space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/toeic/dictation"
              aria-label="Quay lại danh sách đề nghe chép"
              className={cn(
                buttonVariants({ variant: "outline", size: "icon" }),
                "size-9 rounded-xl shrink-0"
              )}
            >
              <ArrowLeft className="size-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-foreground truncate">
                  {exam.title}
                </h1>
                <ReportContentButton
                  contextLabel={`Nghe chép TOEIC: ${exam.title} • Part ${activePart}${activeSentence ? ` • Câu ${activeSentenceIndex + 1}` : ""}`}
                  title="Báo lỗi audio hoặc transcript câu này"
                  className="h-7 w-7"
                />
                {isLoggedIn && completedSet.size > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmClearOpen(true)}
                    title="Xóa tiến trình nghe chép của đề này"
                    className="h-7 px-2 rounded-lg text-xs text-muted-foreground hover:text-destructive gap-1 cursor-pointer shrink-0"
                  >
                    <Trash2 className="size-3.5" />
                    <span className="hidden sm:inline">Xóa tiến trình</span>
                  </Button>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {isLoggedIn ? (
                  <>
                    Tiến độ{" "}
                    {LISTENING_PART_META_MAP[activePart]?.shortLabel ?? `Part ${activePart}`}:{" "}
                    <span className="font-semibold text-foreground tabular-nums">
                      {partCompletedSentences}/{partTotalSentences} câu
                    </span>
                    {lastPracticedLabel && (
                      <span className="ml-2">• Luyện gần nhất: {lastPracticedLabel}</span>
                    )}
                  </>
                ) : (
                  <>
                    {LISTENING_PART_META_MAP[activePart]?.shortLabel ?? `Part ${activePart}`}:{" "}
                    <span className="font-semibold text-foreground tabular-nums">
                      {partTotalSentences} câu
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-2xl border border-border/60 overflow-x-auto [scrollbar-width:none] max-w-full">
            {availableParts.map((part) => {
              const info = LISTENING_PART_META_MAP[part];
              const isSelected = part === activePart;
              const partSentences = listeningGroups
                .filter((g) => g.partNumber === part)
                .flatMap((g) => g.transcriptSentences ?? []);
              const isPartDone =
                partSentences.length > 0 &&
                partSentences.every((s) => completedSet.has(s.id));
              return (
                <button
                  key={part}
                  type="button"
                  onClick={() => selectPart(part)}
                  className={`${PART_TAB_BASE_CLASS} ${PART_TAB_STYLES[getPartTabStatus(isSelected, isPartDone)]}`}
                >
                  <span>
                    {info?.shortLabel ?? `Part ${part}`}
                    <span className="hidden md:inline opacity-80">
                      {info ? ` • ${info.topic}` : ""}
                    </span>
                  </span>
                  {isPartDone && <Check className="size-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {partGroups.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pt-3 border-t border-border/60 pb-0.5">
            {partGroups.map((group, gIdx) => {
              const sentences = group.transcriptSentences ?? [];
              const doneCount = sentences.filter(
                (s) => completedSet.has(s.id)
              ).length;
              const isCurrent = group.groupCode === activeGroup?.groupCode;
              const isGroupDone =
                sentences.length > 0 && doneCount === sentences.length;

              const firstQ = group.questions[0]?.questionNumber;
              const lastQ =
                group.questions[group.questions.length - 1]?.questionNumber;
              const label =
                firstQ && lastQ
                  ? firstQ === lastQ
                    ? `${firstQ}`
                    : `${firstQ}-${lastQ}`
                  : `${gIdx + 1}`;

              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => selectGroup(group)}
                  title={`Câu ${label} (${doneCount}/${sentences.length} câu)`}
                  className={`${GROUP_PILL_BASE_CLASS} ${GROUP_PILL_STYLES[getGroupPillStatus(isCurrent, isGroupDone, doneCount)]}`}
                >
                  <span>{label}</span>
                  {isGroupDone && !isCurrent && <Check className="size-3" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {!activeGroup || !activeSentence ? (
        <div className="text-center py-16 px-4 bg-card border border-border/70 rounded-3xl">
          <p className="text-sm text-muted-foreground">
            Part này chưa có dữ liệu transcript để luyện nghe chép.
          </p>
        </div>
      ) : (
        <div
          className={cn(
            "grid gap-5 items-start",
            activeGroup.imageUrl
              ? "grid-cols-1 lg:grid-cols-[320px_1fr]"
              : "grid-cols-1"
          )}
        >
          {activeGroup.imageUrl && (
            <div className="bg-card border border-border/70 rounded-3xl p-3 shadow-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeGroup.imageUrl}
                alt={
                  activeGroup.imageAlt || `Hình minh họa ${activeGroup.groupCode}`
                }
                className="w-full h-auto rounded-2xl object-contain max-h-80 mx-auto"
              />
            </div>
          )}

          <DictationPlayerCard
            sentences={activeSentences}
            activeSentence={activeSentence}
            activeSentenceIndex={activeSentenceIndex}
            completedSet={completedSet}
            audioUrl={activeGroup.audioUrl}
            audioRef={audioRef}
            isPlaying={isPlaying}
            setIsPlaying={setIsPlaying}
            playbackRate={playbackRate}
            onChangePlaybackRate={setPlaybackRate}
            isLooping={isLooping}
            onToggleLoop={toggleLoop}
            segmentProgress={segmentProgress}
            userInput={userInput}
            onChangeUserInput={setUserInput}
            showAnswer={showAnswer}
            onToggleAnswer={() => setShowAnswer((prev) => !prev)}
            onSelectSentence={selectSentence}
            onPlayFromStart={() => playSentence(true)}
            onTogglePlay={togglePlay}
            onMarkComplete={markSentenceComplete}
            onPrevSentence={() => goToRelativeSentence(-1)}
            onNextSentence={() => goToRelativeSentence(1)}
            hasPrev={hasPrev}
            hasNext={hasNext}
          />
        </div>
      )}

      <Dialog open={confirmClearOpen} onOpenChange={setConfirmClearOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Xóa tiến trình nghe chép?</DialogTitle>
            <DialogDescription>
              Toàn bộ {completedSet.size} câu đã hoàn thành của đề{" "}
              <span className="font-medium text-foreground">{exam.title}</span>{" "}
              sẽ được đặt lại về 0. Hành động này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              disabled={isClearingProgress}
              onClick={() => setConfirmClearOpen(false)}
              className="rounded-xl cursor-pointer"
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isClearingProgress}
              onClick={async () => {
                await clearProgress();
                setConfirmClearOpen(false);
              }}
              className="rounded-xl cursor-pointer"
            >
              {isClearingProgress ? "Đang xóa..." : "Xóa tiến trình"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
