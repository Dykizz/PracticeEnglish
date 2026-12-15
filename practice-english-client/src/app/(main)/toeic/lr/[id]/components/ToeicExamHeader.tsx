"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Clock,
  Timer,
  LogOut,
  Send,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Volume2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { ReportContentButton } from "@/components/common/ReportContentButton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

interface ToeicExamHeaderProps {
  examTitle?: string;
  partNumber: number;
  currentQuestionNumber: number;
  totalQuestions: number;
  remainingTimeSeconds: number;
  elapsedTimeSeconds?: number;
  onSubmitClick: () => void;
  isPracticeMode?: boolean;
  hasTimeLimit?: boolean;
  isPracticeTimeUp?: boolean;
  volume?: number;
  onVolumeChange?: (volume: number) => void;
  onAbandonSession?: () => void;
  isAbandoning?: boolean;
}

function formatCountdownClock(seconds: number): string {
  if (seconds <= 0) return "00:00:00";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export default function ToeicExamHeader({
  examTitle,
  partNumber,
  currentQuestionNumber,
  totalQuestions,
  remainingTimeSeconds,
  elapsedTimeSeconds = 0,
  onSubmitClick,
  isPracticeMode = false,
  hasTimeLimit = false,
  isPracticeTimeUp = false,
  volume = 0.8,
  onVolumeChange,
  onAbandonSession,
  isAbandoning = false,
}: ToeicExamHeaderProps) {
  const router = useRouter();
  const [isExitDialogOpen, setIsExitDialogOpen] = useState<boolean>(false);
  const [isVolumeOpen, setIsVolumeOpen] = useState<boolean>(false);

  const displaySeconds =
    isPracticeMode && !hasTimeLimit
      ? elapsedTimeSeconds
      : remainingTimeSeconds;

  // Quy tắc đồng hồ ETS: dưới 5 phút là khẩn cấp (chỉ áp dụng cho chế độ đếm ngược toàn bài)
  const isEmergency = !isPracticeMode && remainingTimeSeconds > 0 && remainingTimeSeconds <= 300;
  const isWarning = !isPracticeMode && remainingTimeSeconds > 300 && remainingTimeSeconds <= 600;

  let timerColorClass = "bg-muted/80 text-foreground border-border/80";
  let timerTitle = "Thời gian làm bài";

  if (isPracticeMode) {
    if (!hasTimeLimit) {
      timerColorClass =
        "bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/30 hover:bg-teal-500/20";
      timerTitle = "Thời gian luyện tập (không giới hạn thời gian)";
    } else if (isPracticeTimeUp || remainingTimeSeconds <= 0) {
      timerColorClass =
        "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/40 hover:bg-amber-500/25";
      timerTitle =
        "Đã hết thời gian luyện tập theo mục tiêu - Bạn vẫn có thể tiếp tục làm bài";
    } else {
      timerColorClass =
        "bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/30 hover:bg-teal-500/20";
      timerTitle = "Thời gian luyện tập còn lại (đếm ngược)";
    }
  } else if (isEmergency) {
    timerColorClass =
      "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/40 animate-pulse";
    timerTitle = "Thời gian sắp hết!";
  } else if (isWarning) {
    timerColorClass =
      "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/40";
  }

  return (
    <>
      <header className="h-14 sm:h-16 shrink-0 border-b border-border/70 bg-card/95 backdrop-blur-md text-foreground px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3 select-none z-30 shadow-xs">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExitDialogOpen(true)}
            className="h-9 px-2 sm:px-2.5 text-xs text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 rounded-xl shrink-0"
            title="Rời khỏi phòng thi"
          >
            <LogOut className="size-4 sm:size-3.5 sm:mr-1" />
            <span className="hidden sm:inline">Exit</span>
          </Button>

          <div className="h-5 w-px bg-border/80 hidden sm:block" />

          <div className="flex items-center gap-2 min-w-0">
            {examTitle && (
              <span
                className="hidden md:inline-block max-w-[240px] lg:max-w-[360px] xl:max-w-[460px] truncate text-xs sm:text-sm font-semibold text-foreground"
                title={examTitle}
              >
                {examTitle}
              </span>
            )}

            <span className="text-[11px] bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-full font-bold shrink-0">
              Part {partNumber}
            </span>

            {isPracticeMode && (
              <span className="text-[11px] bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/30 px-2 py-0.5 rounded-full font-bold hidden sm:inline">
                Luyện tập
              </span>
            )}

            <div className="hidden sm:flex items-center px-2.5 py-1 rounded-xl bg-muted/80 border border-border/80 font-mono text-xs font-bold text-foreground">
              Question {currentQuestionNumber} of {totalQuestions}
            </div>
          </div>
        </div>

        <div className="flex items-center">
          <div
            className={cn(
              "flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-mono text-xs font-bold tracking-wider border shadow-2xs select-none",
              timerColorClass
            )}
            title={timerTitle}
          >
            {isPracticeMode && isPracticeTimeUp && hasTimeLimit ? (
              <AlertTriangle className="size-3.5 text-amber-500 shrink-0" />
            ) : isPracticeMode && !hasTimeLimit ? (
              <Timer className="size-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
            ) : (
              <Clock className="size-3.5 text-muted-foreground shrink-0" />
            )}
            <span>{formatCountdownClock(displaySeconds)}</span>
            {isPracticeMode && isPracticeTimeUp && hasTimeLimit && (
              <span className="text-[10px] font-bold uppercase font-mono px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 ml-0.5">
                Hết giờ
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <ReportContentButton
            contextLabel={`${examTitle || "Bài thi TOEIC"} • Part ${partNumber} • Câu ${currentQuestionNumber}`}
            title="Báo lỗi câu hỏi hoặc gửi góp ý"
            className="rounded-xl"
          />

          <div className="hidden sm:inline-flex">
            <ThemeToggle />
          </div>

          {!isPracticeMode && partNumber <= 4 && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsVolumeOpen(!isVolumeOpen)}
                className={cn(
                  "flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors border cursor-pointer",
                  isVolumeOpen
                    ? "bg-primary/10 text-primary border-primary/30"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted border-transparent"
                )}
                title="Chỉnh âm lượng bài nghe"
              >
                <Volume2 className="size-3.5 text-primary" />
                <span className="hidden sm:inline">Volume</span>
              </button>
              {isVolumeOpen && (
                <div className="absolute top-full mt-2 right-0 bg-popover text-popover-foreground border border-border rounded-2xl p-3 shadow-xl z-50 flex items-center gap-2.5 min-w-[170px]">
                  <Volume2 className="size-4 text-muted-foreground shrink-0" />
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={volume}
                    onChange={(e) => onVolumeChange?.(parseFloat(e.target.value))}
                    className="w-full accent-primary cursor-pointer h-1.5 bg-muted rounded-lg"
                  />
                  <span className="text-[10px] font-mono text-muted-foreground w-6">
                    {Math.round(volume * 100)}%
                  </span>
                </div>
              )}
            </div>
          )}

          <Button
            onClick={onSubmitClick}
            variant={isPracticeMode ? "outline" : "default"}
            className={cn(
              "h-9 px-3.5 rounded-xl text-xs font-bold shadow-xs cursor-pointer transition-all hover:scale-105 active:scale-95 ml-1",
              isPracticeMode
                ? "border-teal-500/40 text-teal-700 dark:text-teal-300 hover:bg-teal-500/10 hover:border-teal-500/60"
                : "bg-primary hover:bg-primary/90 text-primary-foreground shadow-primary/25"
            )}
          >
            {isPracticeMode ? (
              <>
                <CheckCircle2 className="size-3.5 mr-1.5 text-teal-600 dark:text-teal-400" />
                <span>Kết thúc</span>
              </>
            ) : (
              <>
                <Send className="size-3.5 mr-1.5" />
                <span>Nộp bài</span>
              </>
            )}
          </Button>
        </div>
      </header>

      {examTitle && (
        <div
          className="md:hidden shrink-0 px-3 py-1 bg-muted/40 border-b border-border/60 text-[11px] font-semibold text-foreground/85 truncate text-center"
          title={examTitle}
        >
          {examTitle}
        </div>
      )}

      <Dialog open={isExitDialogOpen} onOpenChange={setIsExitDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl p-6">
          <DialogHeader className="space-y-2">
            <div className="flex items-center gap-3 pr-6">
              <div className="size-9 rounded-xl shrink-0 bg-destructive/10 text-destructive flex items-center justify-center">
                <AlertTriangle className="size-4.5" />
              </div>
              <DialogTitle className="text-base font-bold">
                Xác nhận rời khỏi bài thi?
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-muted-foreground">
              Bạn có thể lưu tiến độ để quay lại làm tiếp sau, hoặc hủy bỏ phiên làm bài hiện tại.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => setIsExitDialogOpen(false)}
              disabled={isAbandoning}
              className="rounded-xl"
            >
              Tiếp tục làm bài
            </Button>
            {onAbandonSession && (
              <Button
                variant="destructive"
                disabled={isAbandoning}
                onClick={onAbandonSession}
                className="rounded-xl"
              >
                {isAbandoning ? (
                  <>
                    <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                    <span>Đang hủy...</span>
                  </>
                ) : (
                  <span>Hủy phiên</span>
                )}
              </Button>
            )}
            <Button
              variant="secondary"
              disabled={isAbandoning}
              onClick={() => {
                setIsExitDialogOpen(false);
                router.push("/toeic/lr");
              }}
              className="rounded-xl"
            >
              Lưu &amp; rời phòng thi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
