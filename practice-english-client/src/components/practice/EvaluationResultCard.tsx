"use client";

import { useState } from "react";
import {
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  RotateCcw,
  Sparkles,
  ChevronDown,
  Copy,
  Check,
} from "lucide-react";
import { SentenceEvaluationResult } from "@/types/practice";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { AnnotatedSentenceViewer } from "./AnnotatedSentenceViewer";

interface EvaluationResultCardProps {
  result: SentenceEvaluationResult;
  onRetry: () => void;
  onNext: () => void;
  isLastSentence?: boolean;
}

export function EvaluationResultCard({
  result,
  onRetry,
  onNext,
  isLastSentence = false,
}: EvaluationResultCardProps) {
  const [showAlternatives, setShowAlternatives] = useState(false);
  const [copiedKey, setCopiedKey] = useState<"suggested" | "correction" | null>(
    null,
  );

  const handleCopy = (text: string, key: "suggested" | "correction") => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const isPerfect = result.score === 100;
  const isGood = result.isAcceptable || result.score >= 80;

  const hasIssues = result.feedback.issues && result.feedback.issues.length > 0;
  const correctedSentence = result.feedback.correctedSentence;
  const showCorrection = hasIssues && !!correctedSentence;

  const hasAlternatives =
    result.alternativeAnswers && result.alternativeAnswers.length > 0;

  return (
    <Card className="rounded-2xl border-border/80 pt-0 shadow-md overflow-hidden animate-in fade-in-50 duration-300">
      <CardHeader
        className={cn(
          "py-4 px-5 border-b",
          isPerfect
            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400"
            : isGood
              ? "bg-primary/10 border-primary/20 text-primary"
              : "bg-amber-500/10 border-amber-500/20 text-amber-700 dark:text-amber-400",
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {isPerfect ? (
              <CheckCircle2 className="size-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : isGood ? (
              <Sparkles className="size-6 shrink-0 text-primary" />
            ) : (
              <AlertCircle className="size-6 shrink-0 text-amber-600 dark:text-amber-400" />
            )}
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-bold truncate">
                {isPerfect
                  ? "Chính xác tuyệt đối!"
                  : isGood
                    ? "Rất tốt! Diễn đạt tự nhiên"
                    : "Cần cải thiện thêm một chút"}
              </h3>
              {result.feedback.overview && (
                <p className="text-xs sm:text-sm opacity-90 line-clamp-2">
                  {result.feedback.overview}
                </p>
              )}
            </div>
          </div>

          <Badge
            variant="secondary"
            className="text-xs sm:text-sm font-bold px-3 py-1 rounded-lg shrink-0"
          >
            {result.score}/100 điểm
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-5 sm:p-6 space-y-5">
        <div className="space-y-2">
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-muted-foreground">
            Bản dịch của bạn:
          </span>
          <AnnotatedSentenceViewer
            text={result.userTranslation}
            issues={result.feedback.issues}
          />
        </div>

        <div className="rounded-xl border border-primary/20 bg-primary/5 p-3.5 sm:p-4 space-y-3">
          {/* Row 1: Đáp án chuẩn */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                <Sparkles className="size-3.5" />
                Đáp án chuẩn:
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleCopy(result.suggestedAnswer, "suggested")}
                className="size-7 p-0 rounded-lg text-muted-foreground hover:text-foreground hover:bg-primary/10 cursor-pointer"
                title="Sao chép đáp án chuẩn"
              >
                {copiedKey === "suggested" ? (
                  <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="size-3.5" />
                )}
              </Button>
            </div>

            <p className="text-sm sm:text-base font-semibold text-foreground leading-relaxed">
              {result.suggestedAnswer}
            </p>
          </div>

          {/* Row 2: Bản chỉnh sửa nếu có lỗi */}
          {showCorrection && (
            <div className="pt-2.5 border-t border-primary/15 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5" />
                  Bản chỉnh sửa:
                </span>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    handleCopy(correctedSentence!, "correction")
                  }
                  className="size-7 p-0 rounded-lg text-muted-foreground hover:text-foreground hover:bg-emerald-500/10 cursor-pointer"
                  title="Sao chép bản chỉnh sửa"
                >
                  {copiedKey === "correction" ? (
                    <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </Button>
              </div>

              <p className="text-sm sm:text-base font-medium text-foreground leading-relaxed">
                {correctedSentence}
              </p>
            </div>
          )}
        </div>

        {hasAlternatives && (
          <div className="pt-1">
            <button
              onClick={() => setShowAlternatives((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
            >
              <ChevronDown
                className={cn(
                  "size-4 transition-transform duration-200",
                  showAlternatives && "rotate-180",
                )}
              />
              <span>
                {showAlternatives
                  ? "Thu gọn cách diễn đạt khác"
                  : `Xem thêm ${result.alternativeAnswers!.length} cách diễn đạt tương đương`}
              </span>
            </button>

            {showAlternatives && (
              <ul className="mt-2.5 list-disc pl-5 space-y-1.5 text-sm text-muted-foreground animate-in fade-in-50 duration-200">
                {result.alternativeAnswers!.map((alt, i) => (
                  <li key={i} className="leading-relaxed">
                    {alt}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/60">
          <Button
            onClick={onRetry}
            variant="outline"
            size="default"
            className="gap-2 rounded-xl text-sm font-semibold h-10 cursor-pointer"
          >
            <RotateCcw className="size-4" />
            <span>Luyện lại câu này</span>
          </Button>

          <Button
            onClick={onNext}
            variant="default"
            size="default"
            className="gap-2 rounded-xl text-sm font-semibold h-10 px-6 shadow-sm cursor-pointer"
          >
            <span>
              {isLastSentence ? "Xem tổng kết bài viết" : "Câu tiếp theo"}
            </span>
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
