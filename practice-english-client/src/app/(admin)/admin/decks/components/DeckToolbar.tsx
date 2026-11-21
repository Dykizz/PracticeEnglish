"use client";

import { useMemo } from "react";
import { Search, X, RotateCcw, LayoutGrid, Table, Filter } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DeckViewMode } from "@/types/deck";

export interface DeckToolbarProps {
  searchTerm: string;
  onSearchChange: (val: string) => void;
  selectedCategory: string;
  onCategoryChange: (val: string) => void;
  availableCategories: string[];
  viewMode: DeckViewMode;
  onViewModeChange: (mode: DeckViewMode) => void;
  onReset: () => void;
  totalCount: number;
}

export function DeckToolbar({
  searchTerm,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  availableCategories,
  viewMode,
  onViewModeChange,
  onReset,
  totalCount,
}: DeckToolbarProps) {
  const isFiltered = searchTerm.trim().length > 0 || selectedCategory !== "all";

  const categoryItems: Record<string, string> = useMemo(() => {
    const map: Record<string, string> = { all: "Tất cả danh mục" };
    availableCategories.forEach((cat) => {
      map[cat] = cat;
    });
    return map;
  }, [availableCategories]);

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3 p-3 sm:p-3.5 rounded-2xl bg-card border border-border/80 shadow-2xs">
      <div className="flex flex-1 flex-wrap items-center gap-2 sm:gap-2.5">
        <div className="relative w-full sm:flex-1 sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm theo tên, chuyên đề bộ thẻ..."
            className="pl-9 pr-8 h-9 text-xs rounded-xl bg-muted/40 border-border/70 focus-visible:bg-background"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        <div className="flex-1 sm:w-[180px] sm:flex-initial">
          <Select<string>
            items={categoryItems}
            value={selectedCategory}
            onValueChange={(val) => onCategoryChange(val || "all")}
          >
            <SelectTrigger className="w-full h-9 text-xs rounded-xl bg-muted/40 border-border/70">
              <div className="flex items-center gap-1.5 truncate">
                <Filter className="size-3.5 text-muted-foreground shrink-0" />
                <SelectValue placeholder="Danh mục" />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              {Object.entries(categoryItems).map(([val, label]) => (
                <SelectItem key={val} value={val}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isFiltered && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="h-9 px-2.5 text-xs text-muted-foreground hover:text-foreground rounded-xl gap-1 cursor-pointer"
          >
            <RotateCcw className="size-3.5" />
            <span>Đặt lại</span>
          </Button>
        )}
      </div>

      <div className="flex items-center gap-3 self-end sm:self-center">
        <span className="text-xs text-muted-foreground font-medium hidden md:inline">
          <strong className="text-foreground tabular-nums">{totalCount}</strong> bộ từ vựng
        </span>

        <div className="flex items-center p-0.5 rounded-xl bg-muted/50 border border-border/70">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onViewModeChange(DeckViewMode.Grid)}
            className={cn("size-7.5 rounded-lg cursor-pointer", viewMode === DeckViewMode.Grid ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground")}
            title="Xem dạng lưới thẻ trực quan"
          >
            <LayoutGrid className="size-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onViewModeChange(DeckViewMode.Table)}
            className={cn("size-7.5 rounded-lg cursor-pointer", viewMode === DeckViewMode.Table ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground")}
            title="Xem dạng bảng chi tiết"
          >
            <Table className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

