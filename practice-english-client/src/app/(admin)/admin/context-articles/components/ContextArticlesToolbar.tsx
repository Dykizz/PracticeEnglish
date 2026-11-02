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

interface ContextArticlesToolbarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedTopic: string;
  onTopicChange: (value: string) => void;
  topicFilterItems: Record<string, string>;
  selectedLevel: string;
  onLevelChange: (value: string) => void;
  levelFilterItems: Record<string, string>;
}

export function ContextArticlesToolbar({
  searchTerm,
  onSearchChange,
  selectedTopic,
  onTopicChange,
  topicFilterItems,
  selectedLevel,
  onLevelChange,
  levelFilterItems,
}: ContextArticlesToolbarProps) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm kiếm theo tiêu đề tiếng Anh hoặc tiếng Việt..."
          className="pl-9 rounded-xl text-sm h-10 bg-background/60"
        />
      </div>

      <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
        <Select
          items={topicFilterItems}
          value={selectedTopic}
          onValueChange={(val) => onTopicChange(val || "all")}
        >
          <SelectTrigger className="w-full sm:w-[190px] rounded-xl text-xs sm:text-sm h-10">
            <SelectValue placeholder="Tất cả chủ đề" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(topicFilterItems).map(([val, label]) => (
              <SelectItem key={val} value={val}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          items={levelFilterItems}
          value={selectedLevel}
          onValueChange={(val) => onLevelChange(val || "all")}
        >
          <SelectTrigger className="w-full sm:w-[170px] rounded-xl text-xs sm:text-sm h-10">
            <SelectValue placeholder="Tất cả cấp độ" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(levelFilterItems).map(([val, label]) => (
              <SelectItem key={val} value={val}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

