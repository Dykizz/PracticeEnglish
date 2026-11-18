"use client";

import { Clock } from "lucide-react";
import { formatRelativeTime, cn } from "@/lib/utils";
import { useAuthStore } from "@/store/use-auth-store";

interface PracticeCardProgressProps {
  completedCount: number;
  totalCount: number;
  isCompleted?: boolean;
  lastPracticedAt?: string | null;
  className?: string;
}

export function PracticeCardProgress({
  completedCount,
  totalCount,
  isCompleted: isCompletedProp = false,
  lastPracticedAt,
  className,
}: PracticeCardProgressProps) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (!isAuthenticated) return null;

  const isCompleted =
    isCompletedProp || (completedCount >= totalCount && totalCount > 0);
  const percent = isCompletedProp
    ? 100
    : totalCount > 0
    ? Math.min(100, Math.max(0, Math.round((completedCount / totalCount) * 100)))
    : 0;

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Tiến độ</span>
        <span className="font-semibold text-foreground">{percent}%</span>
      </div>

      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
        <div
          className={cn(
            "h-full transition-all duration-300 rounded-full",
            isCompleted ? "bg-emerald-500" : "bg-primary"
          )}
          style={{ width: `${percent}%` }}
        />
      </div>

      {lastPracticedAt && (completedCount > 0 || isCompleted) && (
        <div className="flex items-center justify-between text-xs text-muted-foreground pt-0.5">
          <span className="flex items-center gap-1.5">
            <Clock className="size-3 shrink-0 text-muted-foreground/70" />
            <span>Luyện gần nhất:</span>
          </span>
          <span className="font-medium text-foreground/80">
            {formatRelativeTime(lastPracticedAt)}
          </span>
        </div>
      )}
    </div>
  );
}
