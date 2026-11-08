"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, CalendarDays, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getMonthlyActivitySummary } from "@/lib/study-streak-helper";

interface MonthlyActivityTimelineProps {
  activityMap: Record<string, number>;
}

export function MonthlyActivityTimeline({
  activityMap,
}: MonthlyActivityTimelineProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const months = useMemo(() => {
    return getMonthlyActivitySummary(activityMap, 12);
  }, [activityMap]);

  if (months.length === 0) return null;

  const maxMonthReviews = Math.max(...months.map((m) => m.totalReviews), 1);
  const displayMonths = isExpanded ? months : months.slice(0, 3);

  return (
    <div className="pt-3 border-t border-border/50 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold text-foreground">
          <CalendarDays className="size-4 text-primary" />
          <span>Hoạt Động Theo Từng Tháng</span>
        </div>
        {months.length > 3 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded((prev) => !prev)}
            className="h-7 text-xs font-semibold text-muted-foreground hover:text-foreground gap-1 px-2"
          >
            <span>{isExpanded ? "Thu gọn" : `Xem thêm (${months.length - 3} tháng)`}</span>
            {isExpanded ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {displayMonths.map((m) => {
          const percent = Math.round((m.totalReviews / maxMonthReviews) * 100);

          return (
            <div
              key={m.key}
              className="p-3 rounded-xl bg-card border border-border/60 space-y-2 hover:border-primary/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-foreground">{m.monthName}</span>
                <span className="text-xs font-black text-primary font-mono">
                  {m.totalReviews} lượt
                </span>
              </div>

              {/* Thanh tiến độ trực quan hóa lượng ôn tập theo tháng */}
              <div className="h-1.5 w-full bg-muted/60 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-300"
                  style={{ width: `${percent}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="size-3 text-emerald-500" />
                  <span>{m.activeDays} ngày có ôn</span>
                </span>
                <span>Đỉnh: {m.maxDayCount} lượt/ngày</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

