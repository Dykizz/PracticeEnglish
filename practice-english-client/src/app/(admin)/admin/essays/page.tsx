"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { BookOpen, Plus, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/DataTable";
import { useEssays, useDeleteEssay } from "@/hooks/useEssays";
import { useTopics } from "@/hooks/useTopics";
import { useDebounce } from "@/hooks/use-debounce";
import { EssaySummaryDto } from "@/types/essay";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SortingState } from "@tanstack/react-table";
import { getEssayColumns } from "./columns";
import { EssayStats } from "./EssayStats";
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";

export default function AdminEssaysPage() {
  const [selectedTopicSlug, setSelectedTopicSlug] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [deletingEssay, setDeletingEssay] = useState<EssaySummaryDto | null>(null);
  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);

  const debouncedSearch = useDebounce(searchTerm, 350);

  const { data: topics = [] } = useTopics();
  const currentSort = sorting[0];
  const { data: essayPaged, isPending: isLoading, isFetching } = useEssays({
    topicSlug: selectedTopicSlug || undefined,
    searchTerm: debouncedSearch.trim() || undefined,
    pageNumber: 1,
    pageSize: 100,
    sortBy: currentSort?.id,
    isDescending: currentSort ? currentSort.desc : true,
  });

  const essays = essayPaged?.items || [];

  // Tạo map id -> name của topic để hiển thị badge nhanh trong bảng
  const topicsMap = useMemo(() => {
    return new Map(topics.map((t) => [t.id, t.name]));
  }, [topics]);

  // Dictionary ánh xạ slug -> label để Select hiển thị chuẩn xác tên chủ đề
  const topicFilterItems = useMemo(() => {
    const map: Record<string, string> = { all: "Tất cả chủ đề" };
    topics.forEach((t) => {
      map[t.slug] = t.name;
    });
    return map;
  }, [topics]);

  const handleOpenDelete = (essay: EssaySummaryDto) => {
    setDeletingEssay(essay);
  };

  const columns = useMemo(
    () =>
      getEssayColumns({
        onDelete: handleOpenDelete,
        topicsMap,
      }),
    [topicsMap]
  );

  const deleteMutation = useDeleteEssay();

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <BookOpen className="size-7 text-primary" />
            <span>Quản lý Bài luận</span>
          </h1>
          <p className="text-sm md:text-base text-muted-foreground max-w-2xl">
            Tạo, cập nhật cấu trúc câu, đáp án mẫu và bộ gợi ý từ vựng/ngữ pháp cho từng bài viết luận.
          </p>
        </div>

        <Link href="/admin/essays/create">
          <Button
            size="sm"
            className="self-start sm:self-auto shadow-xs rounded-xl h-10 px-4 cursor-pointer"
          >
            <Plus className="size-4" />
            <span className="text-sm md:text-base font-semibold">Thêm bài luận mới</span>
          </Button>
        </Link>
      </div>

      <EssayStats essays={essays} isLoading={isLoading} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Filter className="size-4.5 text-muted-foreground" />
          <span className="text-sm md:text-base font-semibold text-foreground/85">Lọc theo chủ đề:</span>
          <Select
            items={topicFilterItems}
            value={selectedTopicSlug || "all"}
            onValueChange={(val) => setSelectedTopicSlug(val === "all" ? "" : (val as string))}
          >
            <SelectTrigger className="w-[240px] h-10 rounded-xl text-sm md:text-base bg-card">
              <SelectValue placeholder="Tất cả chủ đề" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-sm md:text-base font-medium">Tất cả chủ đề</SelectItem>
              {topics.map((t) => (
                <SelectItem key={t.id} value={t.slug} className="text-sm md:text-base">
                  {t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={essays}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        isSearching={isFetching && !!debouncedSearch}
        totalCount={essayPaged?.totalItems}
        searchPlaceholder="Tìm kiếm theo tiêu đề hoặc nội dung đề bài..."
        isLoading={isLoading}
        emptyMessage="Chưa có bài luận nào được tìm thấy."
        sorting={sorting}
        onSortingChange={setSorting}
        manualSorting={true}
      />

      <DeleteConfirmDialog
        open={!!deletingEssay}
        onClose={() => setDeletingEssay(null)}
        onConfirm={async () => {
          if (deletingEssay) {
            await deleteMutation.mutateAsync(deletingEssay.id);
            setDeletingEssay(null);
          }
        }}
        isPending={deleteMutation.isPending}
        itemTitle={deletingEssay?.title}
        totalSubmissions={deletingEssay?.totalSubmissions}
        itemTypeLabel="bài luận"
      />
    </div>
  );
}
