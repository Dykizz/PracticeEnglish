"use client";

import { RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  TOEIC_FILTER_YEARS,
  TOEIC_SOURCE_LABELS,
  ToeicExamSource,
} from "@/types/toeic";
import { ToeicStatusFilter } from "./builder/toeic-builder-utils";

const SOURCE_LABELS: Record<string, string> = {
  all: "Tất cả nguồn",
  ...TOEIC_SOURCE_LABELS,
};

const YEAR_OPTIONS: Record<string, string> = {
  all: "Tất cả năm",
  ...Object.fromEntries(
    TOEIC_FILTER_YEARS.map((y) => [String(y), `Năm ${y}`])
  ),
};

const YEAR_KEYS: string[] = ["all", ...TOEIC_FILTER_YEARS.map(String)];

const STATUS_LABELS: Record<string, string> = {
  [ToeicStatusFilter.All]: "Tất cả trạng thái",
  [ToeicStatusFilter.Published]: "Đã xuất bản",
  [ToeicStatusFilter.Draft]: "Bản nháp",
};

interface ToeicToolbarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedSource: "all" | ToeicExamSource;
  onSourceChange: (value: "all" | ToeicExamSource) => void;
  selectedYear: string;
  onYearChange: (value: string) => void;
  selectedStatus: ToeicStatusFilter;
  onStatusChange: (value: ToeicStatusFilter) => void;
  hasActiveFilters: boolean;
  onReset: () => void;
}

export function ToeicToolbar({
  searchTerm,
  onSearchChange,
  selectedSource,
  onSourceChange,
  selectedYear,
  onYearChange,
  selectedStatus,
  onStatusChange,
  hasActiveFilters,
  onReset,
}: ToeicToolbarProps) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-3.5 sm:p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 sm:gap-3">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm theo tên đề thi hoặc mô tả..."
          className="pl-9 rounded-xl text-xs sm:text-sm h-9.5 sm:h-10 bg-background/60"
        />
      </div>

      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
        <Select<string>
          items={SOURCE_LABELS}
          value={selectedSource}
          onValueChange={(val) =>
            val && onSourceChange(val as "all" | ToeicExamSource)
          }
        >
          <SelectTrigger className="w-full sm:w-[150px] rounded-xl text-xs sm:text-sm h-9.5 sm:h-10 bg-background/60">
            <SelectValue placeholder="Nguồn đề">
              {SOURCE_LABELS[selectedSource]}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            {Object.entries(SOURCE_LABELS).map(([val, label]) => (
              <SelectItem key={val} value={val} className="rounded-lg">
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          items={YEAR_OPTIONS}
          value={selectedYear}
          onValueChange={(val) => val && onYearChange(val)}
        >
          <SelectTrigger className="w-full sm:w-[140px] rounded-xl text-xs sm:text-sm h-9.5 sm:h-10 bg-background/60">
            <SelectValue placeholder="Năm">
              {YEAR_OPTIONS[selectedYear] ?? "Tất cả năm"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            {YEAR_KEYS.map((val) => (
              <SelectItem key={val} value={val} className="rounded-lg">
                {YEAR_OPTIONS[val]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          items={STATUS_LABELS}
          value={selectedStatus}
          onValueChange={(val) =>
            val && onStatusChange(val as ToeicStatusFilter)
          }
        >
          <SelectTrigger className="col-span-2 sm:col-span-1 w-full sm:w-[165px] rounded-xl text-xs sm:text-sm h-9.5 sm:h-10 bg-background/60">
            <SelectValue placeholder="Trạng thái">
              {STATUS_LABELS[selectedStatus]}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            {Object.entries(STATUS_LABELS).map(([val, label]) => (
              <SelectItem key={val} value={val} className="rounded-lg">
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="col-span-2 sm:col-span-1 h-9 sm:h-10 px-3 rounded-xl text-xs sm:text-sm text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer"
          >
            <RotateCcw className="size-3.5" />
            <span>Đặt lại</span>
          </Button>
        )}
      </div>
    </div>
  );
}

