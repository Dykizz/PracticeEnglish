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
  const stats = useMemo(() => {
    const totalEssays = essays.length;
    const totalSentences = essays.reduce((acc, e) => acc + (e.totalSentences || 0), 0);
    const coveredTopicsCount = new Set(essays.map((e) => e.topicId).filter(Boolean)).size;
    const totalSubmissions = essays.reduce((acc, e) => acc + (e.totalSubmissions || 0), 0);

    return [
      {
        title: "Tổng bài luận",
        value: totalEssays,
        desc: "Bài luyện viết trong kho",
        icon: BookOpen,
        color: "bg-blue-500/10 text-blue-500",
      },
      {
        title: "Tổng câu luyện tập",
        value: totalSentences,
        desc: "Câu dịch 2 chiều Anh - Việt",
        icon: ListOrdered,
        color: "bg-emerald-500/10 text-emerald-500",
      },
      {
        title: "Lượt nộp bài",
        value: totalSubmissions,
        desc: "Bài nộp từ toàn bộ học viên",
        icon: Sparkles,
        color: "bg-amber-500/10 text-amber-500",
      },
      {
        title: "Chủ đề đã phủ",
        value: coveredTopicsCount,
        desc: "Chủ đề có bài tập viết",
        icon: Layers,
        color: "bg-purple-500/10 text-purple-500",
      },
    ];
  }, [essays]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((item) => (
        <Card key={item.title} className="rounded-2xl border-border/60 shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              {item.title}
            </CardTitle>
            <div className={`size-9 rounded-xl flex items-center justify-center ${item.color}`}>
              <item.icon className="size-4.5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl sm:text-3xl font-bold text-foreground">
              {isLoading ? <Skeleton className="h-8 w-16" /> : item.value}
            </div>
            <p className="text-sm text-muted-foreground mt-1">{item.desc}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
