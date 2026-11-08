"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2, CheckCircle2, CircleDashed, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/DataTable";
import { DataTableColumnHeader } from "@/components/ui/DataTableColumnHeader";
import { DeckSummaryDto } from "@/types/deck";
import { cn } from "@/lib/utils";
import { getDeckColorStyle } from "@/lib/deck-color-utils";

export interface DeckTableViewProps {
  decks: DeckSummaryDto[];
  onEditDeck: (deck: DeckSummaryDto) => void;
  onDeleteDeck: (deck: DeckSummaryDto) => void;
  onTogglePublic?: (id: string) => void;
  isTogglingPublic?: boolean;
  activeJobDeckIds?: Set<string>;
  isLoading?: boolean;
}

export function DeckTableView({
  decks,
  onEditDeck,
  onDeleteDeck,
  onTogglePublic,
  isTogglingPublic = false,
  activeJobDeckIds,
  isLoading = false,
}: DeckTableViewProps) {
  const columns: ColumnDef<DeckSummaryDto>[] = useMemo(
    () => [
      {
        accessorKey: "title",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Bộ từ vựng & Tiêu đề" />
        ),
        cell: ({ row }) => {
          const deck = row.original;
          const { className: colorClass, style: colorStyle } = getDeckColorStyle(deck.color);
          return (
            <div className="flex items-center gap-2.5 py-1 min-w-[240px] max-w-sm">
              <div
                className={cn(
                  "size-2.5 rounded-full shrink-0 shadow-2xs",
                  colorClass ? cn("bg-gradient-to-r", colorClass) : ""
                )}
                style={colorStyle}
              />
              <div className="flex flex-col gap-1 min-w-0">
                <Link
                  href={`/admin/decks/${deck.id}`}
                  className="font-bold text-foreground text-sm hover:text-primary transition-colors line-clamp-1"
                  title={deck.title}
                >
                  {deck.title}
                </Link>
                <p
                  className="text-xs text-muted-foreground line-clamp-1 italic"
                  title={deck.description}
                >
                  {deck.description || "Chưa có mô tả"}
                </p>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "category",
        header: "Danh mục",
        cell: ({ row }) => {
          const deck = row.original;
          return (
            <div className="flex flex-wrap items-center gap-1.5 py-1">
              <Badge
                variant="outline"
                className="text-xs font-semibold text-primary bg-primary/10 border-primary/20 px-2.5 py-0.5 rounded-lg"
              >
                {deck.category || "Chung"}
              </Badge>
            </div>
          );
        },
      },
      {
        accessorKey: "learnerCount",
        header: "Học viên",
        cell: ({ row }) => {
          const deck = row.original;
          return (
            <div className="text-xs text-muted-foreground py-1">
              <span>
                <strong className="text-foreground">
                  {(deck.learnerCount || 0).toLocaleString("vi-VN")}
                </strong>{" "}
                học viên
              </span>
            </div>
          );
        },
      },
      {
        id: "wordsCount",
        header: "Từ vựng",
        cell: ({ row }) => {
          const deck = row.original;
          const isGenerating = activeJobDeckIds?.has(deck.id);
          return (
            <div className="py-1 text-xs whitespace-nowrap flex items-center gap-1.5">
              <span className="px-2.5 py-1 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/25 font-bold">
                {deck.counts?.total ?? 0} từ
              </span>
              {isGenerating && (
                <Badge
                  variant="secondary"
                  className="gap-1 text-[11px] font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/30 px-2 py-0.5 animate-pulse"
                >
                  <Loader2 className="size-3 animate-spin text-amber-600 dark:text-amber-400" />
                  <span>Đang sinh audio...</span>
                </Badge>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "isPublic",
        header: "Trạng thái",
        cell: ({ row }) => {
          const deck = row.original;
          return (
            <Button
              variant="ghost"
              size="sm"
              disabled={isTogglingPublic}
              onClick={() => onTogglePublic?.(deck.id)}
              className="h-7 px-2.5 rounded-lg gap-1.5 text-xs font-semibold cursor-pointer"
              title="Nhấp để thay đổi trạng thái công khai"
            >
              {deck.isPublic ? (
                <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="size-3.5" />
                  <span>Công khai</span>
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <CircleDashed className="size-3.5" />
                  <span>Bản nháp</span>
                </span>
              )}
            </Button>
          );
        },
      },
      {
        id: "actions",
        header: () => <div className="text-right">Thao tác</div>,
        cell: ({ row }) => {
          const deck = row.original;
          return (
            <div className="flex items-center justify-end gap-1">
              <Button
                render={<Link href={`/admin/decks/${deck.id}`} />}
                variant="ghost"
                size="icon"
                className="size-8 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 cursor-pointer"
                title="Xem chi tiết & quản lý từ vựng"
              >
                <Eye className="size-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onEditDeck(deck)}
                className="size-8 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 cursor-pointer"
                title="Chỉnh sửa bộ từ vựng"
              >
                <Pencil className="size-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onDeleteDeck(deck)}
                className="size-8 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                title="Xóa bộ từ vựng"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          );
        },
      },
    ],
    [onEditDeck, onDeleteDeck, onTogglePublic, isTogglingPublic, activeJobDeckIds]
  );

  return (
    <DataTable
      columns={columns}
      data={decks}
      isLoading={isLoading}
      pageSize={10}
      pageSizeOptions={[10, 20, 50]}
      emptyMessage="Không tìm thấy bộ từ vựng nào phù hợp."
    />
  );
}
