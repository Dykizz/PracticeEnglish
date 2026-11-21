"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, ClipboardCheck, Plus, RotateCcw } from "lucide-react";
import { AdminEmptyState } from "@/components/admin/AdminEmptyState";
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/DataTable";
import { ToeicCatalogDto } from "@/types/toeic-dto";
import { getToeicColumns } from "./columns";
import { ToeicStats } from "./components/ToeicStats";
import { ToeicToolbar } from "./components/ToeicToolbar";
import { useAdminToeicExams } from "./hooks/useAdminToeicExams";

export default function AdminToeicPage() {
  const {
    exams,
    stats,
    isLoading,
    isError,
    refetch,
    searchTerm,
    setSearchTerm,
    selectedSource,
    setSelectedSource,
    selectedYear,
    setSelectedYear,
    selectedStatus,
    setSelectedStatus,
    hasActiveFilters,
    resetFilters,
    deleteExam,
    togglePublish,
    isDeleting,
    isTogglingPublish,
  } = useAdminToeicExams();

  const [deletingExam, setDeletingExam] = useState<ToeicCatalogDto | null>(null);

  const handleConfirmDelete = async () => {
    if (!deletingExam) return;
    await deleteExam(deletingExam.id);
    setDeletingExam(null);
  };

  const columns = useMemo(
    () =>
      getToeicColumns({
        onDelete: setDeletingExam,
        onTogglePublish: togglePublish,
        isTogglingPublish,
      }),
    [togglePublish, isTogglingPublish]
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <ClipboardCheck className="size-7 text-emerald-600 dark:text-emerald-400" />
            <span>Quản lý Đề thi TOEIC</span>
          </h1>
          <p className="text-sm md:text-base text-muted-foreground max-w-3xl leading-relaxed">
            Quản lý kho đề thi TOEIC chuẩn ETS, cấu trúc Part 1-7, file audio và trạng thái xuất bản cho học viên.
          </p>
        </div>

        <Link
          href="/admin/toeic/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 h-9.5 sm:h-10 text-xs sm:text-sm font-bold text-primary-foreground shadow-xs hover:bg-primary/90 transition-colors w-full sm:w-auto shrink-0"
        >
          <Plus className="size-4" />
          <span>Tạo bài thi L&R mới</span>
        </Link>
      </div>

      <ToeicStats {...stats} isLoading={isLoading} />

      <ToeicToolbar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedSource={selectedSource}
        onSourceChange={setSelectedSource}
        selectedYear={selectedYear}
        onYearChange={setSelectedYear}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        hasActiveFilters={hasActiveFilters}
        onReset={resetFilters}
      />

      {isError ? (
        <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-8 text-center space-y-3">
          <div className="size-10 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
            <AlertCircle className="size-5" />
          </div>
          <p className="text-sm font-semibold text-destructive">
            Đã xảy ra lỗi khi tải danh sách đề thi TOEIC.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="rounded-xl gap-1.5 cursor-pointer"
          >
            <RotateCcw className="size-3.5" />
            <span>Thử tải lại</span>
          </Button>
        </div>
      ) : !isLoading && exams.length === 0 ? (
        <AdminEmptyState
          icon={ClipboardCheck}
          title={
            hasActiveFilters
              ? "Không tìm thấy đề thi phù hợp"
              : "Chưa có đề thi TOEIC nào"
          }
          description={
            hasActiveFilters
              ? "Không có bộ đề nào khớp với từ khóa hoặc bộ lọc hiện tại."
              : "Tạo đề thi TOEIC Listening & Reading đầu tiên để học viên bắt đầu luyện tập."
          }
        >
          {hasActiveFilters ? (
            <Button
              type="button"
              variant="outline"
              onClick={resetFilters}
              className="rounded-xl font-semibold gap-2 cursor-pointer"
            >
              <RotateCcw className="size-4" />
              <span>Đặt lại bộ lọc</span>
            </Button>
          ) : (
            <Link
              href="/admin/toeic/create"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 transition-colors"
            >
              <Plus className="size-4" />
              <span>Tạo bài thi L&R mới</span>
            </Link>
          )}
        </AdminEmptyState>
      ) : (
        <div className="overflow-x-auto">
          <DataTable
            columns={columns}
            data={exams}
            isLoading={isLoading}
            emptyMessage="Không có đề thi TOEIC nào."
          />
        </div>
      )}

      <DeleteConfirmDialog
        open={Boolean(deletingExam)}
        onClose={() => setDeletingExam(null)}
        onConfirm={handleConfirmDelete}
        isPending={isDeleting}
        itemTitle={deletingExam?.title}
        itemTypeLabel="đề thi TOEIC"
      />
    </div>
  );
}
