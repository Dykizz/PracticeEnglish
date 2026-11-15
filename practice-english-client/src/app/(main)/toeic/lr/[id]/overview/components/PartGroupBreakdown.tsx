import { evaluatePartPace, TOEIC_PART_CONFIGS } from "@/types/toeic";
import { ToeicPartNumber } from "@/types/toeic-dto";
import { cn } from "@/lib/utils";

export interface PartAccuracyItem {
  partNumber: ToeicPartNumber;
  correct: number;
  total: number;
  accuracy: number;
  avgSecondsPerQuestion?: number | null;
}

interface PartGroupBreakdownProps {
  title: string;
  tone: "sky" | "indigo";
  stats: PartAccuracyItem[];
}

export default function PartGroupBreakdown({
  title,
  tone,
  stats,
}: PartGroupBreakdownProps) {
  return (
    <div
      className={cn(
        "space-y-3 rounded-xl border p-4",
        tone === "sky"
          ? "border-sky-500/20 bg-sky-500/[0.03]"
          : "border-indigo-500/20 bg-indigo-500/[0.03]"
      )}
    >
      <h3
        className={cn(
          "text-xs font-semibold uppercase tracking-wider",
          tone === "sky"
            ? "text-sky-700 dark:text-sky-400"
            : "text-indigo-700 dark:text-indigo-400"
        )}
      >
        {title}
      </h3>
      {stats.length === 0 ? (
        <p className="text-xs text-muted-foreground italic">
          Chưa có dữ liệu cho nhóm này.
        </p>
      ) : (
        <div className="space-y-2.5">
          {stats.map((stat) => {
            const pace =
              stat.avgSecondsPerQuestion != null && stat.avgSecondsPerQuestion > 0
                ? evaluatePartPace(
                    stat.partNumber,
                    stat.avgSecondsPerQuestion,
                    stat.accuracy
                  )
                : null;

            return (
              <div key={stat.partNumber} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs tabular-nums gap-2">
                  <span className="font-medium text-foreground">
                    {TOEIC_PART_CONFIGS[stat.partNumber]?.name || `Part ${stat.partNumber}`}
                  </span>
                  <span className="text-muted-foreground shrink-0">
                    {stat.correct}/{stat.total}{" "}
                    <strong className="text-foreground">({stat.accuracy.toFixed(2)}%)</strong>
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-300",
                      stat.accuracy >= 75
                        ? "bg-emerald-500"
                        : stat.accuracy >= 50
                          ? "bg-amber-500"
                          : "bg-rose-500"
                    )}
                    style={{ width: `${stat.accuracy}%` }}
                  />
                </div>
                {stat.avgSecondsPerQuestion != null &&
                  stat.avgSecondsPerQuestion > 0 &&
                  pace && (
                    <div className="flex items-center justify-between text-[11px] tabular-nums gap-2">
                      <span className="text-muted-foreground">
                        Tốc độ TB: ~{stat.avgSecondsPerQuestion.toFixed(1)}s/câu{" "}
                        <span className="text-muted-foreground/70">(mốc ≤{pace.targetSeconds}s)</span>
                      </span>
                      <span
                        className={cn(
                          "font-medium shrink-0",
                          pace.status === "fast"
                            ? "text-emerald-600 dark:text-emerald-400"
                            : pace.status === "near"
                              ? "text-amber-600 dark:text-amber-400"
                              : "text-rose-600 dark:text-rose-400"
                        )}
                      >
                        {pace.shortLabel}
                      </span>
                    </div>
                  )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
