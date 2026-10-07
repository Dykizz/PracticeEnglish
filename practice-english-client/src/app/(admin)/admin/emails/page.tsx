"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Mail, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/DataTable";
import { useEmailPractices, useDeleteEmailPractice } from "@/hooks/useEmailPractices";
import { useDebounce } from "@/hooks/use-debounce";
import { EmailPracticeSummaryDto } from "@/types/email-practice";
import { SortingState } from "@tanstack/react-table";
import { getEmailColumns } from "./columns";
import { EmailStats } from "./EmailStats";
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";

export default function AdminEmailsPage() {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [deletingEmail, setDeletingEmail] = useState<EmailPracticeSummaryDto | null>(null);
  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);

  const debouncedSearch = useDebounce(searchTerm, 350);

  const currentSort = sorting[0];
  const { data: emailPaged, isPending: isLoading, isFetching } = useEmailPractices({
    searchTerm: debouncedSearch.trim() || undefined,
    pageNumber: 1,
    pageSize: 100,
    sortBy: currentSort?.id,
    isDescending: currentSort ? currentSort.desc : true,
  });

  const emails = emailPaged?.items || [];
  const deleteMutation = useDeleteEmailPractice();

  const handleOpenDelete = (email: EmailPracticeSummaryDto) => {
    setDeletingEmail(email);
  };

  const columns = useMemo(
    () =>
      getEmailColumns({
        onDelete: handleOpenDelete,
      }),
    []
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <Mail className="size-7 text-primary" />
            <span>Quản lý Bài viết Email</span>
          </h1>
          <p className="text-sm md:text-base text-muted-foreground max-w-2xl">
            Quản lý ngân hàng đề bài email công sở, thư tín thương mại TOEIC Part 2, cấu trúc câu luyện tập và đáp án phản hồi.
          </p>
        </div>

        <Link href="/admin/emails/create">
          <Button
            size="sm"
            className="self-start sm:self-auto shadow-xs rounded-xl h-10 px-4 cursor-pointer"
          >
            <Plus className="size-4" />
            <span className="text-sm md:text-base font-semibold">Thêm bài email mới</span>
          </Button>
        </Link>
      </div>

      <EmailStats emails={emails} isLoading={isLoading} />

      <DataTable
        columns={columns}
        data={emails}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        isSearching={isFetching && !!debouncedSearch}
        totalCount={emailPaged?.totalItems}
        searchPlaceholder="Tìm kiếm theo tiêu đề, chủ đề thư, người gửi, người nhận..."
        isLoading={isLoading}
        emptyMessage="Chưa có bài luyện viết email nào được tìm thấy."
        sorting={sorting}
        onSortingChange={setSorting}
        manualSorting={true}
      />

      <DeleteConfirmDialog
        open={!!deletingEmail}
        onClose={() => setDeletingEmail(null)}
        onConfirm={async () => {
          if (deletingEmail) {
            await deleteMutation.mutateAsync(deletingEmail.id);
            setDeletingEmail(null);
          }
        }}
        isPending={deleteMutation.isPending}
        itemTitle={deletingEmail?.title}
        totalSubmissions={deletingEmail?.totalSubmissions}
        itemTypeLabel="bài luyện viết email"
      />
    </div>
  );
}
