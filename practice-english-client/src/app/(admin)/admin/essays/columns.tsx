import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { EssaySummaryDto } from "@/types/essay";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/DataTableColumnHeader";

interface EssayColumnsProps {
  onDelete: (essay: EssaySummaryDto) => void;
  topicsMap: Map<string, string>;
}

export function getEssayColumns({
  onDelete,
  topicsMap,
}: EssayColumnsProps): ColumnDef<EssaySummaryDto>[] {
  return [
    {
      accessorKey: "title",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Tiêu đề & Chủ đề" />
      ),
      cell: ({ row }) => {
        const essay = row.original;
        const topicName = topicsMap.get(essay.topicId) || "Chưa phân loại";

        return (
          <div className="flex flex-col gap-1 py-1 max-w-[240px]">
            <span
              className="font-semibold text-foreground text-sm truncate"
              title={essay.title}
            >
              {essay.title}
            </span>
            <Badge
              variant="outline"
              className="w-fit text-xs font-normal text-muted-foreground bg-muted/40 px-2 py-0.5 rounded-md"
            >
              {topicName}
            </Badge>
          </div>
        );
      },
    },
    {
      accessorKey: "vietnamesePrompt",
      header: "Đề bài yêu cầu",
      cell: ({ row }) => {
        const essay = row.original;
        return (
          <div className="space-y-1 max-w-xl xl:max-w-2xl py-1">
            <p
              className="text-sm text-foreground font-medium line-clamp-1 whitespace-normal"
              title={essay.vietnamesePrompt}
            >
              {essay.vietnamesePrompt}
            </p>
            <p
              className="text-sm text-muted-foreground italic line-clamp-1 whitespace-normal"
              title={essay.englishPrompt}
            >
              {essay.englishPrompt}
            </p>
          </div>
        );
      },
    },
    {
      accessorKey: "totalSentences",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title="Số câu"
          className="justify-center"
        />
      ),
      cell: ({ row }) => {
        const total = row.getValue("totalSentences") as number;
        return (
          <div className="text-center">
            <Badge
              variant="secondary"
              className="font-medium text-sm px-2.5 py-0.5 rounded-full"
            >
              {total} câu
            </Badge>
          </div>
        );
      },
    },
    {
      accessorKey: "totalSubmissions",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title="Lượt nộp"
          className="justify-center"
        />
      ),
      cell: ({ row }) => {
        const count = (row.getValue("totalSubmissions") as number) || 0;
        return (
          <div className="text-center">
            <Badge
              variant={count > 0 ? "secondary" : "outline"}
              className={
                count > 0
                  ? "bg-primary/10 text-primary border-primary/25 font-semibold text-xs px-2.5 py-0.5 rounded-full"
                  : "text-muted-foreground bg-muted/40 font-normal text-xs px-2.5 py-0.5 rounded-full"
              }
            >
              {count} lượt
            </Badge>
          </div>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title="Ngày tạo"
          className="justify-center"
        />
      ),
      cell: ({ row }) => {
        const dateStr = row.getValue("createdAt") as string;
        if (!dateStr) return <div className="text-center text-xs text-muted-foreground">-</div>;
        const date = new Date(dateStr);
        return (
          <div className="text-center text-xs text-muted-foreground whitespace-nowrap">
            {date.toLocaleDateString("vi-VN", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
            })}
          </div>
        );
      },
    },
    {
      id: "actions",
      header: () => <div className="text-right pr-2">Thao tác</div>,
      cell: ({ row }) => {
        const essay = row.original;
        return (
          <div className="flex items-center justify-end gap-1.5 pr-2">
            <Link
              href={`/admin/essays/${essay.id}`}
              className="inline-flex items-center justify-center size-9 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
              title="Xem chi tiết bài luận"
            >
              <Eye className="size-4.5" />
              <span className="sr-only">Xem chi tiết</span>
            </Link>
            <Link
              href={`/admin/essays/${essay.id}/edit`}
              className="inline-flex items-center justify-center size-9 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
              title="Chỉnh sửa bài luận"
            >
              <Pencil className="size-4.5" />
              <span className="sr-only">Sửa</span>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(essay)}
              className="size-9 p-0 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10"
              title="Xóa bài luận"
            >
              <Trash2 className="size-4.5" />
              <span className="sr-only">Xóa</span>
            </Button>
          </div>
        );
      },
    },
  ];
}
