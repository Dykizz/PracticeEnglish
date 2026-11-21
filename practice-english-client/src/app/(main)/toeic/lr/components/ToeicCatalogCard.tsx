"use client";

import Link from "next/link";
import { ToeicCatalogDto } from "@/types/toeic-dto";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Clock,
  HelpCircle,
  Users,
  ArrowRight,
} from "lucide-react";

interface ToeicCatalogCardProps {
  exam: ToeicCatalogDto;
  guestLatestScore?: number;
  onOpenPreExam: (exam: ToeicCatalogDto) => void;
}

export default function ToeicCatalogCard({
  exam,
  guestLatestScore,
  onOpenPreExam,
}: ToeicCatalogCardProps) {
  return (
    <div className="group relative flex flex-col justify-between bg-card hover:bg-card/90 border border-border/70 hover:border-primary/50 rounded-2xl p-4 sm:p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2.5 sm:mb-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Badge
              variant="outline"
              className="bg-primary/10 text-primary border-primary/30 font-semibold text-xs px-2.5 py-0.5"
            >
              {exam.source} {exam.year}
            </Badge>
            {exam.hasActiveSession && (
              <Badge
                variant="outline"
                className="bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/35 font-semibold text-xs px-2.5 py-0.5"
              >
                Đang làm dở
              </Badge>
            )}
          </div>

          {exam.userHighestScore !== null && exam.userHighestScore !== undefined ? (
            <span className="text-xs font-medium text-muted-foreground tabular-nums shrink-0">
              Cao nhất:{" "}
              <strong className="font-bold text-foreground">
                {exam.userHighestScore}
              </strong>
            </span>
          ) : guestLatestScore !== undefined ? (
            <span className="text-xs font-medium text-muted-foreground tabular-nums shrink-0">
              Gần nhất:{" "}
              <strong className="font-bold text-foreground">
                {guestLatestScore}
              </strong>
            </span>
          ) : null}
        </div>

        <h3 className="text-base sm:text-lg font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-2 sm:mb-2">
          {exam.title}
        </h3>

        <p className="hidden sm:block text-sm text-muted-foreground line-clamp-2 mb-4 leading-relaxed">
          {exam.description}
        </p>
      </div>

      <div className="pt-3 sm:pt-4 border-t border-border/50">
        <div className="grid grid-cols-3 gap-2 text-center mb-3 sm:mb-4">
          <div className="bg-muted/40 rounded-xl p-1.5 sm:p-2">
            <div className="flex items-center justify-center gap-1 text-2xs text-muted-foreground mb-0.5">
              <HelpCircle className="size-3" />
              Câu hỏi
            </div>
            <div className="text-xs font-bold text-foreground">
              {exam.totalQuestions} câu
            </div>
          </div>

          <div className="bg-muted/40 rounded-xl p-2">
            <div className="flex items-center justify-center gap-1 text-2xs text-muted-foreground mb-0.5">
              <Clock className="size-3" />
              Thời gian
            </div>
            <div className="text-xs font-bold text-foreground">
              {exam.durationMinutes} phút
            </div>
          </div>

          <div className="bg-muted/40 rounded-xl p-2">
            <div className="flex items-center justify-center gap-1 text-2xs text-muted-foreground mb-0.5">
              <Users className="size-3" />
              Lượt làm
            </div>
            <div className="text-xs font-bold text-foreground">
              {exam.participantsCount.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Link
            href={`/toeic/lr/${exam.slug || exam.id}/overview`}
            className="inline-flex items-center justify-center rounded-xl border border-input bg-background h-9 sm:h-10 px-3 text-xs sm:text-sm font-medium text-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            Xem chi tiết
          </Link>

          <Button
            onClick={() => onOpenPreExam(exam)}
            className="w-full rounded-xl h-9 sm:h-10 text-xs sm:text-sm font-medium group/btn shadow-xs hover:shadow-md transition-all cursor-pointer"
          >
            <span>Vào thi</span>
            <ArrowRight className="size-4 ml-1.5 group-hover/btn:translate-x-0.5 transition-transform" />
          </Button>
        </div>
      </div>
    </div>
  );
}

