"use client";

import Link from "next/link";
import {
  Clock,
  BookOpen,
  Sparkles,
  ArrowRight,
  Layers,
} from "lucide-react";
import {
  ContextArticleSummaryDto,
  ContextArticleDetailDto,
} from "@/types/context-article";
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

interface ContextArticleCardProps {
  article: ContextArticleSummaryDto | ContextArticleDetailDto;
}

export function ContextArticleCard({ article }: ContextArticleCardProps) {
  const topicName = article.topicName || "Chung";
  const readTime = `${article.readTimeMinutes} phút đọc`;
  const slugOrId = article.slug || article.id;
  const totalSentences = article.totalSentences || 0;
  const totalVocab = article.totalVocabularies || 0;

  return (
    <Card className="group flex flex-col justify-between transition-all duration-300 hover:border-primary/50 hover:shadow-lg hover:-translate-y-1 rounded-3xl bg-card border-border/70 overflow-hidden">
      <CardHeader className="space-y-3 pb-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Badge
              variant="outline"
              className="text-xs font-semibold border-primary/25 bg-primary/10 text-primary px-2.5 py-0.5 rounded-lg flex items-center gap-1"
            >
              <Layers className="size-3" />
              <span>{topicName}</span>
            </Badge>
            <LevelBadge level={article.level} className="rounded-lg" />
          </div>

          <div className="flex items-center gap-1 text-xs text-muted-foreground font-medium shrink-0">
            <Clock className="size-3 text-sky-500" />
            <span>{readTime}</span>
          </div>
        </div>

        {/* Tiêu đề bài đọc */}
        <div className="space-y-1">
          <CardTitle className="text-base sm:text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-primary leading-snug line-clamp-2 min-h-[2.8rem]">
            <Link href={`/context-articles/${slugOrId}`}>{article.titleEn}</Link>
          </CardTitle>
          <p
            className="text-xs text-muted-foreground italic line-clamp-1 font-medium"
            title={article.titleVi}
          >
            &ldquo;{article.titleVi}&rdquo;
          </p>
        </div>
      </CardHeader>

      <CardContent className="pt-1 pb-4 space-y-3">
        {/* Tóm tắt nội dung */}
        <p className="line-clamp-2 text-xs sm:text-sm text-muted-foreground leading-relaxed min-h-[2.5rem]">
          {article.summary}
        </p>

        {/* Số câu song ngữ và từ vựng mục tiêu */}
        <div className="pt-3 border-t border-border/50 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <BookOpen className="size-3.5 text-teal-500 shrink-0" />
            <span>{totalSentences} câu song ngữ</span>
          </div>

          <div className="flex items-center gap-1.5 font-medium text-foreground/80" title="Từ vựng mục tiêu">
            <Sparkles className="size-3.5 text-amber-500 shrink-0" />
            <span>{totalVocab} từ vựng</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="px-4 sm:px-5 pt-3.5 pb-4 sm:pb-5 bg-muted/20 border-t border-border/50">
        <Button
          render={<Link href={`/context-articles/${slugOrId}`} />}
          className="w-full rounded-xl sm:rounded-2xl h-10 font-semibold gap-2 transition-all cursor-pointer shadow-xs text-xs sm:text-sm"
          variant="default"
        >
          <span>Bắt đầu đọc bài</span>
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Button>
      </CardFooter>
    </Card>
  );
}
