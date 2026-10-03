"use client";

import { useMemo } from "react";
import { BookOpen, CheckCircle2, Layers } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TopicDto } from "@/types/topic";

interface TopicStatsProps {
  topics: TopicDto[];
  isLoading: boolean;
}

export function TopicStats({ topics, isLoading }: TopicStatsProps) {
  const totalTopics = topics.length;
  const totalEssays = useMemo(
    () => topics.reduce((acc, t) => acc + (t.totalEssays || 0), 0),
    [topics]
  );
  const topTopic = useMemo(() => {
    if (topics.length === 0) return null;
    return [...topics].sort((a, b) => (b.totalEssays || 0) - (a.totalEssays || 0))[0];
  }, [topics]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <Card className="rounded-2xl border-border/60 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Tổng số chủ đề
          </CardTitle>
          <div className="size-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
            <Layers className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-foreground">
            {isLoading ? <Skeleton className="h-8 w-16" /> : totalTopics}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Danh mục đang hoạt động</p>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/60 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Tổng số bài luận
          </CardTitle>
          <div className="size-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <BookOpen className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-foreground">
            {isLoading ? <Skeleton className="h-8 w-16" /> : totalEssays}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Bài luận thuộc các chủ đề</p>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/60 shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Chủ đề nổi bật nhất
          </CardTitle>
          <div className="size-8 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center">
            <CheckCircle2 className="size-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-lg font-bold text-foreground truncate">
            {isLoading ? (
              <Skeleton className="h-6 w-32" />
            ) : topTopic ? (
              topTopic.name
            ) : (
              "Chưa có"
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {topTopic ? `${topTopic.totalEssays} bài viết` : "Chưa có dữ liệu bài học"}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
