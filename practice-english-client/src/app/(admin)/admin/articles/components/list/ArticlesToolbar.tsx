"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ArticlesToolbarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedType: string;
  onTypeChange: (value: string) => void;
  typeFilterItems: Record<string, string>;
  selectedTopic: string;
  onTopicChange: (value: string) => void;
  topicFilterItems: Record<string, string>;
  selectedLevel: string;
  onLevelChange: (value: string) => void;
  levelFilterItems: Record<string, string>;
}

export function ArticlesToolbar({
  searchTerm,
  onSearchChange,
  selectedType,
  onTypeChange,
  typeFilterItems,
  selectedTopic,
  onTopicChange,
  topicFilterItems,
  selectedLevel,
  onLevelChange,
  levelFilterItems,
}: ArticlesToolbarProps) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-3.5 sm:p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 sm:gap-3">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm theo tiêu đề tiếng Anh hoặc tiếng Việt..."
          className="pl-9 rounded-xl text-xs sm:text-sm h-9.5 sm:h-10 bg-background/60"
        />
      </div>

      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
        {/* Bộ lọc Thể loại */}
        <Select
          items={typeFilterItems}
          value={selectedType}
          onValueChange={(val) => val && onTypeChange(val)}
        >
          <SelectTrigger className="w-full sm:w-[155px] rounded-xl text-xs sm:text-sm h-9.5 sm:h-10 bg-background/60">
            <SelectValue placeholder="Thể loại">
              {typeFilterItems[selectedType] || "Thể loại"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            {Object.entries(typeFilterItems).map(([val, label]) => (
              <SelectItem key={val} value={val} className="rounded-lg">
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Bộ lọc Chủ đề */}
        <Select
          items={topicFilterItems}
          value={selectedTopic}
          onValueChange={(val) => val && onTopicChange(val)}
        >
          <SelectTrigger className="w-full sm:w-[165px] rounded-xl text-xs sm:text-sm h-9.5 sm:h-10 bg-background/60">
            <SelectValue placeholder="Chủ đề">
              {topicFilterItems[selectedTopic] || "Chủ đề"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            {Object.entries(topicFilterItems).map(([val, label]) => (
              <SelectItem key={val} value={val} className="rounded-lg">
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Bộ lọc Cấp độ CEFR */}
        <Select
          items={levelFilterItems}
          value={selectedLevel}
          onValueChange={(val) => val && onLevelChange(val)}
        >
          <SelectTrigger className="col-span-2 sm:col-span-1 w-full sm:w-[165px] rounded-xl text-xs sm:text-sm h-9.5 sm:h-10 bg-background/60">
            <SelectValue placeholder="Cấp độ">
              {levelFilterItems[selectedLevel] || "Cấp độ"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            {Object.entries(levelFilterItems).map(([val, label]) => (
              <SelectItem key={val} value={val} className="rounded-lg">
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export type { ArticlesToolbarProps };
