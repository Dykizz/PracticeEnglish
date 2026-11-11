"use client";

import { Clock, PlusCircle, RotateCw, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { WordListFilter } from "../list/VocabularyListSection";

interface DeckStatsOverviewProps {
  counts: {
    total: number;
    due: number;
    newWords: number;
    learning: number;
    mastered: number;
  };
  activeFilter: WordListFilter;
  onSelectFilter: (filter: WordListFilter) => void;
}

export function DeckStatsOverview({
  counts,
  activeFilter,
  onSelectFilter,
}: DeckStatsOverviewProps) {
  const statCards = [
    {
      filterKey: WordListFilter.Due,
      title: "Cần ôn tập",
      value: counts.due,
      desc: "Đã đến hạn SM-2",
      icon: Clock,
      color: "text-rose-500",
      bg: "bg-rose-500/10",
      border: "border-rose-500/25",
    },
    {
      filterKey: WordListFilter.New,
      title: "Chưa học",
      value: counts.newWords,
      desc: "Từ mới trong deck",
      icon: PlusCircle,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/25",
    },
    {
      filterKey: WordListFilter.Learning,
      title: "Đang củng cố",
      value: counts.learning,
      desc: "Khoảng cách < 21 ngày",
      icon: RotateCw,
      color: "text-sky-500",
      bg: "bg-sky-500/10",
      border: "border-sky-500/25",
    },
    {
      filterKey: WordListFilter.Mastered,
      title: "Đã thuộc lòng",
      value: counts.mastered,
      desc: "Khoảng cách >= 21 ngày",
      icon: CheckCircle2,
      color: "text-violet-500",
      bg: "bg-violet-500/10",
      border: "border-violet-500/25",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {statCards.map((card) => {
        const Icon = card.icon;
        const isSelected = activeFilter === card.filterKey;

        return (
          <div
            key={card.title}
            onClick={() => onSelectFilter(isSelected ? WordListFilter.All : card.filterKey)}
            className={cn(
              "p-4 rounded-2xl border bg-card/70 hover:bg-card hover:shadow-md transition-all duration-200 cursor-pointer",
              card.border,
              isSelected && "ring-2 ring-primary/40 bg-card shadow-sm"
            )}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-muted-foreground line-clamp-1">
                {card.title}
              </span>
              <div className={cn("p-1.5 rounded-lg", card.bg)}>
                <Icon className={cn("size-4", card.color)} />
              </div>
            </div>

            <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              {card.value}
            </div>

            <p className="text-[11px] text-muted-foreground font-medium mt-1">
              {card.desc}
            </p>
          </div>
        );
      })}
    </div>
  );
}

