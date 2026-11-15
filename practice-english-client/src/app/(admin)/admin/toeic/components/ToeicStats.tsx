"use client";

import { CheckCircle2, ClipboardCheck, FileEdit, Users } from "lucide-react";
import { StatCard } from "@/components/admin/StatCard";

interface ToeicStatsProps {
  totalExams: number;
  publishedCount: number;
  draftCount: number;
  totalParticipants: number;
  isLoading?: boolean;
}

export function ToeicStats({
  totalExams,
  publishedCount,
  draftCount,
  totalParticipants,
  isLoading = false,
}: ToeicStatsProps) {
  const items = [
    {
      title: "Tổng đề thi",
      value: totalExams,
      desc: "Bộ đề TOEIC trong hệ thống",
      icon: ClipboardCheck,
      color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
    {
      title: "Đang xuất bản",
      value: publishedCount,
      desc: "Sẵn sàng cho học viên thi",
      icon: CheckCircle2,
      color: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
    },
    {
      title: "Bản nháp",
      value: draftCount,
      desc: "Đề chưa công khai",
      icon: FileEdit,
      color: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
    },
    {
      title: "Tổng lượt làm bài",
      value: totalParticipants.toLocaleString(),
      desc: "Lượt nộp bài toàn hệ thống",
      icon: Users,
      color: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {items.map((stat) => (
        <StatCard
          key={stat.title}
          title={stat.title}
          value={stat.value}
          desc={stat.desc}
          icon={stat.icon}
          color={stat.color}
          isLoading={isLoading}
        />
      ))}
    </div>
  );
}

