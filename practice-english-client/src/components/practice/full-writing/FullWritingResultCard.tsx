"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Sparkles,
  RotateCcw,
  Languages,
  Award,
  Target,
  BookOpen,
  Copy,
  Check,
} from "lucide-react";
import { WritingEvaluationResult } from "@/types/practice";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { AnnotatedSentenceViewer } from "@/components/practice/AnnotatedSentenceViewer";
import { BilingualParagraphViewer } from "./BilingualParagraphViewer";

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
  const [activeTab, setActiveTab] = useState<"feedback" | "issues" | "sample">("feedback");
  const [copiedPolish, setCopiedPolish] = useState(false);

  const handleCopyPolish = () => {
    if (!result.finalText) return;
    navigator.clipboard.writeText(result.finalText);
    setCopiedPolish(true);
    setTimeout(() => setCopiedPolish(false), 2000);
  };

  const isHigh = result.score >= 80;
  const isAcceptable = result.isAcceptable;

  const criteriaScores = result.feedback?.criteriaScores;
  const criteriaList = criteriaScores
    ? [
        {
          key: "taskAchievement",
          label: "Yêu cầu đề bài",
          score: criteriaScores.taskAchievement,
        },
        {
          key: "coherenceCohesion",
          label: "Mạch lạc & Bố cục",
          score: criteriaScores.coherenceCohesion,
        },
        {
          key: "lexicalResource",
          label: "Vốn từ vựng",
          score: criteriaScores.lexicalResource,
        },
        {
          key: "grammaticalAccuracy",
          label: "Độ chuẩn ngữ pháp",
          score: criteriaScores.grammaticalAccuracy,
        },
      ]
    : [];

  return (
    <div className="space-y-4 animate-in fade-in-50 duration-300">
      {/* Banner đánh giá kết quả & Điểm số */}
      <div
        className={cn(
          "rounded-2xl p-3.5 sm:p-4 border flex flex-wrap items-center justify-between gap-3 shadow-xs",
          isHigh
            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400"
            : isAcceptable
              ? "bg-primary/10 border-primary/20 text-primary"
              : "bg-amber-500/10 border-amber-500/20 text-amber-700 dark:text-amber-400"
        )}
      >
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
            className="rounded-xl gap-1.5 cursor-pointer bg-background hover:bg-muted/60 shadow-2xs text-xs font-semibold"
          >
            {retryIcon ?? <RotateCcw className="size-3.5" />}
            <span>{retryLabel}</span>
          </Button>
        )}
      </div>

      {/* 3 Tabs điều hướng (Nhận xét giám khảo lên đầu) */}
      <div className="flex items-center gap-2 border-b border-border/70 overflow-x-auto [scrollbar-width:none]">
        <button
          onClick={() => setActiveTab("feedback")}
          className={cn(
            "flex items-center gap-2 pb-2.5 px-2 text-xs sm:text-sm font-semibold border-b-2 transition-all cursor-pointer shrink-0",
            activeTab === "feedback"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          <Target className="size-4" />
          <span>Nhận xét giám khảo</span>
        </button>

        <button
          onClick={() => setActiveTab("issues")}
          className={cn(
            "flex items-center gap-2 pb-2.5 px-2 text-xs sm:text-sm font-semibold border-b-2 transition-all cursor-pointer shrink-0",
            activeTab === "issues"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          <Sparkles className="size-4" />
          <span>Sửa lỗi bài viết</span>
          {result.feedback.issues?.length > 0 && (
            <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-destructive/15 text-destructive font-bold">
              {result.feedback.issues.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("sample")}
          className={cn(
            "flex items-center gap-2 pb-2.5 px-2 text-xs sm:text-sm font-semibold border-b-2 transition-all cursor-pointer shrink-0",
            activeTab === "sample"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          <BookOpen className="size-4" />
          <span>Bài viết mẫu</span>
        </button>
      </div>

      <div className="space-y-6 pt-1">
        {activeTab === "feedback" && (
          <div className="space-y-4">
            {/* 4 Tiêu chí chấm điểm chuẩn quốc tế (Rubric Scorecard) */}
            {criteriaList.length > 0 && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
                {criteriaList.map((item) => {
                  const isGood = item.score >= 75;
                  const isPass = item.score >= 60;
                  return (
                    <div
                      key={item.key}
                      className={cn(
                        "rounded-2xl p-3 border transition-all flex flex-col justify-between gap-2 shadow-2xs",
                        isGood
                          ? "bg-emerald-500/5 border-emerald-500/20"
                          : isPass
                            ? "bg-primary/5 border-primary/20"
                            : "bg-amber-500/5 border-amber-500/20"
                      )}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-semibold text-foreground truncate" title={item.label}>
                          {item.label}
                        </span>
                        <span
                          className={cn(
                            "text-xs font-bold shrink-0",
                            isGood
                              ? "text-emerald-600 dark:text-emerald-400"
                              : isPass
                                ? "text-primary"
                                : "text-amber-600 dark:text-amber-400"
                          )}
                        >
                          {item.score}/100
                        </span>
                      </div>

                      <div className="w-full bg-muted/60 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all duration-500",
                            isGood
                              ? "bg-emerald-500"
                              : isPass
                                ? "bg-primary"
                                : "bg-amber-500"
                          )}
                          style={{ width: `${Math.min(100, Math.max(0, item.score))}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="rounded-2xl bg-primary/5 border border-primary/20 p-5 sm:p-6 space-y-4">
              {result.feedback.taskResponseFeedback && (
                <div className="space-y-1.5">
                  <div className="text-sm font-bold text-foreground">
                    Luận điểm & Yêu cầu đề bài
                  </div>
                  <p className="text-sm sm:text-base text-foreground/90 leading-relaxed">
                    {result.feedback.taskResponseFeedback}
                  </p>
                </div>
              )}

              {result.feedback.strategicSuggestions && (
                <div className="space-y-1.5 border-t border-primary/15 pt-4">
                  <div className="text-sm font-bold text-amber-600 dark:text-amber-400">
                    Gợi ý phát triển ý
                  </div>
                  <p className="text-sm sm:text-base text-foreground/90 leading-relaxed">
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
          </div>
        )}

        {activeTab === "issues" && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Bài viết của bạn
              </span>
              <span className="text-xs text-muted-foreground/80 italic">
                * Nhấp vào từ gạch chân để xem lỗi và gợi ý sửa
              </span>
            </div>
            <AnnotatedSentenceViewer
              text={userContent}
              issues={result.feedback.issues || []}
              showOnlySelectedIssue={true}
            />
          </div>
        )}

        {activeTab === "sample" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Bài viết mẫu bản xứ
              </span>

              <div className="flex items-center gap-2">
                <Button
                  onClick={handleCopyPolish}
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1.5 text-xs rounded-xl cursor-pointer"
                  title="Sao chép bài viết mẫu tiếng Anh"
                >
                  {copiedPolish ? (
                    <>
                      <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">Đã chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5 text-muted-foreground" />
                      <span>Sao chép</span>
                    </>
                  )}
                </Button>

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
            </div>

            <div className="bg-muted/30 p-4 sm:p-5 rounded-2xl border border-border/60">
              <BilingualParagraphViewer
                englishText={result.finalText}
                vietnameseText={result.finalTextVietnamese}
                showTranslation={showVietnamesePolish}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
