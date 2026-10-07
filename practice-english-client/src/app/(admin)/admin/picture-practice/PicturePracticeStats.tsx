import { useMemo } from "react";
import { Image as ImageIcon, ListOrdered, Layers, Sparkles } from "lucide-react";
import { PicturePracticeSetSummaryDto } from "@/types/picture-practice";
import { StatCard } from "@/components/admin/StatCard";

interface PicturePracticeStatsProps {
  practiceSets: PicturePracticeSetSummaryDto[];
  isLoading: boolean;
}

export function PicturePracticeStats({
  practiceSets,
  isLoading,
}: PicturePracticeStatsProps) {
  const stats = useMemo(() => {
    const totalSets = practiceSets.length;
    const totalQuestions = practiceSets.reduce(
      (acc, s) => acc + (s.totalQuestions || 0),
      0
    );
    const totalSubmissions = practiceSets.reduce(
      (acc, s) => acc + (s.totalSubmissions || 0),
      0
    );
    const coveredTopicsCount = new Set(
      practiceSets.map((s) => s.topicId).filter(Boolean)
    ).size;

    return [
      {
        title: "Tổng bộ đề tranh",
        value: totalSets,
        desc: "Bộ đề luyện tập TOEIC Part 1",
        icon: ImageIcon,
        color: "bg-amber-500/10 text-amber-500",
      },
      {
        title: "Tổng câu hỏi tranh",
        value: totalQuestions,
        desc: "Bức tranh kèm từ khóa bắt buộc",
        icon: ListOrdered,
        color: "bg-emerald-500/10 text-emerald-500",
      },
      {
        title: "Lượt nộp bài",
        value: totalSubmissions,
        desc: "Bài nộp từ toàn bộ học viên",
        icon: Sparkles,
        color: "bg-blue-500/10 text-blue-500",
      },
      {
        title: "Chủ đề đã phủ",
        value: coveredTopicsCount,
        desc: "Chủ đề có bộ đề tranh",
        icon: Layers,
        color: "bg-purple-500/10 text-purple-500",
      },
    ];
  }, [practiceSets]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((item) => (
        <StatCard key={item.title} {...item} isLoading={isLoading} />
      ))}
    </div>
  );
}
