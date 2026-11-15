"use client";

import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { BarChart3, ExternalLink, Pencil, Trash2 } from "lucide-react";
import { ToeicCatalogDto } from "@/types/toeic-dto";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTableColumnHeader } from "@/components/ui/DataTableColumnHeader";
import { cn } from "@/lib/utils";

interface ToeicColumnsProps {
  onDelete: (exam: ToeicCatalogDto) => void;
  onTogglePublish: (exam: ToeicCatalogDto) => void;
  isTogglingPublish?: boolean;
}

export function getToeicColumns({
  onDelete,
  onTogglePublish,
  isTogglingPublish,
}: ToeicColumnsProps): ColumnDef<ToeicCatalogDto>[] {
  return [
    {
      accessorKey: "title",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Đề thi TOEIC" />
      ),
      cell: ({ row }) => {
        const exam = row.original;
        return (
          <div className="flex flex-col gap-0.5 py-1 min-w-[240px] max-w-sm">
            <Link
              href={`/admin/toeic/${exam.id}/edit`}
              className="text-left font-bold text-sm text-foreground hover:text-primary transition-colors line-clamp-1"
              title={exam.title}
            >
              {exam.title}
            </Link>
            <p className="text-xs text-muted-foreground line-clamp-1">
              {exam.description || "Không có mô tả"}
            </p>
            <span className="text-[11px] font-mono text-muted-foreground/80">
              /{exam.slug}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "source",
      header: "Nguồn & Năm",
      cell: ({ row }) => {
        const exam = row.original;
        return (
          <div className="flex items-center py-1">
            <Badge
              variant="outline"
              className="text-xs font-semibold bg-primary/10 text-primary border-primary/20 px-2 py-0.5 rounded-lg"
            >
              {exam.source} {exam.year}
            </Badge>
          </div>
        );
      },
    },
    {
      accessorKey: "totalQuestions",
      header: "Cấu trúc",
      cell: ({ row }) => {
        const exam = row.original;
        const partsLabel =
          exam.availableParts.length === 7
            ? "Đủ 7 Part"
            : exam.availableParts.length > 0
            ? `Part ${exam.availableParts.join(", ")}`
            : "Chưa có câu hỏi";

        return (
          <div className="flex flex-col gap-0.5 py-1 text-xs">
            <span className="font-semibold text-foreground tabular-nums">
              {exam.totalQuestions} câu • {exam.durationMinutes} phút
            </span>
            <span className="text-muted-foreground">{partsLabel}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "participantsCount",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Lượt thi" />
      ),
      cell: ({ row }) => (
        <span className="text-sm font-semibold text-foreground tabular-nums">
          {(row.original.participantsCount ?? 0).toLocaleString()}
        </span>
      ),
    },
    {
      accessorKey: "isPublished",
      header: "Trạng thái",
      cell: ({ row }) => {
        const exam = row.original;
        const isPublished = exam.isPublished !== false;

        return (
          <button
            type="button"
            disabled={isTogglingPublish}
            onClick={() => onTogglePublish(exam)}
            title="Nhấn để chuyển trạng thái xuất bản"
            className="cursor-pointer disabled:opacity-60"
          >
            <Badge
              variant="outline"
              className={cn(
                "text-xs font-semibold px-2.5 py-0.5 rounded-lg transition-colors",
                isPublished
                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20"
                  : "bg-muted text-muted-foreground border-border hover:bg-muted/80"
              )}
            >
              {isPublished ? "Đã xuất bản" : "Bản nháp"}
            </Badge>
          </button>
        );
      },
    },
    {
      id: "actions",
      header: () => <div className="text-right">Thao tác</div>,
      cell: ({ row }) => {
        const exam = row.original;
        return (
          <div className="flex items-center justify-end gap-1">
            <Link
              href={`/admin/toeic/${exam.id}`}
              title="Tổng quan & Thống kê đề thi"
              className="inline-flex items-center justify-center size-8 rounded-xl text-muted-foreground hover:text-emerald-600 hover:bg-muted transition-colors"
            >
              <BarChart3 className="size-4" />
            </Link>
            <Link
              href={`/toeic/lr/${exam.slug}/overview`}
              target="_blank"
              rel="noopener noreferrer"
              title="Xem đề thi ở giao diện học viên"
              className="inline-flex items-center justify-center size-8 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <ExternalLink className="size-4" />
            </Link>
            <Link
              href={`/admin/toeic/${exam.id}/edit`}
              title="Chỉnh sửa đề thi"
              className="inline-flex items-center justify-center size-8 rounded-xl text-muted-foreground hover:text-primary hover:bg-muted transition-colors"
            >
              <Pencil className="size-4" />
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onDelete(exam)}
              title="Xóa đề thi"
              className="size-8 rounded-xl text-muted-foreground hover:text-destructive cursor-pointer"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        );
      },
    },
  ];
}

