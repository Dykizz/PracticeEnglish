"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Sparkles,
  RotateCcw,
  Award,
  Target,
} from "lucide-react";
import { WritingEvaluationResult } from "@/types/practice";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { AnnotatedSentenceViewer } from "@/components/practice/AnnotatedSentenceViewer";
import {
  CriteriaScorecardList,
  CriteriaScoreItem,
} from "@/components/practice/CriteriaScorecardList";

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
  const [activeTab, setActiveTab] = useState<"feedback" | "issues">("feedback");

  const isHigh = result.score >= 80;
  const isAcceptable = result.isAcceptable;

  const criteriaScores = result.feedback?.criteriaScores;
  const criteriaList: CriteriaScoreItem[] = criteriaScores
    ? [
        {
          id: "taskAchievement",
          label: "Yêu cầu đề bài",
          desc: "Mức độ trả lời đúng, đủ yêu cầu và trọng tâm đề bài",
          score: criteriaScores.taskAchievement,
          feedback: criteriaScores.taskAchievementFeedback,
        },
        {
          id: "coherenceCohesion",
          label: "Mạch lạc & Bố cục",
          desc: "Tính logic giữa các câu, đoạn và cách dùng từ nối",
          score: criteriaScores.coherenceCohesion,
          feedback: criteriaScores.coherenceCohesionFeedback,
        },
        {
          id: "lexicalResource",
          label: "Vốn từ vựng",
          desc: "Độ chính xác, tự nhiên và đa dạng của từ vựng",
          score: criteriaScores.lexicalResource,
          feedback: criteriaScores.lexicalResourceFeedback,
        },
        {
          id: "grammaticalAccuracy",
          label: "Độ chuẩn ngữ pháp",
          desc: "Cấu trúc câu, chia thì, hòa hợp chủ - vị & chính tả",
          score: criteriaScores.grammaticalAccuracy,
          feedback: criteriaScores.grammaticalAccuracyFeedback,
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
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div
            className={cn(
              "p-2 rounded-xl border flex items-center justify-center shadow-xs shrink-0",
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

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-sm sm:text-lg">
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
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2 sm:line-clamp-none">
              Đánh giá bởi AI Examiner dựa trên độ mạch lạc, ngữ pháp và văn phong
            </p>
          </div>
        </div>

        {onRetry && (
          <Button
            onClick={onRetry}
            variant="outline"
            size="sm"
            className="w-full sm:w-auto rounded-xl gap-1.5 cursor-pointer bg-background hover:bg-muted/60 shadow-2xs text-xs font-semibold h-9"
          >
            {retryIcon ?? <RotateCcw className="size-3.5" />}
            <span>{retryLabel}</span>
          </Button>
        )}
      </div>

      {/* 2 Tabs điều hướng tối giản */}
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
      </div>

      <div className="space-y-6 pt-1">
        {activeTab === "feedback" && (
          <div className="space-y-4">
            {/* 4 Tiêu chí chấm điểm chuẩn quốc tế (Rubric Scorecard) */}
            {criteriaList.length > 0 && (
              <CriteriaScorecardList items={criteriaList} columns={2} />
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
            <span className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Bài viết của bạn
            </span>
            <AnnotatedSentenceViewer
              text={userContent}
              issues={result.feedback.issues || []}
              showOnlySelectedIssue={true}
            />
          </div>
        )}
      </div>
    </div>
  );
}
