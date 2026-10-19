import Link from "next/link";
import { CheckCircle2, Clock, Mail, PenLine, User, Send } from "lucide-react";
import { EmailPracticeSummaryDto } from "@/types/email-practice";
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

interface EmailCardProps {
  email: EmailPracticeSummaryDto;
}

export function EmailCard({ email }: EmailCardProps) {
  const progress = email.userProgress;
  const completedSentences = progress?.lastCompletedSentenceIndex ?? 0;
  const isCompleted = progress?.isCompleted ?? false;

  return (
    <Card className="group flex flex-col justify-between transition-all duration-300 hover:border-primary/50 hover:shadow-lg hover:-translate-y-1 rounded-3xl bg-card border-border/70 overflow-hidden">
      <CardHeader className="space-y-2.5 pb-2">
        <div className="flex items-center justify-between gap-2">
          <Badge
            variant="outline"
            className="text-xs font-medium text-muted-foreground bg-muted/40 px-2.5 py-0.5"
          >
            {email.totalSentences} câu
          </Badge>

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
              {completedSentences}/{email.totalSentences} câu
            </Badge>
          ) : (
            <Badge
              variant="secondary"
              className="bg-muted text-muted-foreground font-medium text-xs px-2.5 py-0.5 shrink-0"
            >
              {email.totalSentences} câu
            </Badge>
          )}
        </div>

        <CardTitle className="line-clamp-2 text-base font-bold tracking-tight transition-colors group-hover:text-primary leading-snug min-h-[2.75rem] flex items-start">
          <Link href={`/emails/${email.id}`}>{email.title}</Link>
        </CardTitle>
      </CardHeader>

      <CardContent className="pt-0 pb-4 space-y-3 text-xs sm:text-sm text-muted-foreground">
        <div className="space-y-2 min-h-[4.75rem]">
          <div className="flex items-center gap-1.5 truncate">
            <User className="size-3.5 shrink-0 text-muted-foreground/80" />
            <span className="font-medium text-foreground">Từ:</span>
            <span className="truncate">{email.sender}</span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            <Send className="size-3.5 shrink-0 text-muted-foreground/80" />
            <span className="font-medium text-foreground">Đến:</span>
            <span className="truncate">{email.recipient}</span>
          </div>
          <div className="flex items-center gap-1.5 truncate pt-0.5">
            <Mail className="size-3.5 shrink-0 text-primary/70" />
            <span className="font-medium text-foreground">Chủ đề:</span>
            <span className="truncate text-foreground/90 font-medium">
              {email.subject}
            </span>
          </div>
        </div>

        <PracticeCardProgress
          completedCount={completedSentences}
          totalCount={email.totalSentences}
          lastPracticedAt={progress?.lastPracticedAt}
          className="pt-2.5 border-t border-border/40"
        />
      </CardContent>

      <CardFooter className="border-t border-border/50 pt-3.5 grid grid-cols-2 gap-2.5">
        <Button
          render={<Link href={`/emails/${email.id}`} />}
          variant="outline"
          size="default"
          className="w-full gap-1.5 rounded-xl text-sm font-semibold h-9 sm:h-10 hover:bg-muted"
        >
          <Mail className="size-3.5 text-muted-foreground" />
          <span>Chi tiết</span>
        </Button>

        <Button
          render={<Link href={`/emails/${email.id}/practice`} />}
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
              : "Luyện viết"}
          </span>
        </Button>
      </CardFooter>
    </Card>
  );
}

export function EmailCardSkeleton() {
  return (
    <Card className="flex flex-col justify-between rounded-2xl border-border/70 animate-pulse">
      <CardHeader className="space-y-2.5 pb-2">
        <div className="flex justify-between items-center">
          <Skeleton className="h-5 w-28 rounded-md" />
          <Skeleton className="h-5 w-16 rounded-md" />
        </div>
        <Skeleton className="h-6 w-4/5 rounded-md" />
      </CardHeader>

      <CardContent className="space-y-2.5 pt-0 pb-4">
        <Skeleton className="h-4 w-3/4 rounded-md" />
        <Skeleton className="h-4 w-2/3 rounded-md" />
        <Skeleton className="h-4 w-4/5 rounded-md" />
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
