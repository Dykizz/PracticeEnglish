import { useMemo } from "react";
import { Mic, ListOrdered, Clock, Layers } from "lucide-react";
import { SpeakingPracticeDetailDto } from "@/types/speaking-practice";
import { StatCard } from "@/components/admin/StatCard";

interface SpeakingPracticeStatsProps {
  sets: SpeakingPracticeDetailDto[];
  isLoading: boolean;
}

export function SpeakingPracticeStats({
  sets,
  isLoading,
}: SpeakingPracticeStatsProps) {
  const stats = useMemo(() => {
    const totalSets = sets.length;
    const totalSentences = sets.reduce(
      (acc, s) => acc + (s.modelAnswer?.sections?.length || 0),
      0
    );
    const avgSpeakTime =
      totalSets > 0
        ? Math.round(
            sets.reduce((acc, s) => acc + (s.speakTimeTotal || 30), 0) /
              totalSets
          )
        : 30;

    const coveredTopicsCount = new Set(
      sets
        .map((s) => s.topicId || s.topicName)
        .filter(Boolean)
    ).size;

    return [
      {
        title: "Tổng số đề thi",
        value: totalSets,
        desc: "Đề miêu tả tranh TOEIC Part 2",
        icon: Mic,
        color: "bg-emerald-500/10 text-emerald-500",
      },
      {
        title: "Tổng câu mẫu chi tiết",
        value: totalSentences,
        desc: "Câu mẫu kèm phiên âm IPA & nối âm",
        icon: ListOrdered,
        color: "bg-blue-500/10 text-blue-500",
      },
      {
        title: "Thời gian trả lời",
        value: `${avgSpeakTime}s`,
        desc: "Thời gian nói tiêu chuẩn mỗi tranh",
        icon: Clock,
        color: "bg-amber-500/10 text-amber-500",
      },
      {
        title: "Chủ đề bao phủ",
        value: coveredTopicsCount,
        desc: "Chủ đề có bài thi luyện nói",
        icon: Layers,
        color: "bg-purple-500/10 text-purple-500",
      },
    ];
  }, [sets]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((item) => (
        <StatCard key={item.title} {...item} isLoading={isLoading} />
      ))}
    </div>
  );
}
