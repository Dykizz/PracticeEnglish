"use client";

import { useState } from "react";
import {
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  RotateCcw,
  Sparkles,
  ChevronDown,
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

  const isPerfect = result.isExactMatch || result.similarityScore === 100;
  const isGood = result.isAcceptable || result.similarityScore >= 80;

  const hasIssues = result.feedback.issues && result.feedback.issues.length > 0;
  const showFallbackGrammarErrors =
    !hasIssues &&
    result.feedback.grammarErrors &&
    result.feedback.grammarErrors.length > 0;

  const hasDistinctRephrase =
    result.feedback.naturalRephrase &&
    result.feedback.naturalRephrase.trim().toLowerCase() !==
      result.suggestedAnswer.trim().toLowerCase();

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
            {result.similarityScore}% tương đồng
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

        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 sm:p-5 space-y-3">
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
            <Sparkles className="size-4" />
            Đáp án chuẩn:
          </span>

          <p className="text-base sm:text-lg font-semibold text-foreground leading-relaxed select-none">
            {result.suggestedAnswer}
          </p>

          {hasDistinctRephrase && (
            <div className="pt-2.5 border-t border-primary/15 flex flex-col sm:flex-row sm:items-baseline gap-2 text-sm">
              <Badge
                variant="outline"
                className="w-fit text-xs font-semibold text-emerald-700 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 rounded"
              >
                Gợi ý bản ngữ
              </Badge>
              <span className="text-muted-foreground italic text-sm sm:text-base select-none">
                &quot;{result.feedback.naturalRephrase}&ldquo;
              </span>
            </div>
          )}
        </div>

        {showFallbackGrammarErrors && (
          <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-sm text-destructive space-y-1.5">
            <span className="font-bold flex items-center gap-1.5">
              <AlertCircle className="size-4" /> Lưu ý ngữ pháp:
            </span>
            <ul className="list-disc pl-5 space-y-1">
              {result.feedback.grammarErrors!.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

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
              <ul className="mt-2.5 list-disc pl-5 space-y-1.5 text-sm text-muted-foreground animate-in fade-in-50 duration-200 select-none">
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
