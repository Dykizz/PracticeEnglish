import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PaginationControlProps {
  pageNumber: number;
  totalPages: number;
  totalItems?: number;
  itemName?: string;
  onPageChange: (page: number) => void;
  className?: string;
}

export function PaginationControl({
  pageNumber,
  totalPages,
  totalItems,
  itemName = "mục",
  onPageChange,
  className,
}: PaginationControlProps) {
  if (totalPages <= 1) return null;

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border/60 pt-5",
        className
      )}
    >
      <span className="text-xs sm:text-sm text-muted-foreground">
        Hiển thị trang <strong className="font-semibold text-foreground">{pageNumber}</strong> trên tổng số{" "}
        <strong className="font-semibold text-foreground">{totalPages}</strong>
        {totalItems !== undefined ? ` (${totalItems} ${itemName})` : ""}
      </span>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="default"
          disabled={pageNumber <= 1}
          onClick={() => onPageChange(Math.max(1, pageNumber - 1))}
          className="gap-1.5 rounded-xl h-9 text-xs sm:text-sm font-medium cursor-pointer"
        >
          <ChevronLeft className="size-4" />
          <span>Trước</span>
        </Button>

        <Button
          variant="outline"
          size="default"
          disabled={pageNumber >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, pageNumber + 1))}
          className="gap-1.5 rounded-xl h-9 text-xs sm:text-sm font-medium cursor-pointer"
        >
          <span>Sau</span>
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
