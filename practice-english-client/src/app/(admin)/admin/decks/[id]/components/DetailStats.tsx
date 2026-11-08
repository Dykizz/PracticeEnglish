"use client";

import { BookOpen, GraduationCap, Layers, Sparkles } from "lucide-react";

interface DetailStatsProps {
  total: number;
  beginner: number;
  intermediate: number;
  advanced: number;
  nouns: number;
  verbs: number;
  others: number;
  exampleRate: number;
}

export function DetailStats({
  total,
  beginner,
  intermediate,
  advanced,
  nouns,
  verbs,
  others,
  exampleRate,
}: DetailStatsProps) {
  const safeTotal = Math.max(total, 1);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <div className="rounded-2xl border border-border/70 shadow-2xs bg-card/60 backdrop-blur-xs p-4 sm:p-5 flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">Tổng từ vựng</p>
          <div className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
            {total} <span className="text-xs font-normal text-muted-foreground">thẻ từ</span>
          </div>
          <p className="text-[11px] text-muted-foreground/80 hidden sm:block">Đang hoạt động trong bộ</p>
        </div>
        <div className="size-10 sm:size-11 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
          <BookOpen className="size-5 sm:size-6" />
        </div>
      </div>

      <div className="rounded-2xl border border-border/70 shadow-2xs bg-card/60 backdrop-blur-xs p-4 sm:p-5 flex items-center justify-between">
        <div className="space-y-1.5 flex-1 min-w-0 pr-2">
          <p className="text-xs font-medium text-muted-foreground">Cấp độ CEFR</p>
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5 min-h-[22px]">
            {beginner > 0 && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <span className="size-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span>{beginner} A</span>
              </span>
            )}
            {intermediate > 0 && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[11px] font-semibold bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
                <span className="size-1.5 rounded-full bg-sky-500 shrink-0" />
                <span>{intermediate} B</span>
              </span>
            )}
            {advanced > 0 && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[11px] font-semibold bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                <span className="size-1.5 rounded-full bg-purple-500 shrink-0" />
                <span>{advanced} C</span>
              </span>
            )}
            {total === 0 && (
              <span className="text-[11px] text-muted-foreground italic">Chưa có từ vựng</span>
            )}
          </div>
       
          <div className="h-1.5 w-full rounded-full bg-muted/60 overflow-hidden flex gap-0.5 mt-1">
            {beginner > 0 && <div style={{ width: `${(beginner / safeTotal) * 100}%` }} className="bg-emerald-500 h-full rounded-full transition-all" />}
            {intermediate > 0 && <div style={{ width: `${(intermediate / safeTotal) * 100}%` }} className="bg-sky-500 h-full rounded-full transition-all" />}
            {advanced > 0 && <div style={{ width: `${(advanced / safeTotal) * 100}%` }} className="bg-purple-500 h-full rounded-full transition-all" />}
          </div>
          <p className="text-[11px] text-muted-foreground/80 hidden sm:block truncate">Phân bổ theo độ khó CEFR</p>
        </div>
        <div className="size-10 sm:size-11 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center shrink-0">
          <GraduationCap className="size-5 sm:size-6" />
        </div>
      </div>

      <div className="rounded-2xl border border-border/70 shadow-2xs bg-card/60 backdrop-blur-xs p-4 sm:p-5 flex items-center justify-between">
        <div className="space-y-1.5 flex-1 min-w-0 pr-2">
          <p className="text-xs font-medium text-muted-foreground">Cơ cấu từ loại</p>
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5 min-h-[22px]">
            {nouns > 0 && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[11px] font-semibold bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20">
                <span className="size-1.5 rounded-full bg-violet-500 shrink-0" />
                <span>{nouns} Danh</span>
              </span>
            )}
            {verbs > 0 && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[11px] font-semibold bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
                <span className="size-1.5 rounded-full bg-sky-500 shrink-0" />
                <span>{verbs} Động</span>
              </span>
            )}
            {others > 0 && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[11px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                <span className="size-1.5 rounded-full bg-amber-500 shrink-0" />
                <span>{others} Khác</span>
              </span>
            )}
            {total === 0 && (
              <span className="text-[11px] text-muted-foreground italic">Chưa có từ vựng</span>
            )}
          </div>
         
          <div className="h-1.5 w-full rounded-full bg-muted/60 overflow-hidden flex gap-0.5 mt-1">
            {nouns > 0 && <div style={{ width: `${(nouns / safeTotal) * 100}%` }} className="bg-violet-500 h-full rounded-full transition-all" />}
            {verbs > 0 && <div style={{ width: `${(verbs / safeTotal) * 100}%` }} className="bg-sky-500 h-full rounded-full transition-all" />}
            {others > 0 && <div style={{ width: `${(others / safeTotal) * 100}%` }} className="bg-amber-500 h-full rounded-full transition-all" />}
          </div>
          <p className="text-[11px] text-muted-foreground/80 hidden sm:block truncate">Gồm danh từ, động từ & từ khác</p>
        </div>
        <div className="size-10 sm:size-11 rounded-xl bg-violet-500/10 text-violet-500 flex items-center justify-center shrink-0">
          <Layers className="size-5 sm:size-6" />
        </div>
      </div>

      <div className="rounded-2xl border border-border/70 shadow-2xs bg-card/60 backdrop-blur-xs p-4 sm:p-5 flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">Có câu ví dụ minh họa</p>
          <div className="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums">
            {exampleRate}%
          </div>
          <p className="text-[11px] text-muted-foreground/80 hidden sm:block">Chất lượng dữ liệu ngữ cảnh</p>
        </div>
        <div className="size-10 sm:size-11 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
          <Sparkles className="size-5 sm:size-6" />
        </div>
      </div>
    </div>
  );
}
