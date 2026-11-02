import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ArticleLevel } from "@/types/context-article";
import { CefrLevel } from "@/types/vocabulary";

interface LevelBadgeProps {
  level?: ArticleLevel | CefrLevel | string;
  className?: string;
  size?: "sm" | "default";
}

export function getLevelBadgeStyle(level?: ArticleLevel | CefrLevel | string): string {
  switch (level) {
    case ArticleLevel.Beginner:
    case CefrLevel.A1:
    case CefrLevel.A2:
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30";
    case ArticleLevel.Advanced:
    case CefrLevel.C1:
    case CefrLevel.C2:
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30";
    case ArticleLevel.Intermediate:
    case CefrLevel.B1:
    case CefrLevel.B2:
    default:
      return "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30";
  }
}

export function LevelBadge({
  level = ArticleLevel.Intermediate,
  className,
  size = "default",
}: LevelBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "font-bold border",
        size === "sm" ? "text-[10px] px-1.5 py-0" : "text-xs px-2.5 py-0.5",
        getLevelBadgeStyle(level),
        className
      )}
    >
      {level}
    </Badge>
  );
}
