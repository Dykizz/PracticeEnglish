"use client";

import Link from "next/link";
import {
  Clock,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import {
  ArticleSummaryDto,
  ArticleDetailDto,
  ArticleType,
} from "@/types/article";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LevelBadge } from "@/components/common/LevelBadge";
import { ArticleTypeBadge } from "@/components/articles/ArticleTypeBadge";
import { PracticeCardProgress } from "@/components/practice/PracticeCardProgress";
import { useAuthStore } from "@/store/use-auth-store";

interface ArticleCardProps {
  article: ArticleSummaryDto | ArticleDetailDto;
}

export function ArticleCard({ article }: ArticleCardProps) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const topicName = article.topicName || "Chung";
  const readTime = `${article.readTimeMinutes} phút đọc`;
  const slugOrId = article.slug || article.id;
  const totalSentences = article.totalSentences || 0;
  const totalVocab = article.totalVocabularies || 0;

  const progress = isAuthenticated ? article.userProgress : undefined;
  const completedCount = progress?.lastCompletedSentenceIndex ?? 0;
  const isCompleted = progress?.isCompleted ?? false;
  const showProgress =
    isAuthenticated &&
    (article.type !== ArticleType.Reading || completedCount > 0 || isCompleted);

  return (
    <Card className="group flex flex-col justify-between transition-all duration-300 hover:border-primary/50 hover:shadow-lg hover:-translate-y-1 rounded-2xl sm:rounded-3xl bg-card border-border/70 overflow-hidden">
      <CardHeader className="p-4 sm:p-6 space-y-2 sm:space-y-3 pb-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            <ArticleTypeBadge type={article.type} />
            <LevelBadge level={article.level} className="rounded-lg" />
            <span className="text-[11px] font-semibold text-primary/90 truncate max-w-[120px]">
              · {topicName}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isCompleted ? (
              <Badge
                variant="secondary"
                className="gap-1 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-semibold text-[11px] px-2 py-0.5 rounded-lg"
              >
                <CheckCircle2 className="size-3 text-emerald-600 dark:text-emerald-400" />
                Hoàn thành
              </Badge>
            ) : completedCount > 0 ? (
              <Badge
                variant="secondary"
                className="gap-1 bg-amber-500/15 text-amber-700 dark:text-amber-400 font-semibold text-[11px] px-2 py-0.5 rounded-lg"
              >
                <Clock className="size-3 text-amber-600 dark:text-amber-400" />
                {completedCount}/{totalSentences} câu
              </Badge>
            ) : (
              <div className="flex items-center gap-1 text-xs text-muted-foreground font-medium">
                <Clock className="size-3 text-sky-500" />
                <span>{readTime}</span>
              </div>
            )}
          </div>
        </div>

        {/* Tiêu đề bài học */}
        <div className="space-y-1">
          <CardTitle className="text-base sm:text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-primary leading-snug line-clamp-2 min-h-0 sm:min-h-[2.8rem]">
            <Link href={`/articles/${slugOrId}`}>{article.titleEn}</Link>
          </CardTitle>
          {article.titleVi && (
            <p
              className="text-xs text-muted-foreground italic line-clamp-1 font-medium"
              title={article.titleVi}
            >
              &ldquo;{article.titleVi}&rdquo;
            </p>
          )}
        </div>
      </CardHeader>

      <CardContent className="px-4 sm:px-6 pt-1 pb-3 sm:pb-4 space-y-2.5 sm:space-y-3">
        {/* Tóm tắt nội dung */}
        {article.summary && (
          <p className="hidden sm:block line-clamp-2 text-xs sm:text-sm text-muted-foreground leading-relaxed min-h-[2.5rem]">
            {article.summary}
          </p>
        )}

        <div className="pt-2.5 sm:pt-3 border-t border-border/50 flex items-center justify-between text-xs text-muted-foreground">
          <span>{totalSentences} câu song ngữ</span>
          <span className="font-medium text-foreground/80" title="Từ vựng mục tiêu">
            {totalVocab} từ vựng
          </span>
        </div>

        {showProgress && (
          <PracticeCardProgress
            completedCount={completedCount}
            totalCount={totalSentences}
            isCompleted={isCompleted}
            lastPracticedAt={progress?.lastPracticedAt}
            className="pt-1"
          />
        )}
      </CardContent>

      <CardFooter className="px-4 sm:px-5 py-3 sm:pt-3.5 sm:pb-5 bg-muted/20 border-t border-border/50">
        <Button
          render={<Link href={`/articles/${slugOrId}`} />}
          className="w-full rounded-xl sm:rounded-2xl h-9 sm:h-10 font-semibold gap-2 transition-all cursor-pointer shadow-xs text-xs sm:text-sm"
          variant="default"
        >
          <span>
            {isCompleted
              ? "Ôn tập lại"
              : completedCount > 0
              ? "Học tiếp"
              : "Bắt đầu học bài"}
          </span>
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Button>
      </CardFooter>
    </Card>
  );
}

