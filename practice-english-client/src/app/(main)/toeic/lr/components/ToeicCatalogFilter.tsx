"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, RotateCcw, Calendar, BookOpen } from "lucide-react";
import {
  TOEIC_FILTER_YEARS,
  TOEIC_SOURCE_LABELS,
  ToeicExamSource,
} from "@/types/toeic";
import { ToeicCatalogFilterState } from "../hooks/useToeicCatalog";

interface ToeicCatalogFilterProps {
  filters: ToeicCatalogFilterState;
  onFilterChange: (updated: Partial<ToeicCatalogFilterState>) => void;
  onReset: () => void;
  resultCount: number;
  totalCount: number;
}

const YEARS: ("ALL" | number)[] = ["ALL", ...TOEIC_FILTER_YEARS];
const SOURCES: ("ALL" | ToeicExamSource)[] = [
  "ALL",
  ToeicExamSource.ETS,
  ToeicExamSource.Hacker,
  ToeicExamSource.Economy,
  ToeicExamSource.Custom,
];

export default function ToeicCatalogFilter({
  filters,
  onFilterChange,
  onReset,
  resultCount,
  totalCount,
}: ToeicCatalogFilterProps) {
  const isFiltered =
    filters.searchQuery !== "" ||
    filters.source !== "ALL" ||
    filters.year !== "ALL";

  return (
    <div className="bg-card border border-border/70 rounded-2xl p-3 sm:p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 sm:gap-3">
      <div className="relative flex-1">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          value={filters.searchQuery}
          onChange={(e) => onFilterChange({ searchQuery: e.target.value })}
          placeholder="Tìm tên đề thi (VD: ETS 2024, Test 1...)"
          className="pl-10 h-9.5 sm:h-10 bg-background/70 border-border/80 focus-visible:ring-primary/30 rounded-xl text-xs sm:text-sm"
        />
        {filters.searchQuery && (
          <button
            type="button"
            onClick={() => onFilterChange({ searchQuery: "" })}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
          >
            Xóa
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-3 shrink-0 sm:flex-wrap sm:justify-end text-xs">
        <div className="flex items-center gap-1.5 min-w-0">
          <BookOpen className="size-3.5 text-muted-foreground hidden sm:block shrink-0" />
          <span className="text-muted-foreground font-medium hidden sm:inline">Nguồn:</span>
          <Select
            value={String(filters.source)}
            onValueChange={(val) =>
              onFilterChange({
                source: !val || val === "ALL" ? "ALL" : (val as ToeicExamSource),
              })
            }
          >
            <SelectTrigger className="h-9 w-full sm:w-[138px] text-xs bg-background/80 rounded-xl border-border/80">
              <SelectValue placeholder="Tất cả nguồn">
                {filters.source === "ALL"
                  ? "Tất cả nguồn"
                  : TOEIC_SOURCE_LABELS[filters.source]}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {SOURCES.map((s) => (
                <SelectItem key={s} value={s} className="text-xs">
                  {s === "ALL" ? "Tất cả nguồn" : TOEIC_SOURCE_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-1.5 min-w-0">
          <Calendar className="size-3.5 text-muted-foreground hidden sm:block shrink-0" />
          <span className="text-muted-foreground font-medium hidden sm:inline">Năm:</span>
          <Select
            value={String(filters.year)}
            onValueChange={(val) =>
              onFilterChange({
                year: val === "ALL" ? "ALL" : Number(val),
              })
            }
          >
            <SelectTrigger className="h-9 w-full sm:w-[132px] text-xs bg-background/80 rounded-xl border-border/80">
              <SelectValue placeholder="Tất cả năm">
                {filters.year === "ALL" ? "Tất cả năm" : `Năm ${filters.year}`}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {YEARS.map((y) => (
                <SelectItem key={String(y)} value={String(y)} className="text-xs">
                  {y === "ALL" ? "Tất cả năm" : `Năm ${y}`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="w-px h-5 bg-border/60 hidden sm:block" />

        <span className="hidden sm:inline text-muted-foreground font-medium">
          Hiển thị <strong className="text-foreground">{resultCount}</strong> / {totalCount} đề thi
        </span>

        {isFiltered && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="col-span-2 sm:col-span-1 h-8.5 sm:h-9 px-2.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted rounded-xl cursor-pointer"
          >
            <RotateCcw className="size-3 mr-1" />
            Đặt lại
          </Button>
        )}
      </div>
    </div>
  );
}

