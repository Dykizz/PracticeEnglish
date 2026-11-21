"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CriteriaScoreItem {
  id: string;
  label: string;
  desc?: string;
  score: number;
  feedback?: string;
}

interface CriteriaScorecardListProps {
  items: CriteriaScoreItem[];
  title?: string;
  hint?: string;
  columns?: 1 | 2;
}

function getScoreColor(score: number): string {
  if (score >= 80) {
    return "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
  }
  if (score >= 65) {
    return "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20";
  }
  if (score >= 50) {
    return "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20";
  }
  return "text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20";
}

export function CriteriaScorecardList({
  items,
  title = "4 Tiêu chí đánh giá (Thang 100)",
  hint = "Bấm để xem lý do chấm",
  columns = 1,
}: CriteriaScorecardListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (!items || items.length === 0) return null;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs sm:text-base font-bold text-foreground">
          {title}
        </span>
        <span className="text-[11px] sm:text-xs text-muted-foreground shrink-0">{hint}</span>
      </div>

      <div
        className={cn(
          "grid gap-2",
          columns === 2 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
        )}
      >
        {items.map((item) => {
          const isExpanded = expandedId === item.id;
          const scoreColor = getScoreColor(item.score);

          return (
            <div
              key={item.id}
              className="rounded-xl border border-border/50 bg-muted/20 overflow-hidden transition-all"
            >
              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() =>
                  setExpandedId((prev) => (prev === item.id ? null : item.id))
                }
                className="w-full p-2.5 sm:p-3.5 flex items-center justify-between text-left hover:bg-muted/40 transition-colors cursor-pointer"
              >
                <div className="space-y-0.5 pr-2 min-w-0">
                  <span className="text-xs sm:text-sm font-semibold text-foreground block truncate">
                    {item.label}
                  </span>
                  {item.desc && (
                    <p className="text-xs text-muted-foreground line-clamp-1">
                      {item.desc}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={cn(
                      "text-xs sm:text-sm font-bold font-mono px-2.5 py-0.5 rounded-lg border",
                      scoreColor
                    )}
                  >
                    {item.score}/100
                  </span>
                  <span className="text-muted-foreground">
                    {isExpanded ? (
                      <ChevronUp className="size-4" />
                    ) : (
                      <ChevronDown className="size-4" />
                    )}
                  </span>
                </div>
              </button>

              {isExpanded && (
                <div className="px-3.5 sm:px-4 pb-3.5 pt-2 border-t border-border/40 text-sm leading-relaxed animate-in fade-in duration-150 space-y-1">
                  <span className="font-semibold text-xs uppercase tracking-wider text-muted-foreground block">
                    Lý do chấm điểm
                  </span>
                  <p className="text-foreground/90 text-xs sm:text-sm leading-relaxed">
                    {item.feedback || "Chưa có nhận xét chi tiết cho tiêu chí này."}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
