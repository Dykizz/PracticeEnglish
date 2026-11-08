"use client";

import { useMemo } from "react";
import { ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface TablePaginationBarProps {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  className?: string;
}

export function TablePaginationBar({
  currentPage,
  totalPages,
  pageSize,
  pageSizeOptions = [6, 9, 18, 27],
  onPageChange,
  onPageSizeChange,
  className,
}: TablePaginationBarProps) {
  const pageSizeItems = useMemo(() => {
    return pageSizeOptions.reduce<Record<string, string>>((acc, size) => {
      acc[String(size)] = `${size} / trang`;
      return acc;
    }, {});
  }, [pageSizeOptions]);

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row items-center justify-between gap-3 px-1 py-1",
        className
      )}
    >
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground whitespace-nowrap">Hiển thị:</span>
          <Select
            items={pageSizeItems}
            value={String(pageSize)}
            onValueChange={(val) => {
              if (val) {
                onPageSizeChange(Number(val));
              }
            }}
          >
            <SelectTrigger size="sm" className="h-8 text-xs font-medium bg-card rounded-lg">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {pageSizeOptions.map((size) => (
                <SelectItem key={size} value={String(size)} className="text-xs">
                  {size} / trang
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <span className="text-muted-foreground/30 text-xs hidden sm:inline">•</span>

        <div className="text-xs text-muted-foreground whitespace-nowrap">
          Trang{" "}
          <span className="font-semibold text-foreground">{currentPage}</span>{" "}
          /{" "}
          <span className="font-semibold text-foreground">{totalPages}</span>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="icon"
          className="size-8 rounded-lg cursor-pointer"
          onClick={() => onPageChange(1)}
          disabled={currentPage <= 1}
          title="Trang đầu"
        >
          <ChevronsLeft className="size-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="size-8 rounded-lg cursor-pointer"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1}
          title="Trang trước"
        >
          <ChevronLeft className="size-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="size-8 rounded-lg cursor-pointer"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage >= totalPages}
          title="Trang tiếp"
        >
          <ChevronRight className="size-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="size-8 rounded-lg cursor-pointer"
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage >= totalPages}
          title="Trang cuối"
        >
          <ChevronsRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}

