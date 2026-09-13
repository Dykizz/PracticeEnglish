"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Sparkles,
  RotateCcw,
  Languages,
  Award,
  BookOpen,
  Target,
  Lightbulb,
} from "lucide-react";
import { WritingEvaluationResult } from "@/types/practice";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { AnnotatedSentenceViewer } from "@/components/practice/AnnotatedSentenceViewer";
import { BilingualParagraphViewer } from "@/components/practice/BilingualParagraphViewer";

interface FullWritingResultCardProps {
  result: WritingEvaluationResult;
  userContent: string;
  onRetry?: () => void;
  retryLabel?: string;
  retryIcon?: React.ReactNode;
}

export function FullWritingResultCard({
  result,
  userContent,
  onRetry,
  retryLabel = "Viết lại bài khác",
  retryIcon,
}: FullWritingResultCardProps) {
  const [showVietnamesePolish, setShowVietnamesePolish] = useState(false);
  const [activeTab, setActiveTab] = useState<"feedback" | "polish">("feedback");

  const isHigh = result.score >= 80;
  const isAcceptable = result.isAcceptable;

  return (
    <Card className="rounded-2xl border-border/80 pt-0 shadow-md overflow-hidden animate-in fade-in-50 duration-300">
      <CardHeader
        className={cn(
          "py-4 px-5 border-b",
          isHigh
            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400"
            : isAcceptable
              ? "bg-primary/10 border-primary/20 text-primary"
              : "bg-amber-500/10 border-amber-500/20 text-amber-700 dark:text-amber-400"
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "p-2 rounded-xl border flex items-center justify-center shadow-xs",
                isHigh
                  ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-600 dark:text-emerald-300"
                  : isAcceptable
                    ? "bg-primary/20 border-primary/30 text-primary"
                    : "bg-amber-500/20 border-amber-500/30 text-amber-600 dark:text-amber-300"
              )}
            >
              {isHigh ? (
                <Award className="size-5" />
              ) : isAcceptable ? (
                <CheckCircle2 className="size-5" />
              ) : (
                <Sparkles className="size-5" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base sm:text-lg">
                  {isHigh
                    ? "Bài viết xuất sắc!"
                    : isAcceptable
                      ? "Bài viết đạt yêu cầu"
                      : "Cần cải thiện thêm"}
                </span>
                <Badge
                  variant={isHigh ? "default" : isAcceptable ? "secondary" : "destructive"}
                  className="font-bold px-2.5 py-0.5 text-xs"
                >
                  {result.score}/100 điểm
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Đánh giá bởi AI Examiner dựa trên độ mạch lạc, ngữ pháp và văn phong
              </p>
            </div>
          </div>

          {onRetry && (
            <Button
              onClick={onRetry}
              variant="outline"
              size="sm"
              className="rounded-xl gap-1.5 cursor-pointer hover:bg-background shadow-2xs"
            >
              {retryIcon ?? <RotateCcw className="size-3.5" />}
              <span>{retryLabel}</span>
            </Button>
          )}
        </div>
      </CardHeader>

      <div className="flex items-center gap-2 border-b border-border/70 px-5 pt-3 bg-muted/20">
        <button
          onClick={() => setActiveTab("feedback")}
          className={cn(
            "flex items-center gap-2 pb-2.5 px-2 text-xs sm:text-sm font-semibold border-b-2 transition-all cursor-pointer",
            activeTab === "feedback"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          <Sparkles className="size-4" />
          <span>Bài viết & Sửa lỗi</span>
          {result.feedback.issues?.length > 0 && (
            <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-destructive/15 text-destructive font-bold">
              {result.feedback.issues.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("polish")}
          className={cn(
            "flex items-center gap-2 pb-2.5 px-2 text-xs sm:text-sm font-semibold border-b-2 transition-all cursor-pointer",
            activeTab === "polish"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          <BookOpen className="size-4" />
          <span>Bài viết mẫu của AI</span>
        </button>
      </div>

      <CardContent className="p-5 space-y-6">
        {activeTab === "feedback" ? (
          <div className="space-y-5">
            <div className="rounded-xl bg-primary/5 border border-primary/20 p-4 sm:p-5 space-y-3.5">
              <span className="text-xs font-bold uppercase tracking-wider text-primary block">
                NHẬN XÉT CỦA GIÁM KHẢO AI:
              </span>

              {result.feedback.taskResponseFeedback && (
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-foreground">
                    <Target className="size-4 text-primary shrink-0" />
                    <span>Về yêu cầu đề bài & Luận điểm:</span>
                  </div>
                  <p className="text-sm sm:text-base text-foreground/90 leading-relaxed pl-5.5">
                    {result.feedback.taskResponseFeedback}
                  </p>
                </div>
              )}

              {result.feedback.strategicSuggestions && (
                <div className="space-y-1 border-t border-primary/15 pt-3">
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-amber-600 dark:text-amber-400">
                    <Lightbulb className="size-4 text-amber-500 shrink-0" />
                    <span>Định hướng ý tưởng & Tinh chỉnh:</span>
                  </div>
                  <p className="text-sm sm:text-base text-foreground/90 leading-relaxed pl-5.5">
                    {result.feedback.strategicSuggestions}
                  </p>
                </div>
              )}

              {!result.feedback.taskResponseFeedback &&
                !result.feedback.strategicSuggestions &&
                result.feedback.overview && (
                  <p className="text-sm sm:text-base text-foreground leading-relaxed whitespace-pre-wrap">
                    {result.feedback.overview}
                  </p>
                )}
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                BÀI VIẾT CỦA BẠN (NHẤP VÀO TỪ GẠCH CHÂN ĐỂ XEM LỖI):
              </span>
              <AnnotatedSentenceViewer
                text={userContent}
                issues={result.feedback.issues || []}
                showOnlySelectedIssue={true}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                <Sparkles className="size-4 text-primary" />
                <span>PHIÊN BẢN TRAU CHUỐT THEO VĂN PHONG BẢN XỨ:</span>
              </span>

              {result.finalTextVietnamese && (
                <Button
                  onClick={() => setShowVietnamesePolish(!showVietnamesePolish)}
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1.5 text-xs rounded-xl cursor-pointer"
                >
                  <Languages className="size-3.5 text-primary" />
                  <span>{showVietnamesePolish ? "Ẩn dịch nghĩa" : "Xem dịch nghĩa"}</span>
                </Button>
              )}
            </div>

            <div className="bg-muted/30 p-4 sm:p-5 rounded-xl border border-border/60">
              <BilingualParagraphViewer
                englishText={result.finalText}
                vietnameseText={result.finalTextVietnamese}
                showTranslation={showVietnamesePolish}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
