import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EssayPaginationProps {
  pageNumber: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export function EssayPagination({
  pageNumber,
  totalPages,
  totalItems,
  onPageChange,
}: EssayPaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border/60 pt-5">
      {/* Thông tin số trang và tổng số bài */}
      <span className="text-sm sm:text-base text-muted-foreground">
        Hiển thị trang <strong className="font-semibold text-foreground">{pageNumber}</strong> trên tổng số{" "}
        <strong className="font-semibold text-foreground">{totalPages}</strong> ({totalItems} bài viết)
      </span>

      {/* Nút lùi / tiến trang */}
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="default"
          disabled={pageNumber <= 1}
          onClick={() => onPageChange(Math.max(1, pageNumber - 1))}
          className="gap-1.5 rounded-xl h-9 text-sm font-medium"
        >
          <ChevronLeft className="size-4" />
          <span>Trước</span>
        </Button>

        <Button
          variant="outline"
          size="default"
          disabled={pageNumber >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, pageNumber + 1))}
          className="gap-1.5 rounded-xl h-9 text-sm font-medium"
        >
          <span>Sau</span>
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
