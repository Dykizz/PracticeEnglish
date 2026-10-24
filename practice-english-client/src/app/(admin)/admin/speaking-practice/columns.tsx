import Link from "next/link";
import Image from "next/image";
import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2, Clock, ExternalLink } from "lucide-react";
import { SpeakingPracticeDetailDto } from "@/types/speaking-practice";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/DataTableColumnHeader";
import { formatDateOnly } from "@/lib/utils";

interface SpeakingPracticeColumnsProps {
  onDelete: (set: SpeakingPracticeDetailDto) => void;
  topicsMap: Map<string, string>;
}

export function getSpeakingPracticeColumns({
  onDelete,
  topicsMap,
}: SpeakingPracticeColumnsProps): ColumnDef<SpeakingPracticeDetailDto>[] {
  return [
    {
      accessorKey: "title",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Đề thi & Chủ đề" />
      ),
      cell: ({ row }) => {
        const set = row.original;
        const topicName =
          set.topicName ||
          (set.topicId ? topicsMap.get(set.topicId) : null) ||
          "Chưa phân loại";

        return (
          <div className="flex items-center gap-3 py-1 max-w-[380px]">
            <div className="relative size-12 rounded-xl overflow-hidden shrink-0 bg-muted border border-border/60">
              <Image
                src={set.imageUrl || "/images/speaking-demo.jpg"}
                alt={set.title}
                fill
                className="object-cover"
                unoptimized
              />
            </div>
            <div className="flex flex-col gap-1 min-w-0">
              <span
                className="font-semibold text-foreground text-sm truncate"
                title={set.title}
              >
                {set.title}
              </span>
              <Badge
                variant="outline"
                className="w-fit text-xs font-normal text-muted-foreground bg-muted/40 px-2 py-0.5 rounded-md"
              >
                {topicName}
              </Badge>
            </div>
          </div>
        );
      },
    },
    {
      id: "sectionsCount",
      accessorFn: (row) => row.modelAnswer?.sections?.length || 0,
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title="Câu mẫu"
          className="justify-center"
        />
      ),
      cell: ({ row }) => {
        const total = row.original.modelAnswer?.sections?.length || 0;
        return (
          <div className="text-center">
            <Badge
              variant="secondary"
              className="font-semibold text-xs px-2.5 py-0.5 rounded-full"
            >
              {total} câu
            </Badge>
          </div>
        );
      },
    },
    {
      id: "timing",
      accessorKey: "prepTimeTotal",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title="Thời gian"
          className="justify-center"
        />
      ),
      cell: ({ row }) => {
        const set = row.original;
        return (
          <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="size-3.5 text-amber-500" />
            <span className="font-medium text-foreground">
              {set.prepTimeTotal}s / {set.speakTimeTotal}s
            </span>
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
          <div className="text-center text-xs text-muted-foreground whitespace-nowrap">
            {dateStr ? formatDateOnly(dateStr, "-") : "—"}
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
              href={`/speaking-practice?id=${set.id}`}
              target="_blank"
              className="inline-flex items-center justify-center size-9 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
              title="Mở giao diện luyện tập"
            >
              <ExternalLink className="size-4.5" />
              <span className="sr-only">Luyện tập</span>
            </Link>
            <Link
              href={`/admin/speaking-practice/${set.id}`}
              className="inline-flex items-center justify-center size-9 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
              title="Xem chi tiết đề thi"
            >
              <Eye className="size-4.5" />
              <span className="sr-only">Xem chi tiết</span>
            </Link>
            <Link
              href={`/admin/speaking-practice/${set.id}/edit`}
              className="inline-flex items-center justify-center size-9 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
              title="Chỉnh sửa đề thi"
            >
              <Pencil className="size-4.5" />
              <span className="sr-only">Sửa</span>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(set)}
              className="size-9 p-0 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
              title="Xóa đề thi"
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
