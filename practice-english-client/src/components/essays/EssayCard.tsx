import Link from "next/link";
import { CheckCircle2, Clock, BookOpen, PenLine } from "lucide-react";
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

  return (
    <Card className="group flex flex-col justify-between transition-all duration-200 hover:border-primary/40 hover:shadow-md rounded-2xl bg-card border-border/70">
      {/* Phần đầu thẻ: Chủ đề & Tiến độ */}
      <CardHeader className="space-y-2.5 pb-2">
        <div className="flex items-center justify-between gap-2">
          {topicName ? (
            <Badge
              variant="outline"
              className="text-xs font-semibold border-primary/25 bg-primary/5 text-primary px-2.5 py-0.5 max-w-[170px] truncate"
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

        {/* Tiêu đề bài viết */}
        <CardTitle className="line-clamp-2 text-base sm:text-lg font-bold tracking-tight transition-colors group-hover:text-primary leading-snug">
          <Link href={`/essays/${essay.id}`}>{essay.title}</Link>
        </CardTitle>
      </CardHeader>

      {/* Thân thẻ: Đề bài tóm tắt & tiến độ */}
      <CardContent className="pt-0 pb-4 space-y-3">
        <p className="line-clamp-3 text-sm text-muted-foreground leading-relaxed">
          {essay.vietnamesePrompt}
        </p>

        <PracticeCardProgress
          completedCount={completedSentences}
          totalCount={essay.totalSentences}
          lastPracticedAt={progress?.lastPracticedAt}
          className="pt-2.5 border-t border-border/40"
        />
      </CardContent>

      {/* Chân thẻ: Các nút điều hướng */}
      <CardFooter className="border-t border-border/50 pt-3.5 grid grid-cols-2 gap-2.5">
        <Button
          render={<Link href={`/essays/${essay.id}`} />}
          variant="outline"
          size="default"
          className="w-full gap-1.5 rounded-xl text-xs sm:text-sm font-semibold h-9 sm:h-10 hover:bg-muted"
        >
          <BookOpen className="size-3.5 text-muted-foreground" />
          <span>Đọc bài</span>
        </Button>

        <Button
          render={<Link href={`/essays/${essay.id}/practice`} />}
          variant="default"
          size="default"
          className="w-full gap-1.5 rounded-xl text-xs sm:text-sm font-semibold h-9 sm:h-10 shadow-xs"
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
      {/* Khung xương: Phần đầu thẻ */}
      <CardHeader className="space-y-2.5 pb-2">
        <div className="flex justify-between items-center">
          <Skeleton className="h-5 w-24 rounded-md" />
          <Skeleton className="h-5 w-16 rounded-md" />
        </div>
        <Skeleton className="h-6 w-4/5 rounded-md" />
      </CardHeader>

      {/* Khung xương: Thân thẻ */}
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

      {/* Khung xương: Chân thẻ */}
      <CardFooter className="border-t border-border/50 pt-3.5 grid grid-cols-2 gap-2.5">
        <Skeleton className="h-9 sm:h-10 w-full rounded-xl" />
        <Skeleton className="h-9 sm:h-10 w-full rounded-xl" />
      </CardFooter>
    </Card>
  );
}
