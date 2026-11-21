"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { toeicService } from "@/services/toeic-service";
import { useAuthStore } from "@/store/use-auth-store";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ALL_TOEIC_PARTS } from "@/types/toeic";
import {
  ToeicExamMode,
  ToeicPartNumber,
} from "@/types/toeic-dto";
import {
  calculateSelectedQuestionsCount,
  hasActiveSessionProgress,
} from "../utils/toeic-session-utils";
import {
  Sparkles,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface ToeicPreExamTarget {
  id: string;
  title: string;
  slug?: string | null;
  durationMinutes: number;
  availableParts?: ToeicPartNumber[];
}

interface ToeicPreExamModalProps {
  exam: ToeicPreExamTarget | null;
  isOpen: boolean;
  onClose: () => void;
}

const RECOMMENDED_PART_MINUTES: Record<ToeicPartNumber, number> = {
  1: 4,   // 6 câu
  2: 10,  // 25 câu
  3: 17,  // 39 câu
  4: 14,  // 30 câu
  5: 12,  // 30 câu
  6: 8,   // 16 câu
  7: 55,  // 54 câu
};

function calculateRecommendedMinutes(parts: ToeicPartNumber[]): number {
  return parts.reduce((sum, p) => sum + RECOMMENDED_PART_MINUTES[p], 0);
}

const ALL_PARTS = ALL_TOEIC_PARTS;

const LISTENING_PARTS: ToeicPartNumber[] = [
  ToeicPartNumber.Part1,
  ToeicPartNumber.Part2,
  ToeicPartNumber.Part3,
  ToeicPartNumber.Part4,
];

const READING_PARTS: ToeicPartNumber[] = [
  ToeicPartNumber.Part5,
  ToeicPartNumber.Part6,
  ToeicPartNumber.Part7,
];

export default function ToeicPreExamModal({
  exam,
  isOpen,
  onClose,
}: ToeicPreExamModalProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const [mode, setMode] = useState<ToeicExamMode>(ToeicExamMode.Full);
  const [selectedParts, setSelectedParts] = useState<ToeicPartNumber[]>(ALL_PARTS);
  const [customDuration, setCustomDuration] = useState<number>(120);
  const [durationInput, setDurationInput] = useState<string>("120");
  const [isNoTimeLimit, setIsNoTimeLimit] = useState<boolean>(false);

  const examSlugOrId = exam ? exam.slug || exam.id : "";

  const sessionQuery = useQuery({
    queryKey: ["toeic", "session", examSlugOrId, mode],
    queryFn: () => toeicService.getSession(examSlugOrId, mode),
    enabled: isOpen && Boolean(examSlugOrId) && Boolean(user),
    retry: false,
  });

  const clearSessionMutation = useMutation({
    mutationFn: () => toeicService.clearSession(examSlugOrId, mode),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ["toeic", "session", examSlugOrId, mode] });
      queryClient.invalidateQueries({ queryKey: ["toeic", "session"] });
      queryClient.invalidateQueries({ queryKey: ["toeic", "catalog"] });
    },
  });

  if (!exam) return null;

  const availableParts =
    exam.availableParts && exam.availableParts.length > 0
      ? exam.availableParts
      : ALL_PARTS;

  const activeSession = hasActiveSessionProgress(sessionQuery.data)
    ? sessionQuery.data!
    : null;
  const activeAnsweredCount = activeSession
    ? Object.values(activeSession.answers ?? {}).filter(
        (v) => v !== null && v !== undefined
      ).length
    : 0;

  const recommendedMinutes = calculateRecommendedMinutes(selectedParts);
  const selectedQuestionsCount = calculateSelectedQuestionsCount(selectedParts);

  const applyDuration = (minutes: number) => {
    setIsNoTimeLimit(false);
    setCustomDuration(minutes);
    setDurationInput(String(minutes));
  };

  const applyPartsSelection = (nextParts: ToeicPartNumber[]) => {
    setSelectedParts(nextParts);
    if (!isNoTimeLimit) {
      const nextMinutes = calculateRecommendedMinutes(nextParts);
      setCustomDuration(nextMinutes);
      setDurationInput(String(nextMinutes));
    }
  };

  const togglePart = (part: ToeicPartNumber) => {
    if (!availableParts.includes(part)) return;
    const nextParts = selectedParts.includes(part)
      ? selectedParts.length === 1
        ? selectedParts
        : selectedParts.filter((p) => p !== part)
      : [...selectedParts, part].sort((a, b) => a - b);
    applyPartsSelection(nextParts);
  };

  const handleSelectAllParts = () => {
    applyPartsSelection(availableParts);
  };

  const handleSelectListeningOnly = () => {
    const next = LISTENING_PARTS.filter((p) => availableParts.includes(p));
    if (next.length > 0) applyPartsSelection(next);
  };

  const handleSelectReadingOnly = () => {
    const next = READING_PARTS.filter((p) => availableParts.includes(p));
    if (next.length > 0) applyPartsSelection(next);
  };

  const navigateToExam = (parts: ToeicPartNumber[], duration: number) => {
    onClose();
    const partsQuery = parts.join(",");
    router.push(
      `/toeic/lr/${examSlugOrId}?mode=${mode}&parts=${partsQuery}&duration=${duration}`
    );
  };

  const handleStartFresh = async () => {
    if (activeSession) {
      try {
        await clearSessionMutation.mutateAsync();
      } catch {
        toast.error("Không thể xóa phiên làm bài cũ. Vui lòng thử lại.");
        return;
      }
    }
    const durationQuery =
      mode === ToeicExamMode.Full
        ? exam.durationMinutes
        : isNoTimeLimit
          ? 0
          : customDuration;
    navigateToExam(selectedParts, durationQuery);
  };

  const handleResumeSession = () => {
    if (!activeSession) return;
    const parts = activeSession.selectedParts?.length
      ? activeSession.selectedParts
      : ALL_PARTS;
    const duration =
      activeSession.totalDurationSeconds > 0
        ? Math.round(activeSession.totalDurationSeconds / 60)
        : 0;
    navigateToExam(parts, duration);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-2xl p-4 sm:p-6">
        <DialogHeader className="space-y-1 pr-6">
          <DialogTitle className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
            {exam.title}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Chọn chế độ làm bài phù hợp với mục tiêu của bạn.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 my-2">
          <button
            type="button"
            onClick={() => {
              setMode(ToeicExamMode.Full);
              applyPartsSelection(availableParts);
            }}
            className={cn(
              "relative text-left p-3.5 rounded-xl border-2 transition-all cursor-pointer",
              mode === ToeicExamMode.Full
                ? "border-primary bg-primary/5 shadow-2xs"
                : "border-border/70 hover:border-border hover:bg-muted/40"
            )}
          >
            {mode === ToeicExamMode.Full && (
              <CheckCircle2 className="absolute right-3 top-3 size-4 text-primary" />
            )}
            <h4 className="text-sm font-bold text-foreground mb-1 pr-5">
              Thi thử Full Test
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              200 câu • 120 phút (Listening 45p, Reading 75p). Mô phỏng thi thật, không tua audio.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setMode(ToeicExamMode.Practice)}
            className={cn(
              "relative text-left p-3.5 rounded-xl border-2 transition-all cursor-pointer",
              mode === ToeicExamMode.Practice
                ? "border-primary bg-primary/5 shadow-2xs"
                : "border-border/70 hover:border-border hover:bg-muted/40"
            )}
          >
            {mode === ToeicExamMode.Practice && (
              <CheckCircle2 className="absolute right-3 top-3 size-4 text-primary" />
            )}
            <h4 className="text-sm font-bold text-foreground mb-1 pr-5">
              Luyện theo từng Part
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Tự chọn Part và thời gian làm bài. Hỗ trợ tua audio và xem giải thích chi tiết ngay.
            </p>
          </button>
        </div>

        {mode === ToeicExamMode.Practice && (
          <div className="space-y-3.5 bg-muted/40 border border-border/60 rounded-xl p-3.5 text-xs">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="font-semibold text-foreground">
                Chọn Part ({selectedQuestionsCount} câu):
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleSelectAllParts}
                  className="px-2 py-0.5 rounded-md bg-background hover:bg-muted text-muted-foreground text-2xs font-medium border cursor-pointer transition-colors"
                >
                  Tất cả
                </button>
                <button
                  type="button"
                  onClick={handleSelectListeningOnly}
                  disabled={!LISTENING_PARTS.some((p) => availableParts.includes(p))}
                  className="px-2 py-0.5 rounded-md bg-background hover:bg-muted text-muted-foreground text-2xs font-medium border cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Listening (1-4)
                </button>
                <button
                  type="button"
                  onClick={handleSelectReadingOnly}
                  disabled={!READING_PARTS.some((p) => availableParts.includes(p))}
                  className="px-2 py-0.5 rounded-md bg-background hover:bg-muted text-muted-foreground text-2xs font-medium border cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Reading (5-7)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
              {ALL_PARTS.map((p) => {
                const isAvailable = availableParts.includes(p);
                const isSelected = isAvailable && selectedParts.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => togglePart(p)}
                    className={cn(
                      "flex items-center justify-center px-2 py-2 rounded-lg border text-xs transition-all",
                      !isAvailable
                        ? "bg-muted/50 text-muted-foreground/50 border-border/40 cursor-not-allowed"
                        : isSelected
                          ? "bg-primary text-primary-foreground border-primary font-semibold cursor-pointer"
                          : "bg-background text-foreground border-border/80 hover:bg-muted font-medium cursor-pointer"
                    )}
                  >
                    Part {p}
                  </button>
                );
              })}
            </div>

            <div className="pt-2.5 border-t border-border/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-foreground">Thời gian làm bài:</span>
                <span className="text-primary font-bold">
                  {isNoTimeLimit ? "Không giới hạn" : `${customDuration} phút`}
                </span>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => applyDuration(recommendedMinutes)}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1 cursor-pointer",
                    !isNoTimeLimit && customDuration === recommendedMinutes
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30 hover:bg-amber-500/20"
                  )}
                  title={`Thời gian tiêu chuẩn khuyến nghị cho ${selectedQuestionsCount} câu hỏi đã chọn`}
                >
                  <Sparkles className="size-3" />
                  <span>Gợi ý: {recommendedMinutes}p</span>
                </button>

                {[15, 30, 45, 60]
                  .filter((mins) => mins !== recommendedMinutes)
                  .map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => applyDuration(mins)}
                      className={cn(
                        "px-2.5 py-1 rounded-lg text-xs font-medium border transition-all cursor-pointer",
                        !isNoTimeLimit && customDuration === mins
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background text-muted-foreground border-border/70 hover:bg-muted"
                      )}
                    >
                      {mins}p
                    </button>
                  ))}

                <button
                  type="button"
                  onClick={() => setIsNoTimeLimit(true)}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-xs font-medium border transition-all cursor-pointer",
                    isNoTimeLimit
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background text-muted-foreground border-border/70 hover:bg-muted"
                  )}
                >
                  Không giới hạn
                </button>

                <div className="flex items-center gap-1.5 ml-auto">
                  <Input
                    type="number"
                    min={1}
                    max={300}
                    value={isNoTimeLimit ? "" : durationInput}
                    placeholder="Số phút"
                    onChange={(e) => {
                      const raw = e.target.value;
                      setDurationInput(raw);
                      setIsNoTimeLimit(false);
                      const parsed = Number(raw);
                      if (raw.trim() !== "" && !Number.isNaN(parsed) && parsed >= 1) {
                        setCustomDuration(Math.min(300, Math.floor(parsed)));
                      }
                    }}
                    onBlur={() => {
                      if (isNoTimeLimit) return;
                      const parsed = Number(durationInput);
                      const clamped =
                        durationInput.trim() === "" || Number.isNaN(parsed) || parsed < 1
                          ? recommendedMinutes
                          : Math.min(300, Math.floor(parsed));
                      setCustomDuration(clamped);
                      setDurationInput(String(clamped));
                    }}
                    className="w-20 h-7 px-2 text-xs font-semibold text-center rounded-lg tabular-nums bg-background"
                    aria-label="Nhập số phút làm bài"
                  />
                  <span className="text-xs text-muted-foreground">phút</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSession && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/8 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-300 flex flex-wrap items-center justify-between gap-2">
            <span>
              Bạn đang có phiên{" "}
              <strong>{mode === ToeicExamMode.Full ? "Full Test" : "Luyện tập"}</strong>{" "}
              làm dở (đã làm <strong>{activeAnsweredCount}</strong> câu).
            </span>
          </div>
        )}

        <DialogFooter className="mx-0 mb-0 px-0 pb-0 mt-2 pt-3 bg-transparent border-t border-border/40 flex-row items-center justify-end gap-2 flex-wrap">
          <Button variant="outline" onClick={onClose} className="rounded-xl cursor-pointer h-9">
            Hủy
          </Button>
          {activeSession ? (
            <>
              <Button
                variant="outline"
                onClick={handleStartFresh}
                disabled={clearSessionMutation.isPending}
                className="rounded-xl cursor-pointer h-9"
              >
                Làm mới từ đầu
              </Button>
              <Button
                onClick={handleResumeSession}
                className="rounded-xl font-semibold shadow-xs cursor-pointer h-9"
              >
                <span>Tiếp tục làm tiếp</span>
                <ArrowRight className="size-4 ml-1.5" />
              </Button>
            </>
          ) : (
            <Button
              onClick={handleStartFresh}
              className="rounded-xl font-semibold shadow-xs cursor-pointer h-9"
            >
              <span>Bắt đầu làm bài</span>
              <ArrowRight className="size-4 ml-1.5" />
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

