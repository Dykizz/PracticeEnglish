"use client";

import { Flame, Trophy, BookOpenCheck, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { StudyStreakDto } from "@/types/deck";

interface StreakStatsBadgesProps {
  streakData: StudyStreakDto;
  wordsLearnedCount?: number;
}

export function StreakStatsBadges({ streakData, wordsLearnedCount }: StreakStatsBadgesProps) {
  const items = [
    {
      id: "current",
      label: "Chuỗi hiện tại",
      value: `${streakData.currentStreak} ngày`,
      sub: "Đang duy trì tốt",
      icon: Flame,
      color: "text-amber-500",
      bg: "bg-amber-500/10 border-amber-500/20",
    },
    {
      id: "longest",
      label: "Kỷ lục dài nhất",
      value: `${streakData.longestStreak} ngày`,
      sub: "Kỷ lục cá nhân",
      icon: Trophy,
      color: "text-primary",
      bg: "bg-primary/10 border-primary/20",
    },
    {
      id: "total",
      label: "Tổng lượt ôn tập",
      value: `${streakData.totalReviews} lượt`,
      sub: "Lượt trả lời SM-2",
      icon: BookOpenCheck,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10 border-emerald-500/20",
    },
    {
      id: "active",
      label: "Từ vựng đã học",
      value: `${wordsLearnedCount ?? (streakData.activeDaysCount * 2)} từ`,
      sub: `Trong ${streakData.activeDaysCount} ngày ôn`,
      icon: Calendar,
      color: "text-sky-500",
      bg: "bg-sky-500/10 border-sky-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
      {items.map((it) => {
        const Icon = it.icon;
        return (
          <div
            key={it.id}
            className="flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl bg-muted/30 border border-border/60 hover:bg-muted/50 transition-colors"
          >
            <div className={cn("size-8 sm:size-10 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0 border", it.bg)}>
              <Icon className={cn("size-4 sm:size-5", it.color)} />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-medium text-muted-foreground block truncate">
                {it.label}
              </span>
              <span className="text-sm sm:text-lg font-black text-foreground font-heading block tracking-tight">
                {it.value}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

