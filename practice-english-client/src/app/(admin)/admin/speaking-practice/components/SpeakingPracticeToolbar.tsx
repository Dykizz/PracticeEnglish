import { Filter, LayoutGrid, Table as TableIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TopicDto } from "@/types/topic";
import { cn } from "@/lib/utils";

export type ViewMode = "table" | "grid";

interface SpeakingPracticeToolbarProps {
  topics: TopicDto[];
  topicFilterItems: Record<string, string>;
  selectedTopicSlug: string;
  onTopicChange: (slug: string) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  className?: string;
}

export function SpeakingPracticeToolbar({
  topics,
  topicFilterItems,
  selectedTopicSlug,
  onTopicChange,
  viewMode,
  onViewModeChange,
  className,
}: SpeakingPracticeToolbarProps) {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
        className
      )}
    >
      <div className="flex items-center gap-2.5 flex-wrap w-full sm:w-auto">
        <Filter className="size-4.5 text-muted-foreground shrink-0" />
        <span className="text-xs sm:text-sm md:text-base font-semibold text-foreground/85">
          Lọc theo chủ đề:
        </span>
        <Select
          items={topicFilterItems}
          value={selectedTopicSlug || "all"}
          onValueChange={(val) => onTopicChange(val === "all" ? "" : (val as string))}
        >
          <SelectTrigger className="w-full sm:w-[240px] h-9.5 sm:h-10 rounded-xl text-xs sm:text-sm md:text-base bg-card">
            <SelectValue placeholder="Tất cả chủ đề" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-sm md:text-base font-medium">
              Tất cả chủ đề
            </SelectItem>
            {topics.map((t) => (
              <SelectItem key={t.id} value={t.slug} className="text-sm md:text-base">
                {t.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 sm:flex items-center bg-muted/60 p-1 rounded-xl border border-border/60 w-full sm:w-auto">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onViewModeChange("table")}
          className={cn(
            "h-8 px-3 rounded-lg text-xs font-semibold gap-1.5 cursor-pointer transition-all",
            viewMode === "table"
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <TableIcon className="size-3.5" />
          <span>Bảng</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onViewModeChange("grid")}
          className={cn(
            "h-8 px-3 rounded-lg text-xs font-semibold gap-1.5 cursor-pointer transition-all",
            viewMode === "grid"
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <LayoutGrid className="size-3.5" />
          <span>Lưới thẻ</span>
        </Button>
      </div>
    </div>
  );
}
