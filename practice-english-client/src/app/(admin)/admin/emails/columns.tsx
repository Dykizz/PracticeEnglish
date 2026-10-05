import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { EmailPracticeSummaryDto } from "@/types/email-practice";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/DataTableColumnHeader";
import { formatDateOnly } from "@/lib/utils";

interface EmailColumnsProps {
  onDelete: (email: EmailPracticeSummaryDto) => void;
}

export function getEmailColumns({
  onDelete,
}: EmailColumnsProps): ColumnDef<EmailPracticeSummaryDto>[] {
  return [
    {
      accessorKey: "title",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Tiêu đề & Chủ đề thư" />
      ),
      cell: ({ row }) => {
        const email = row.original;

        return (
          <div className="flex flex-col gap-1 py-1 max-w-[280px]">
            <span
              className="font-semibold text-foreground text-sm md:text-base truncate"
              title={email.title}
            >
              {email.title}
            </span>
            {email.subject && (
              <Badge
                variant="outline"
                className="w-fit text-sm font-normal text-muted-foreground bg-muted/40 px-2.5 py-0.5 rounded-md truncate max-w-[260px]"
                title={`Subject: ${email.subject}`}
              >
                Re: {email.subject}
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      id: "parties",
      header: "Người gửi & Người nhận",
      cell: ({ row }) => {
        const email = row.original;
        return (
          <div className="flex flex-col gap-1 py-1 max-w-[240px]">
            <div className="flex items-center gap-1.5 text-sm md:text-base">
              <span className="text-muted-foreground w-8 shrink-0">Từ:</span>
              <span className="font-medium text-foreground truncate" title={email.sender}>
                {email.sender || "—"}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-sm md:text-base">
              <span className="text-muted-foreground w-8 shrink-0">Tới:</span>
              <span className="font-medium text-foreground truncate" title={email.recipient}>
                {email.recipient || "—"}
              </span>
            </div>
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
              className="font-medium text-sm md:text-base px-2.5 py-0.5 rounded-full"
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
        const email = row.original;
        return (
          <div className="flex items-center justify-end gap-1.5 pr-2">
            <Link
              href={`/admin/emails/${email.id}`}
              className="inline-flex items-center justify-center size-9 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
              title="Xem chi tiết bài luyện email"
            >
              <Eye className="size-4.5" />
              <span className="sr-only">Xem chi tiết</span>
            </Link>
            <Link
              href={`/admin/emails/${email.id}/edit`}
              className="inline-flex items-center justify-center size-9 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
              title="Chỉnh sửa bài luyện email"
            >
              <Pencil className="size-4.5" />
              <span className="sr-only">Sửa</span>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(email)}
              className="size-9 p-0 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10"
              title="Xóa bài luyện email"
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
