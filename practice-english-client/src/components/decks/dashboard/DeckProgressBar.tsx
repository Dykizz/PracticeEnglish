"use client";

import { DeckCountsDto } from "@/types/deck";

interface DeckProgressBarProps {
  counts: DeckCountsDto;
}

export function DeckProgressBar({ counts }: DeckProgressBarProps) {
  return (
    <div className="space-y-2 pt-1">
      {/* Thanh tiến độ phân đoạn (Segmented Progress Bar) */}
      <div className="h-2 w-full bg-muted/60 rounded-full overflow-hidden flex gap-0.5 p-0.5">
        {counts.total > 0 ? (
          <>
            {counts.mastered > 0 && (
              <div
                style={{ width: `${(counts.mastered / counts.total) * 100}%` }}
                className="bg-violet-500 h-full rounded-sm transition-all duration-300"
                title={`${counts.mastered} đã thuộc`}
              />
            )}
            {counts.due > 0 && (
              <div
                style={{ width: `${(counts.due / counts.total) * 100}%` }}
                className="bg-rose-500 h-full rounded-sm transition-all duration-300"
                title={`${counts.due} cần ôn`}
              />
            )}
            {counts.learning > 0 && (
              <div
                style={{ width: `${(counts.learning / counts.total) * 100}%` }}
                className="bg-sky-500 h-full rounded-sm transition-all duration-300"
                title={`${counts.learning} đang học`}
              />
            )}
            {counts.newWords > 0 && (
              <div
                style={{ width: `${(counts.newWords / counts.total) * 100}%` }}
                className="bg-muted-foreground/25 h-full rounded-sm transition-all duration-300"
                title={`${counts.newWords} chưa học`}
              />
            )}
          </>
        ) : (
          <div className="w-full bg-muted-foreground/20 h-full rounded-sm" />
        )}
      </div>

      {/* Chỉ số SRS: Chỉ hiển thị các trạng thái có số lượng > 0 để tránh rác thị giác */}
      {counts.total === 0 ? (
        <p className="text-[11px] text-muted-foreground/60 italic pt-0.5">Chưa có từ vựng</p>
      ) : (
        <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground pt-0.5 select-none">
          {counts.due > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-rose-500 shrink-0" />
              <span>
                <strong className="text-foreground font-bold">{counts.due}</strong> cần ôn
              </span>
            </span>
          )}

          {counts.learning > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-sky-500 shrink-0" />
              <span>
                <strong className="text-foreground font-bold">{counts.learning}</strong> đang học
              </span>
            </span>
          )}

          {counts.newWords > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-muted-foreground/50 shrink-0" />
              <span>
                <strong className="text-foreground font-bold">{counts.newWords}</strong> chưa học
              </span>
            </span>
          )}

          {counts.mastered > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-violet-500 shrink-0" />
              <span>
                <strong className="text-foreground font-bold">{counts.mastered}</strong> đã thuộc
              </span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}

