"use client";

import { useState } from "react";
import {
  ArrowRight,
  RotateCcw,
  Sparkles,
  Copy,
  Check,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  PictureSentenceEvaluationResult,
  PictureSampleAnswerItem,
} from "@/types/picture-practice";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AnnotatedSentenceViewer } from "@/components/practice/AnnotatedSentenceViewer";
import { cn } from "@/lib/utils";

interface PictureEvaluationResultCardProps {
  result: PictureSentenceEvaluationResult;
  onRetry: () => void;
  onNext: () => void;
  isLastSentence?: boolean;
}

export function PictureEvaluationResultCard({
  result,
  onRetry,
  onNext,
  isLastSentence = false,
}: PictureEvaluationResultCardProps) {
  const [showSamples, setShowSamples] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedRephrase, setCopiedRephrase] = useState(false);

  const { score, bothWordsUsed, userAnswer, sampleAnswers = [], feedback } = result;

  const isPerfect = score === 3;
  const isGood = score === 2;

  const handleCopy = (text: string, index?: number) => {
    navigator.clipboard.writeText(text);
    if (typeof index === "number") {
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } else {
      setCopiedRephrase(true);
      setTimeout(() => setCopiedRephrase(false), 2000);
    }
  };

  return (
    <Card className="rounded-2xl border-border/80 pt-0 shadow-md overflow-hidden animate-in fade-in-50 duration-300">
      <CardHeader
        className={cn(
          "py-3.5 px-4 sm:px-5 border-b",
          isPerfect
            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400"
            : isGood
              ? "bg-primary/10 border-primary/20 text-primary"
              : "bg-amber-500/10 border-amber-500/20 text-amber-700 dark:text-amber-400",
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {isPerfect ? (
              <CheckCircle2 className="size-5 sm:size-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : isGood ? (
              <Sparkles className="size-5 sm:size-6 shrink-0 text-primary" />
            ) : (
              <AlertCircle className="size-5 sm:size-6 shrink-0 text-amber-600 dark:text-amber-400" />
            )}
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold truncate">
                {isPerfect
                  ? "Chính xác tuyệt đối!"
                  : isGood
                    ? "Rất tốt! Đạt chuẩn ETS"
                    : "Cần cải thiện thêm"}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Badge
              variant="outline"
              className={cn(
                "text-xs font-semibold px-2.5 py-0.5 border rounded-lg hidden sm:inline-flex",
                bothWordsUsed
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                  : "bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30",
              )}
            >
              {bothWordsUsed ? "✓ Đủ 2 từ khóa" : "✗ Chưa đủ từ khóa"}
            </Badge>

            <Badge
              variant="secondary"
              className="text-xs sm:text-sm font-bold px-2.5 py-0.5 rounded-lg shrink-0 shadow-2xs"
            >
              {score}/3 điểm
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-5 space-y-4">
        {/* 1. Câu viết của người dùng */}
        <div className="space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Câu viết của bạn:
          </span>

          <AnnotatedSentenceViewer
            text={userAnswer}
            issues={feedback.issues}
            hideEmptyMessage={true}
          />
        </div>

        {/* 2. Nhận xét & Lý do chấm điểm */}
        {(feedback.overview || feedback.scoreExplanation) && (
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Nhận xét:
            </span>
            <div className="rounded-xl bg-muted/30 border border-border/50 p-3.5 sm:p-4 space-y-2.5">
              {feedback.overview && (
                <p className="text-xs sm:text-sm font-medium text-foreground leading-relaxed">
                  {feedback.overview}
                </p>
              )}

              {feedback.scoreExplanation && (
                <div
                  className={cn(
                    "text-xs sm:text-sm text-muted-foreground leading-relaxed",
                    feedback.overview && "pt-2.5 border-t border-border/40",
                  )}
                >
                  <span className="font-semibold text-foreground mr-1.5">
                    Lý do chấm điểm (Chuẩn ETS):
                  </span>
                  <span>{feedback.scoreExplanation}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. Gợi ý viết lại tự nhiên */}
        {feedback.naturalRephrase && (
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="size-3.5 text-primary" />
              Gợi ý viết lại tự nhiên:
            </span>
            <div className="p-3.5 sm:p-4 rounded-xl bg-primary/5 border border-primary/20 space-y-1.5">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm sm:text-base font-semibold text-primary italic leading-relaxed">
                  &ldquo;{feedback.naturalRephrase}&rdquo;
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleCopy(feedback.naturalRephrase)}
                  className="size-7 p-0 rounded-lg shrink-0 text-muted-foreground hover:text-foreground mt-0.5 cursor-pointer"
                  title="Sao chép câu tiếng Anh"
                >
                  {copiedRephrase ? (
                    <Check className="size-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </Button>
              </div>

              {feedback.naturalRephraseVietnamese && (
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {feedback.naturalRephraseVietnamese}
                </p>
              )}
            </div>
          </div>
        )}

        {/* 4. Các câu mẫu tham khảo */}
        {sampleAnswers.length > 0 && (
          <div className="space-y-2">
            <button
              onClick={() => setShowSamples(!showSamples)}
              className="flex items-center justify-between w-full text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors cursor-pointer py-1"
            >
              <span>Các câu mẫu tham khảo ({sampleAnswers.length})</span>
              <ChevronDown
                className={cn(
                  "size-4 transition-transform duration-200",
                  showSamples && "rotate-180",
                )}
              />
            </button>

            {showSamples && (
              <div className="space-y-2 animate-in fade-in-50 duration-200">
                {sampleAnswers.map((sample, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-muted/30 border border-border/50 flex items-start justify-between gap-3 text-sm"
                  >
                    <div className="space-y-1 min-w-0">
                      <span className="text-xs sm:text-sm font-medium text-foreground block leading-snug">
                        {sample.english}
                      </span>
                      {sample.vietnamese && (
                        <span className="text-xs text-muted-foreground block leading-relaxed">
                          {sample.vietnamese}
                        </span>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopy(sample.english, idx)}
                      className="size-7 p-0 rounded-lg shrink-0 text-muted-foreground hover:text-foreground mt-0.5 cursor-pointer"
                      title="Sao chép câu mẫu"
                    >
                      {copiedIndex === idx ? (
                        <Check className="size-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 5. Nút điều hướng chuyển câu */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-3 border-t border-border/60">
          <Button
            variant="outline"
            size="default"
            onClick={onRetry}
            className="w-full sm:w-auto gap-2 rounded-xl text-xs sm:text-sm font-semibold h-9 sm:h-10 px-4 cursor-pointer"
          >
            <RotateCcw className="size-4 text-muted-foreground" />
            <span>Luyện lại câu này</span>
          </Button>

          <Button
            variant="default"
            size="default"
            onClick={onNext}
            className="w-full sm:w-auto gap-2 rounded-xl text-xs sm:text-sm font-semibold h-9 sm:h-10 px-5 shadow-xs cursor-pointer"
          >
            <span>
              {isLastSentence ? "Hoàn thành bài luyện" : "Câu tiếp theo"}
            </span>
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
