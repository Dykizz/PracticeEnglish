"use client";

import { useMemo } from "react";
import { BookOpen, ListOrdered, Layers, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EssaySummaryDto } from "@/types/essay";

interface EssayStatsProps {
  essays: EssaySummaryDto[];
  isLoading: boolean;
}

export function EssayStats({ essays, isLoading }: EssayStatsProps) {
  const totalEssays = essays.length;

  const totalSentences = useMemo(
    () => essays.reduce((acc, e) => acc + (e.totalSentences || 0), 0),
    [essays]
  );

  const coveredTopicsCount = useMemo(
    () => new Set(essays.map((e) => e.topicId).filter(Boolean)).size,
    [essays]
  );

  const totalSubmissions = useMemo(
    () => essays.reduce((acc, e) => acc + (e.totalSubmissions || 0), 0),
    [essays]
  );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="rounded-2xl border-border/60 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Tổng bài luận
          </CardTitle>
          <div className="size-9 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
            <BookOpen className="size-4.5" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl sm:text-3xl font-bold text-foreground">
            {isLoading ? <Skeleton className="h-8 w-16" /> : totalEssays}
          </div>
          <p className="text-sm text-muted-foreground mt-1">Bài luyện viết trong kho</p>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/60 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Tổng câu luyện tập
          </CardTitle>
          <div className="size-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <ListOrdered className="size-4.5" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl sm:text-3xl font-bold text-foreground">
            {isLoading ? <Skeleton className="h-8 w-16" /> : totalSentences}
          </div>
          <p className="text-sm text-muted-foreground mt-1">Câu dịch 2 chiều Anh - Việt</p>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/60 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Lượt nộp bài
          </CardTitle>
          <div className="size-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
            <Sparkles className="size-4.5" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl sm:text-3xl font-bold text-foreground">
            {isLoading ? <Skeleton className="h-8 w-16" /> : totalSubmissions}
          </div>
          <p className="text-sm text-muted-foreground mt-1">Bài nộp từ toàn bộ học viên</p>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/60 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Chủ đề đã phủ
          </CardTitle>
          <div className="size-9 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
            <Layers className="size-4.5" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl sm:text-3xl font-bold text-foreground">
            {isLoading ? <Skeleton className="h-8 w-16" /> : coveredTopicsCount}
          </div>
          <p className="text-sm text-muted-foreground mt-1">Chủ đề có bài tập viết</p>
        </CardContent>
      </Card>
    </div>
  );
}
