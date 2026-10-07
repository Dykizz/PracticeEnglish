import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { PicturePracticeSetSummaryDto } from "@/types/picture-practice";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/DataTableColumnHeader";
import { formatDateOnly } from "@/lib/utils";

interface PicturePracticeColumnsProps {
  onDelete: (set: PicturePracticeSetSummaryDto) => void;
  topicsMap: Map<string, string>;
}

export function getPicturePracticeColumns({
  onDelete,
  topicsMap,
}: PicturePracticeColumnsProps): ColumnDef<PicturePracticeSetSummaryDto>[] {
  return [
    {
      accessorKey: "title",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Tiêu đề & Chủ đề" />
      ),
      cell: ({ row }) => {
        const set = row.original;
        const topicName =
          set.topicName ||
          (set.topicId ? topicsMap.get(set.topicId) : null) ||
          "Chưa phân loại";

        return (
          <div className="flex flex-col gap-1 py-1 max-w-[320px]">
            <span
              className="font-semibold text-foreground text-sm md:text-base truncate"
              title={set.title}
            >
              {set.title}
            </span>
            <Badge
              variant="outline"
              className="w-fit text-sm font-normal text-muted-foreground bg-muted/40 px-2.5 py-0.5 rounded-md"
            >
              {topicName}
            </Badge>
          </div>
        );
      },
    },
    {
      accessorKey: "totalQuestions",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title="Số câu hỏi"
          className="justify-center"
        />
      ),
      cell: ({ row }) => {
        const total = row.getValue("totalQuestions") as number;
        return (
          <div className="text-center">
            <Badge
              variant="secondary"
              className="font-medium text-sm md:text-base px-2.5 py-0.5 rounded-full"
            >
              {total || 0} câu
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
                  ? "bg-primary/10 text-primary border-primary/25 font-semibold text-xs md:text-sm px-2.5 py-0.5 rounded-full"
                  : "text-muted-foreground bg-muted/40 font-normal text-xs md:text-sm px-2.5 py-0.5 rounded-full"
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
        return (
          <div className="text-center text-sm md:text-base text-muted-foreground whitespace-nowrap">
            {formatDateOnly(dateStr, "-")}
          </div>
        );
      },
    },
    {
      id: "actions",
      header: () => <div className="text-right pr-2">Thao tác</div>,
      cell: ({ row }) => {
        const set = row.original;
        return (
          <div className="flex items-center justify-end gap-1.5 pr-2">
            <Link
              href={`/admin/picture-practice/${set.id}`}
              className="inline-flex items-center justify-center size-9 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
              title="Xem chi tiết bộ đề"
            >
              <Eye className="size-4.5" />
              <span className="sr-only">Xem chi tiết</span>
            </Link>
            <Link
              href={`/admin/picture-practice/${set.id}/edit`}
              className="inline-flex items-center justify-center size-9 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
              title="Chỉnh sửa bộ đề"
            >
              <Pencil className="size-4.5" />
              <span className="sr-only">Sửa</span>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(set)}
              className="size-9 p-0 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
              title="Xóa bộ đề"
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
