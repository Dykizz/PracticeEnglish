"use client";

import { Loader2, Square, Sparkles, Volume2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AudioJobStatusDto } from "@/types/audio-job";

interface ArticleAudioProgressCardProps {
  isGeneratingBulkAudio: boolean;
  audioJob?: AudioJobStatusDto | null;
  onCancelBulkAudio?: () => void;
  isCancelling?: boolean;
  totalAudioTargets: number;
  currentAudioTargets: number;
  isAllAudioGenerated: boolean;
  onBulkGenerateAudio?: () => void;
  sentenceAudioCount: number;
  totalSentences: number;
  vocabAudioCount: number;
  vocabExampleCount: number;
}

export function ArticleAudioProgressCard({
  isGeneratingBulkAudio,
  audioJob,
  onCancelBulkAudio,
  isCancelling = false,
  totalAudioTargets,
  currentAudioTargets,
  isAllAudioGenerated,
  onBulkGenerateAudio,
  sentenceAudioCount,
  totalSentences,
  vocabAudioCount,
  vocabExampleCount,
}: ArticleAudioProgressCardProps) {
  if (isGeneratingBulkAudio && audioJob) {
    const total = audioJob.total || 1;
    const completed = audioJob.completed || 0;
    const percent = Math.min(100, Math.round((completed / total) * 100));

    return (
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 dark:bg-amber-500/10 p-4 shadow-xs space-y-3 transition-all animate-in fade-in-50">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-xl bg-amber-500/15 flex items-center justify-center shrink-0">
              <Loader2 className="size-4 text-amber-600 dark:text-amber-400 animate-spin" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-foreground">
                  Đang tạo âm thanh ngầm (Background Job)
                </span>
                <Badge
                  variant="outline"
                  className="bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30 text-[11px] font-bold px-2 py-0.5"
                >
                  {percent}%
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {audioJob.currentItemName
                  ? `Đang xử lý: ${audioJob.currentItemName}`
                  : `Đã hoàn thành ${completed}/${total} mục âm thanh...`}
                {" • Bạn có thể chuyển sang trang khác mà không bị gián đoạn."}
              </p>
            </div>
          </div>

          {onCancelBulkAudio && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onCancelBulkAudio}
              disabled={isCancelling}
              className="rounded-xl h-8 px-3 text-xs gap-1.5 font-semibold text-destructive hover:bg-destructive/10 border-destructive/30 shrink-0 cursor-pointer"
            >
              {isCancelling ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Square className="size-3 fill-destructive" />
              )}
              <span>{isCancelling ? "Đang dừng..." : "Dừng tác vụ"}</span>
            </Button>
          )}
        </div>

        <Progress value={percent} className="h-2 bg-amber-500/20" />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="size-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <Volume2 className="size-4 text-primary" />
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-foreground">Âm thanh giọng đọc</span>
            {isAllAudioGenerated ? (
              <Badge
                variant="outline"
                className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 text-xs font-semibold gap-1"
              >
                <CheckCircle2 className="size-3 text-emerald-500" />
                <span>Hoàn chỉnh 100%</span>
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="bg-primary/10 text-primary border-primary/20 text-xs font-semibold"
              >
                {currentAudioTargets}/{totalAudioTargets} mục đã có âm thanh
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Câu bài đọc: {sentenceAudioCount}/{totalSentences}
            {vocabExampleCount > 0 && ` • Ví dụ từ vựng: ${vocabAudioCount}/${vocabExampleCount}`}
          </p>
        </div>
      </div>

      {onBulkGenerateAudio && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onBulkGenerateAudio}
          disabled={isAllAudioGenerated}
          className="rounded-xl h-9 px-3.5 text-xs sm:text-sm gap-1.5 font-semibold text-emerald-700 dark:text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/10 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          <Sparkles className="size-4 text-amber-500" />
          <span>
            {isAllAudioGenerated ? "Đã có đủ âm thanh" : "Tạo âm thanh tự động (Chạy ngầm)"}
          </span>
        </Button>
      )}
    </div>
  );
}

