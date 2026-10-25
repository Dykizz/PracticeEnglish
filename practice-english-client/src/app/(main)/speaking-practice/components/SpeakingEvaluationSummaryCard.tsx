"use client";

import React, { useState, useMemo } from "react";
import {
  RotateCcw,
  ChevronDown,
  ChevronUp,
  FileText,
  Copy,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { SpeakingStepsEvaluationResult } from "@/types/speaking-practice";
import { SpeakingCombinedSpeechPlayer } from "@/components/speaking-practice/SpeakingCombinedSpeechPlayer";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface SpeakingEvaluationSummaryCardProps {
  result: SpeakingStepsEvaluationResult;
  onEditSentences?: () => void;
  onResetPractice?: () => void;
}

interface CriteriaCardItemProps {
  label: string;
  desc: string;
  score: number;
  feedback?: string;
  isExpanded: boolean;
  onToggle: () => void;
}

function getScoreColor(score: number): string {
  if (score >= 80) {
    return "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
  }
  if (score >= 65) {
    return "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20";
  }
  if (score >= 50) {
    return "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20";
  }
  return "text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20";
}

function ResetPracticeConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden rounded-2xl border-border/70">
        <div className="p-6 space-y-3">
          <DialogHeader className="space-y-2">
            <DialogTitle className="text-lg font-bold text-foreground">
              Làm lại đề thi từ đầu?
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
              Hành động này sẽ xóa toàn bộ các câu bạn đã viết, ghi chú
              nháp và kết quả chấm điểm hiện tại để bắt đầu lại đề thi này
              từ đầu.
            </DialogDescription>
          </DialogHeader>
        </div>
        <div className="px-6 py-4 bg-muted/20 border-t border-border/60 flex items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="rounded-xl h-9 px-4 text-sm font-medium cursor-pointer"
          >
            Hủy bỏ
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => {
              onOpenChange(false);
              onConfirm();
            }}
            className="rounded-xl h-9 px-4 text-sm font-semibold cursor-pointer shadow-xs gap-1.5"
          >
            <RotateCcw className="size-3.5" />
            <span>Xác nhận làm lại</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CriteriaCardItem({
  label,
  desc,
  score,
  feedback,
  isExpanded,
  onToggle,
}: CriteriaCardItemProps) {
  const scoreColor = getScoreColor(score);

  return (
    <div className="rounded-xl border border-border/50 bg-muted/20 overflow-hidden transition-all">
      <button
        type="button"
        onClick={onToggle}
        className="w-full p-3 sm:p-3.5 flex items-center justify-between text-left hover:bg-muted/40 transition-colors cursor-pointer"
      >
        <div className="space-y-0.5 pr-2">
          <span className="text-sm sm:text-base font-semibold text-foreground flex items-center gap-1.5">
            {label}
          </span>
          <p className="text-xs text-muted-foreground line-clamp-1">{desc}</p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span
            className={cn(
              "text-sm sm:text-base font-bold font-mono px-2.5 py-0.5 rounded-lg border",
              scoreColor
            )}
          >
            {score}/100
          </span>
          <span className="text-muted-foreground">
            {isExpanded ? (
              <ChevronUp className="size-4" />
            ) : (
              <ChevronDown className="size-4" />
            )}
          </span>
        </div>
      </button>

      {isExpanded && (
        <div className="px-3.5 sm:px-4 pb-3.5 pt-1.5 border-t border-border/40 text-sm leading-relaxed animate-in fade-in duration-150 space-y-1">
          <span className="font-semibold text-xs uppercase tracking-wider text-muted-foreground block">
            Lý do chấm điểm
          </span>
          <p className="text-foreground/90 text-sm sm:text-base leading-relaxed">
            {feedback || "Chưa có nhận xét chi tiết cho tiêu chí này."}
          </p>
        </div>
      )}
    </div>
  );
}

export function SpeakingEvaluationSummaryCard({
  result,
  onEditSentences,
  onResetPractice,
}: SpeakingEvaluationSummaryCardProps) {
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [expandedCriteria, setExpandedCriteria] = useState<string | null>(null);
  const [isCopiedTranscript, setIsCopiedTranscript] = useState(false);

  const criteria = [
    {
      id: "grammar",
      label: "Ngữ pháp",
      score: result.scores.grammar,
      feedback: result.scores.grammarFeedback,
      desc: "Độ chính xác các thì, cấu trúc câu, mạo từ & giới từ",
    },
    {
      id: "vocabulary",
      label: "Từ vựng",
      score: result.scores.vocabulary,
      feedback: result.scores.vocabularyFeedback,
      desc: "Độ phong phú và chuẩn xác của từ ngữ miêu tả tranh",
    },
    {
      id: "taskCompletion",
      label: "Bám sát tranh",
      score: result.scores.taskCompletion,
      feedback: result.scores.taskCompletionFeedback,
      desc: "Mức độ miêu tả đúng trọng tâm, đối tượng & hành động trong tranh",
    },
    {
      id: "cohesion",
      label: "Mạch lạc & Liên kết",
      score: result.scores.cohesion,
      feedback: result.scores.cohesionFeedback,
      desc: "Trật tự miêu tả logic & các liên từ định vị không gian",
    },
  ];

  // Phân tích tốc độ nói và dung lượng bài nói theo mốc chuẩn 30 giây TOEIC
  const paceAnalysis = useMemo(() => {
    if (!result.transcribedText) return null;
    const words = result.transcribedText.trim().split(/\s+/).filter(Boolean);
    const count = words.length;
    // Thời lượng nói chuẩn của TOEIC Speaking Part 2 là 30 giây (0.5 phút)
    const wpm = Math.round((count / 30) * 60);

    if (count < 35) {
      return {
        count,
        wpm,
        status: "slow" as const,
        label: "Hơi chậm",
        badgeColor: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
        dotColor: "bg-amber-500",
        hint: "Nên bổ sung thêm câu miêu tả đồ vật hoặc hậu cảnh",
      };
    }
    if (count <= 65) {
      return {
        count,
        wpm,
        status: "ideal" as const,
        label: "Lý tưởng",
        badgeColor: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        dotColor: "bg-emerald-500",
        hint: "Dung lượng vừa vặn và thời gian ngắt nghỉ tự nhiên",
      };
    }
    return {
      count,
      wpm,
      status: "fast" as const,
      label: "Hơi nhanh",
      badgeColor: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
      dotColor: "bg-blue-500",
      hint: "Cần chú ý ngắt nghỉ rõ ràng để phát âm tròn vành rõ chữ",
    };
  }, [result.transcribedText]);

  // Định dạng điểm quy đổi TOEIC gọn gàng (VD: 110-120 TOEIC)
  const formattedToeicLevel = useMemo(() => {
    if (!result.estimatedToeicLevel) return null;
    const cleaned = result.estimatedToeicLevel
      .replace(/^Level\s*\d+\s*/i, "")
      .replace(/[()]/g, "")
      .replace(/\/200/g, "")
      .trim();
    return cleaned.includes("TOEIC") ? cleaned : `${cleaned} TOEIC`;
  }, [result.estimatedToeicLevel]);

  const handleCopyTranscript = () => {
    if (!result.transcribedText) return;
    navigator.clipboard.writeText(result.transcribedText);
    setIsCopiedTranscript(true);
    setTimeout(() => setIsCopiedTranscript(false), 2000);
  };

  return (
    <Card className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6 space-y-4 sm:space-y-5 shadow-xs">
      {/* Header Điểm tổng & Nút làm lại */}
      <div className="flex items-center justify-between border-b border-border/50 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="text-3xl font-black text-foreground tracking-tight">
            {result.overallScore}
            <span className="text-sm font-normal text-muted-foreground ml-0.5">
              /100
            </span>
          </span>
          {formattedToeicLevel && (
            <span className="px-2 py-0.5 rounded-md font-semibold text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              {formattedToeicLevel}
            </span>
          )}
        </div>

        {onResetPractice && (
          <>
            <Button
              size="xs"
              variant="ghost"
              onClick={() => setShowResetConfirm(true)}
              className="rounded-lg text-xs font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer h-7 px-2 gap-1 transition-colors"
            >
              <RotateCcw className="size-3" />
              <span>Làm lại</span>
            </Button>

            <ResetPracticeConfirmDialog
              open={showResetConfirm}
              onOpenChange={setShowResetConfirm}
              onConfirm={onResetPractice}
            />
          </>
        )}
      </div>

      {/* 4 tiêu chí đánh giá cốt lõi theo chuẩn ETS */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-base sm:text-lg font-bold text-foreground">
            4 Tiêu chí đánh giá (Thang 100)
          </span>
          <span className="text-xs sm:text-sm text-muted-foreground">
            Bấm để xem lý do chấm
          </span>
        </div>

        <div className="space-y-2">
          {criteria.map((item) => (
            <CriteriaCardItem
              key={item.id}
              label={item.label}
              desc={item.desc}
              score={item.score}
              feedback={item.feedback}
              isExpanded={expandedCriteria === item.id}
              onToggle={() =>
                setExpandedCriteria((prev) => (prev === item.id ? null : item.id))
              }
            />
          ))}
        </div>
      </div>

      {/* Bài nói của bạn */}
      {result.transcribedText && (
        <div className="p-3.5 sm:p-4 pb-2.5 sm:pb-3 bg-muted/20 rounded-xl space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-bold text-sm sm:text-base text-foreground flex items-center gap-2">
              <FileText className="size-4 text-primary" />
              Bài nói của bạn
            </span>
            <Button
              size="xs"
              variant="ghost"
              onClick={handleCopyTranscript}
              className="h-7 px-2.5 text-xs text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer font-medium"
            >
              {isCopiedTranscript ? (
                <Check className="size-3.5 text-emerald-500" />
              ) : (
                <Copy className="size-3.5" />
              )}
              <span>{isCopiedTranscript ? "Đã chép" : "Sao chép"}</span>
            </Button>
          </div>

          <p className="text-base sm:text-lg text-foreground font-serif italic leading-relaxed select-text">
            &ldquo;{result.transcribedText}&rdquo;
          </p>

          {/* Widget Phân tích tốc độ & Dung lượng bài nói */}
          {paceAnalysis && (
            <div className="pt-2 border-t border-border/30 flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-muted-foreground whitespace-nowrap">
                <span className="font-medium">
                  <span className="font-bold text-foreground font-mono">{paceAnalysis.count}</span> từ
                </span>
                <span className="text-border/80">•</span>
                <span className="font-medium">
                  <span className="font-bold text-foreground font-mono">~{paceAnalysis.wpm}</span> WPM
                </span>
              </div>

              <span
                className={cn(
                  "px-2 py-0.5 rounded-md font-medium text-[11px] sm:text-xs flex items-center gap-1.5 shrink-0 whitespace-nowrap",
                  paceAnalysis.badgeColor
                )}
                title={paceAnalysis.hint}
              >
                <span className={cn("size-1.5 rounded-full shrink-0", paceAnalysis.dotColor)} />
                {paceAnalysis.label}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Nhận xét tổng quan của AI */}
      <div className="space-y-1.5 border-t border-border/50 pt-3">
        <h4 className="font-bold text-foreground text-sm sm:text-base">
          Nhận xét tổng quan:
        </h4>
        <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
          {result.overallFeedback}
        </p>
      </div>

      {/* Trình phát bài mẫu hoàn chỉnh */}
      <SpeakingCombinedSpeechPlayer
        englishText={result.combinedSpeech || ""}
        vietnameseText={result.combinedSpeechVi}
        className="pt-2 border-t border-border/60"
      />

      {onEditSentences && (
        <div className="pt-2 border-t border-border/50">
          <Button
            type="button"
            variant="default"
            onClick={onEditSentences}
            className="w-full rounded-xl h-10 text-sm font-bold cursor-pointer"
          >
            Sửa lại câu để chấm lại
          </Button>
        </div>
      )}
    </Card>
  );
}
