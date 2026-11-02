"use client";

import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2, CheckCircle2, CircleDashed } from "lucide-react";
import { ContextArticleSummaryDto } from "@/types/context-article";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/DataTableColumnHeader";
import { LevelBadge } from "@/components/common/LevelBadge";

interface ContextArticleColumnsProps {
  onDelete: (article: ContextArticleSummaryDto) => void;
  onTogglePublish?: (id: string) => void;
  isTogglingPublish?: boolean;
}

export function getContextArticleColumns({
  onDelete,
  onTogglePublish,
  isTogglingPublish,
}: ContextArticleColumnsProps): ColumnDef<ContextArticleSummaryDto>[] {
  return [
    {
      accessorKey: "titleEn",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Bài đọc & Tiêu đề" />
      ),
      cell: ({ row }) => {
        const article = row.original;
        return (
          <div className="flex flex-col gap-1 py-1 min-w-[240px] max-w-sm">
            <Link
              href={`/admin/context-articles/${article.id}`}
              className="font-bold text-foreground text-sm hover:text-primary transition-colors line-clamp-1"
              title={article.titleEn}
            >
              {article.titleEn}
            </Link>
            <p
              className="text-xs text-muted-foreground line-clamp-1 italic"
              title={article.titleVi}
            >
              {article.titleVi}
            </p>
          </div>
        );
      },
    },
    {
      accessorKey: "topicName",
      header: "Chủ đề & Cấp độ",
      cell: ({ row }) => {
        const article = row.original;
        return (
          <div className="flex flex-wrap items-center gap-1.5 py-1">
            <Badge
              variant="outline"
              className="text-xs font-semibold text-primary bg-primary/10 border-primary/20 px-2.5 py-0.5 rounded-lg"
            >
              {article.topicName || "Chung"}
            </Badge>
            <LevelBadge level={article.level} className="rounded-lg" />
          </div>
        );
      },
    },
    {
      accessorKey: "totalSentences",
      header: "Nội dung câu",
      cell: ({ row }) => {
        const article = row.original;
        return (
          <div className="text-xs text-muted-foreground py-1">
            <span>
              <strong className="text-foreground">{article.totalSentences}</strong> câu
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "totalVocabularies",
      header: "Từ vựng",
      cell: ({ row }) => {
        const article = row.original;
        return (
          <div className="py-1 text-xs whitespace-nowrap">
            <span className="px-2.5 py-1 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/25 font-bold">
              {article.totalVocabularies} từ
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "isPublished",
      header: "Trạng thái",
      cell: ({ row }) => {
        const article = row.original;
        return (
          <Button
            variant="ghost"
            size="sm"
            disabled={isTogglingPublish}
            onClick={() => onTogglePublish?.(article.id)}
            className="h-7 px-2.5 rounded-lg gap-1.5 text-xs font-semibold cursor-pointer"
            title="Nhấp để thay đổi trạng thái xuất bản"
          >
            {article.isPublished ? (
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
        const article = row.original;

        return (
          <div className="flex items-center justify-end gap-1">
            <Button
              render={<Link href={`/admin/context-articles/${article.id}`} />}
              variant="ghost"
              size="icon"
              className="size-8 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 cursor-pointer"
              title="Xem chi tiết bài đọc"
            >
              <Eye className="size-4" />
            </Button>

            <Button
              render={<Link href={`/admin/context-articles/${article.id}/edit`} />}
              variant="ghost"
              size="icon"
              className="size-8 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 cursor-pointer"
              title="Chỉnh sửa bài đọc"
            >
              <Pencil className="size-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(article)}
              className="size-8 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
              title="Xóa bài đọc"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        );
      },
    },
  ];
}
