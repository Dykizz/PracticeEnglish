"use client";

import { Layers, Flame, CheckCircle2 } from "lucide-react";
import { SRSStats } from "@/types/srs";

interface SRSPageHeaderProps {
  stats: SRSStats;
}

export function SRSPageHeader({ stats }: SRSPageHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-5 border-b border-border/60 pb-4 sm:pb-6">
      <div className="space-y-1.5 sm:space-y-2">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-heading font-extrabold tracking-tight text-foreground">
          Học từ vựng Lặp lại ngắt quãng
        </h1>
        <p className="hidden sm:block text-muted-foreground text-sm sm:text-base leading-relaxed max-w-2xl font-normal">
          Ghi nhớ từ vựng vĩnh viễn với thuật toán SuperMemo-2 (SM-2), thẻ flashcard lật mặt 3D và chu kỳ củng cố trí nhớ khoa học.
        </p>
      </div>

      <div className="flex items-center gap-2 flex-wrap shrink-0">
        <div className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl sm:rounded-2xl bg-card border border-border/70 shadow-2xs flex items-center gap-1.5 sm:gap-2">
          <Layers className="size-3.5 sm:size-4 text-primary shrink-0" />
          <div className="text-xs whitespace-nowrap">
            <span className="font-bold text-foreground">{stats.totalCards}</span>{" "}
            <span className="text-muted-foreground">từ</span>
          </div>
        </div>

        <div className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl sm:rounded-2xl bg-card border border-border/70 shadow-2xs flex items-center gap-1.5 sm:gap-2">
          <CheckCircle2 className="size-3.5 sm:size-4 text-violet-500 shrink-0" />
          <div className="text-xs whitespace-nowrap">
            <span className="font-bold text-foreground">{stats.masteredCount}</span>{" "}
            <span className="text-muted-foreground">đã thuộc</span>
          </div>
        </div>

        <div className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl sm:rounded-2xl bg-card border border-border/70 shadow-2xs flex items-center gap-1.5 sm:gap-2">
          <Flame className="size-3.5 sm:size-4 text-amber-500 fill-amber-500 shrink-0" />
          <div className="text-xs whitespace-nowrap">
            <span className="font-bold text-foreground">{stats.streakDays}</span>{" "}
            <span className="text-muted-foreground">ngày</span>
          </div>
        </div>
      </div>
    </div>
  );
}

