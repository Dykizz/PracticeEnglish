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
  const totalArticles = useMemo(
    () => topics.reduce((acc, t) => acc + (t.totalArticles || 0), 0),
    [topics]
  );
  const topTopic = useMemo(() => {
    if (topics.length === 0) return null;
    return [...topics].sort((a, b) => (b.totalArticles || 0) - (a.totalArticles || 0))[0];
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
      title: "Tổng số bài học",
      value: totalArticles,
      desc: "Bài đọc, bài luận & email thuộc các chủ đề",
      icon: BookOpen,
      color: "bg-emerald-500/10 text-emerald-500",
    },
    {
      title: "Chủ đề nổi bật nhất",
      value: topTopic ? topTopic.name : "Chưa có",
      desc: topTopic ? `${topTopic.totalArticles} bài học` : "Chưa có dữ liệu bài học",
      icon: CheckCircle2,
      color: "bg-purple-500/10 text-purple-500",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4">
      {stats.map((item, idx) => (
        <StatCard
          key={item.title}
          {...item}
          isLoading={isLoading}
          className={idx === 2 ? "col-span-2 sm:col-span-1" : undefined}
        />
      ))}
    </div>
  );
}
