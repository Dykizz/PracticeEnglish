import { useMemo } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, BookOpen, PenLine, Users } from "lucide-react";
import { EssaySummaryDto } from "@/types/essay";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PracticeCardProgress } from "@/components/practice/PracticeCardProgress";

interface EssayCardProps {
  essay: EssaySummaryDto;
  topicName?: string;
}

export function EssayCard({ essay, topicName }: EssayCardProps) {
  const progress = essay.userProgress;
  const completedSentences = progress?.lastCompletedSentenceIndex ?? 0;
  const isCompleted = progress?.isCompleted ?? false;

  const isNew = useMemo(() => {
    if (!essay.createdAt) return false;
    const diffDays =
      (Date.now() - new Date(essay.createdAt).getTime()) / (1000 * 3600 * 24);
    return diffDays >= 0 && diffDays <= 7;
  }, [essay.createdAt]);

  return (
    <Card className="group flex flex-col justify-between transition-all duration-300 hover:border-primary/50 hover:shadow-lg hover:-translate-y-1 rounded-3xl bg-card border-border/70 overflow-hidden">
      <CardHeader className="space-y-2.5 pb-2">
        <div className="flex items-center justify-between gap-2">
          {topicName ? (
            <Badge
              variant="outline"
              className="text-xs font-semibold border-primary/25 bg-primary/5 text-primary px-2.5 py-0.5 truncate"
            >
              {topicName}
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="text-xs font-medium text-muted-foreground bg-muted/40 px-2.5 py-0.5"
            >
              {essay.totalSentences} câu
            </Badge>
          )}

          {isCompleted ? (
            <Badge
              variant="secondary"
              className="gap-1.5 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-semibold text-xs px-2.5 py-0.5 shrink-0"
            >
              <CheckCircle2 className="size-3.5 text-emerald-600 dark:text-emerald-400" />
              Hoàn thành
            </Badge>
          ) : completedSentences > 0 ? (
            <Badge
              variant="secondary"
              className="gap-1.5 bg-amber-500/15 text-amber-700 dark:text-amber-400 font-semibold text-xs px-2.5 py-0.5 shrink-0"
            >
              <Clock className="size-3.5 text-amber-600 dark:text-amber-400" />
              {completedSentences}/{essay.totalSentences} câu
            </Badge>
          ) : (
            <Badge
              variant="secondary"
              className="bg-muted text-muted-foreground font-medium text-xs px-2.5 py-0.5 shrink-0"
            >
              {essay.totalSentences} câu
            </Badge>
          )}
        </div>

        <CardTitle className="line-clamp-2 text-base font-bold tracking-tight transition-colors group-hover:text-primary leading-snug min-h-[2.75rem] flex items-start">
          <Link href={`/essays/${essay.id}`}>{essay.title}</Link>
        </CardTitle>
      </CardHeader>

      <CardContent className="pt-0 pb-4 space-y-3">
        <p className="line-clamp-3 text-sm text-muted-foreground leading-relaxed min-h-[4rem]">
          {essay.vietnamesePrompt}
        </p>

        <div className="flex items-center justify-between text-xs text-muted-foreground pt-0.5">
          <div className="flex items-center gap-1.5 font-medium">
            <Users className="size-3.5 text-muted-foreground/80" />
            <span>
              {essay.totalSubmissions > 0
                ? `${essay.totalSubmissions} lượt làm`
                : "Chưa có lượt nộp"}
            </span>
          </div>

          {isNew && (
            <Badge
              variant="outline"
              className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0 h-4 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10"
            >
              Mới
            </Badge>
          )}
        </div>

        <PracticeCardProgress
          completedCount={completedSentences}
          totalCount={essay.totalSentences}
          lastPracticedAt={progress?.lastPracticedAt}
          className="pt-2.5 border-t border-border/40"
        />
      </CardContent>

      <CardFooter className="border-t border-border/50 pt-3.5 grid grid-cols-2 gap-2.5">
        <Button
          render={<Link href={`/essays/${essay.id}`} />}
          variant="outline"
          size="default"
          className="w-full gap-1.5 rounded-xl text-sm font-semibold h-9 sm:h-10 hover:bg-muted"
        >
          <BookOpen className="size-3.5 text-muted-foreground" />
          <span>Đọc bài</span>
        </Button>

        <Button
          render={<Link href={`/essays/${essay.id}/practice`} />}
          variant="default"
          size="default"
          className="w-full gap-1.5 rounded-xl text-sm font-semibold h-9 sm:h-10 shadow-xs"
        >
          <PenLine className="size-3.5" />
          <span>
            {isCompleted
              ? "Luyện lại"
              : completedSentences > 0
              ? "Luyện tiếp"
              : "Luyện dịch"}
          </span>
        </Button>
      </CardFooter>
    </Card>
  );
}

export function EssayCardSkeleton() {
  return (
    <Card className="flex flex-col justify-between rounded-2xl border-border/70 animate-pulse">
      <CardHeader className="space-y-2.5 pb-2">
        <div className="flex justify-between items-center">
          <Skeleton className="h-5 w-24 rounded-md" />
          <Skeleton className="h-5 w-16 rounded-md" />
        </div>
        <Skeleton className="h-6 w-4/5 rounded-md" />
      </CardHeader>

      <CardContent className="space-y-2 pt-0 pb-4">
        <Skeleton className="h-4 w-full rounded-md" />
        <Skeleton className="h-4 w-5/6 rounded-md" />
        <div className="pt-2 border-t border-border/40 space-y-1.5">
          <div className="flex justify-between">
            <Skeleton className="h-3 w-12 rounded-sm" />
            <Skeleton className="h-3 w-8 rounded-sm" />
          </div>
          <Skeleton className="h-1.5 w-full rounded-full" />
        </div>
      </CardContent>

      <CardFooter className="border-t border-border/50 pt-3.5 grid grid-cols-2 gap-2.5">
        <Skeleton className="h-9 sm:h-10 w-full rounded-xl" />
        <Skeleton className="h-9 sm:h-10 w-full rounded-xl" />
      </CardFooter>
    </Card>
  );
}
