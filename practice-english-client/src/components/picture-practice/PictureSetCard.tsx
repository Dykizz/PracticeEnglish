import Link from "next/link";
import { CheckCircle2, Clock, Image as ImageIcon, ArrowRight } from "lucide-react";
import { PicturePracticeSetSummaryDto } from "@/types/picture-practice";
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
import { formatRelativeTime } from "@/lib/utils";

interface PictureSetCardProps {
  set: PicturePracticeSetSummaryDto;
  topicName?: string | null;
}

export function PictureSetCard({ set, topicName }: PictureSetCardProps) {
  const progress = set.userProgress;
  const completedCount = progress?.lastCompletedIndex ?? 0;
  const isCompleted = progress?.isCompleted ?? false;
  const percent = Math.min(100, Math.round((completedCount / set.totalQuestions) * 100));

  return (
    <Card className="group flex flex-col justify-between transition-all duration-200 hover:border-primary/40 hover:shadow-md rounded-2xl bg-card border-border/70">
      <CardHeader className="space-y-2.5 pb-2">
        <div className="flex items-center justify-between gap-2">
          {topicName || set.topicName ? (
            <Badge
              variant="outline"
              className="text-xs font-semibold border-primary/25 bg-primary/5 text-primary px-2.5 py-0.5 max-w-[190px] truncate"
            >
              {topicName || set.topicName}
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="text-xs font-medium text-muted-foreground bg-muted/40 px-2.5 py-0.5"
            >
              {set.totalQuestions} câu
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
          ) : completedCount > 0 ? (
            <Badge
              variant="secondary"
              className="gap-1.5 bg-amber-500/15 text-amber-700 dark:text-amber-400 font-semibold text-xs px-2.5 py-0.5 shrink-0"
            >
              <Clock className="size-3.5 text-amber-600 dark:text-amber-400" />
              {completedCount}/{set.totalQuestions} câu
            </Badge>
          ) : (
            <Badge
              variant="secondary"
              className="bg-muted text-muted-foreground font-medium text-xs px-2.5 py-0.5 shrink-0"
            >
              {set.totalQuestions} câu
            </Badge>
          )}
        </div>

        <CardTitle className="line-clamp-2 text-base sm:text-lg font-bold tracking-tight transition-colors group-hover:text-primary leading-snug">
          <Link href={`/picture-practice/${set.id}`}>{set.title}</Link>
        </CardTitle>
      </CardHeader>

      <CardContent className="pt-0 pb-4 space-y-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ImageIcon className="size-4 text-primary shrink-0" />
          <span>Gói gồm {set.totalQuestions} ảnh mô tả kèm 2 từ khóa gợi ý</span>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Tiến độ</span>
            <span>{percent}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300 rounded-full"
              style={{ width: `${percent}%` }}
            />
          </div>
          {progress?.lastPracticedAt && completedCount > 0 && (
            <div className="flex items-center justify-between text-xs text-muted-foreground pt-0.5">
              <span className="flex items-center gap-1.5">
                <Clock className="size-3 shrink-0 text-muted-foreground/70" />
                <span>Luyện gần nhất:</span>
              </span>
              <span className="font-medium text-foreground/80">
                {formatRelativeTime(progress.lastPracticedAt)}
              </span>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="border-t border-border/50 pt-3.5">
        <Button
          render={<Link href={`/picture-practice/${set.id}`} />}
          variant="default"
          size="default"
          className="w-full gap-2 rounded-xl text-xs sm:text-sm font-semibold h-9 sm:h-10 shadow-xs"
        >
          <span>
            {isCompleted
              ? "Luyện lại"
              : completedCount > 0
              ? "Luyện tiếp"
              : "Bắt đầu luyện"}
          </span>
          <ArrowRight className="size-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}

export function PictureSetCardSkeleton() {
  return (
    <Card className="flex flex-col justify-between rounded-2xl border-border/70 animate-pulse">
      <CardHeader className="space-y-2.5 pb-2">
        <div className="flex justify-between items-center">
          <Skeleton className="h-5 w-24 rounded-md" />
          <Skeleton className="h-5 w-16 rounded-md" />
        </div>
        <Skeleton className="h-6 w-4/5 rounded-md" />
      </CardHeader>

      <CardContent className="space-y-3 pt-0 pb-4">
        <Skeleton className="h-4 w-full rounded-md" />
        <div className="space-y-1.5">
          <Skeleton className="h-3 w-1/3 rounded-md" />
          <Skeleton className="h-1.5 w-full rounded-full" />
        </div>
      </CardContent>

      <CardFooter className="border-t border-border/50 pt-3.5">
        <Skeleton className="h-9 sm:h-10 w-full rounded-xl" />
      </CardFooter>
    </Card>
  );
}
