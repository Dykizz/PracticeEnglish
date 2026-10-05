import { useMemo } from "react";
import { BookOpen, CheckCircle2, Layers } from "lucide-react";
import { TopicDto } from "@/types/topic";
import { StatCard } from "@/components/admin/StatCard";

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

  const stats = [
    {
      title: "Tổng số chủ đề",
      value: totalTopics,
      desc: "Danh mục đang hoạt động",
      icon: Layers,
      color: "bg-blue-500/10 text-blue-500",
    },
    {
      title: "Tổng số bài luận",
      value: totalEssays,
      desc: "Bài luận thuộc các chủ đề",
      icon: BookOpen,
      color: "bg-emerald-500/10 text-emerald-500",
    },
    {
      title: "Chủ đề nổi bật nhất",
      value: topTopic ? topTopic.name : "Chưa có",
      desc: topTopic ? `${topTopic.totalEssays} bài viết` : "Chưa có dữ liệu bài học",
      icon: CheckCircle2,
      color: "bg-purple-500/10 text-purple-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {stats.map((item) => (
        <StatCard key={item.title} {...item} isLoading={isLoading} />
      ))}
    </div>
  );
}
