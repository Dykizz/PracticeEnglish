"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Pencil, Trash2 } from "lucide-react";
import { TopicDto } from "@/types/topic";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/DataTableColumnHeader";

interface TopicColumnsProps {
  onEdit: (topic: TopicDto) => void;
  onDelete: (topic: TopicDto) => void;
}

export function getTopicColumns({
  onEdit,
  onDelete,
}: TopicColumnsProps): ColumnDef<TopicDto>[] {
  return [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Tên chủ đề & Slug" />
      ),
      cell: ({ row }) => {
        const topic = row.original;
        return (
          <div className="flex flex-col gap-1 py-0.5">
            <span className="font-semibold text-foreground text-sm md:text-base">{topic.name}</span>
            <Badge
              variant="outline"
              className="w-fit text-xs font-mono font-normal text-muted-foreground bg-muted/40 px-2 py-0.5 rounded"
            >
              {topic.slug}
            </Badge>
          </div>
        );
      },
    },
    {
      accessorKey: "description",
      header: "Mô tả",
      cell: ({ row }) => {
        const description = row.getValue("description") as string | null;
        return (
          <p className="text-sm md:text-base text-muted-foreground line-clamp-2 max-w-lg">
            {description || <span className="italic text-muted-foreground/50">Chưa có mô tả</span>}
          </p>
        );
      },
    },
    {
      accessorKey: "totalEssays",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title="Số bài luận"
          className="justify-center"
        />
      ),
      cell: ({ row }) => {
        const total = row.getValue("totalEssays") as number;
        return (
          <div className="text-center">
            <Badge variant="secondary" className="font-medium text-sm md:text-base px-2.5 py-0.5 rounded-full">
              {total} bài
            </Badge>
          </div>
        );
      },
    },
    {
      id: "actions",
      header: () => <div className="text-right pr-2">Thao tác</div>,
      cell: ({ row }) => {
        const topic = row.original;
        return (
          <div className="flex items-center justify-end gap-1 pr-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(topic)}
              className="size-8 p-0 rounded-lg text-muted-foreground hover:text-foreground"
              title="Chỉnh sửa chủ đề"
            >
              <Pencil className="size-4" />
              <span className="sr-only">Sửa</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(topic)}
              className="size-8 p-0 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10"
              title="Xóa chủ đề"
            >
              <Trash2 className="size-4" />
              <span className="sr-only">Xóa</span>
            </Button>
          </div>
        );
      },
    },
  ];
}
