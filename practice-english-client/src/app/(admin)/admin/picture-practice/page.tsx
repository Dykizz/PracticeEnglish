"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Image as ImageIcon, Plus, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/DataTable";
import {
  usePicturePracticeSets,
  useDeletePicturePracticeSet,
} from "@/hooks/usePicturePractice";
import { useTopics } from "@/hooks/useTopics";
import { useDebounce } from "@/hooks/use-debounce";
import { PicturePracticeSetSummaryDto } from "@/types/picture-practice";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SortingState } from "@tanstack/react-table";
import { getPicturePracticeColumns } from "./columns";
import { PicturePracticeStats } from "./PicturePracticeStats";
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";

export default function AdminPicturePracticePage() {
  const [selectedTopicSlug, setSelectedTopicSlug] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [deletingSet, setDeletingSet] =
    useState<PicturePracticeSetSummaryDto | null>(null);
  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);

  const debouncedSearch = useDebounce(searchTerm, 350);

  const { data: topics = [] } = useTopics();
  const currentSort = sorting[0];

  const {
    data: pagedData,
    isPending: isLoading,
    isFetching,
  } = usePicturePracticeSets({
    topicSlug: selectedTopicSlug || undefined,
    searchTerm: debouncedSearch.trim() || undefined,
    pageNumber: 1,
    pageSize: 100,
    sortBy: currentSort?.id,
    isDescending: currentSort ? currentSort.desc : true,
  });

  const practiceSets = pagedData?.items || [];
  const deleteMutation = useDeletePicturePracticeSet();

  const topicsMap = useMemo(() => {
    return new Map(topics.map((t) => [t.id, t.name]));
  }, [topics]);

  const topicFilterItems = useMemo(() => {
    const map: Record<string, string> = { all: "Tất cả chủ đề" };
    topics.forEach((t) => {
      map[t.slug] = t.name;
    });
    return map;
  }, [topics]);

  const columns = useMemo(
    () =>
      getPicturePracticeColumns({
        onDelete: (set) => setDeletingSet(set),
        topicsMap,
      }),
    [topicsMap]
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <ImageIcon className="size-7 text-amber-500" />
            <span>Quản lý Đề Miêu tả tranh</span>
          </h1>
          <p className="text-sm md:text-base text-muted-foreground max-w-2xl">
            Tạo và quản lý các bộ đề luyện viết miêu tả tranh TOEIC Writing Part 1
            với hình ảnh, cặp từ khóa bắt buộc và câu mẫu tham khảo.
          </p>
        </div>

        <Link href="/admin/picture-practice/create" className="w-full sm:w-auto shrink-0">
          <Button
            size="sm"
            className="w-full sm:w-auto shadow-xs rounded-xl h-9.5 sm:h-10 px-4 cursor-pointer gap-2 text-xs sm:text-sm font-semibold"
          >
            <Plus className="size-4" />
            <span>Thêm bộ đề mới</span>
          </Button>
        </Link>
      </div>

      <PicturePracticeStats
        practiceSets={practiceSets}
        isLoading={isLoading}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap w-full sm:w-auto">
          <Filter className="size-4.5 text-muted-foreground shrink-0" />
          <span className="text-xs sm:text-sm md:text-base font-semibold text-foreground/85">
            Lọc theo chủ đề:
          </span>
          <Select
            items={topicFilterItems}
            value={selectedTopicSlug || "all"}
            onValueChange={(val) =>
              setSelectedTopicSlug(val === "all" ? "" : (val as string))
            }
          >
            <SelectTrigger className="w-full sm:w-[240px] h-9.5 sm:h-10 rounded-xl text-xs sm:text-sm md:text-base bg-card">
              <SelectValue placeholder="Tất cả chủ đề" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-sm md:text-base font-medium">
                Tất cả chủ đề
              </SelectItem>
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
        data={practiceSets}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        isSearching={isFetching && !!debouncedSearch}
        totalCount={pagedData?.totalItems}
        searchPlaceholder="Tìm kiếm theo tiêu đề bộ đề tranh..."
        isLoading={isLoading}
        emptyMessage="Chưa có bộ đề miêu tả tranh nào được tìm thấy."
        sorting={sorting}
        onSortingChange={setSorting}
        manualSorting={true}
      />

      <DeleteConfirmDialog
        open={!!deletingSet}
        onClose={() => setDeletingSet(null)}
        onConfirm={async () => {
          if (deletingSet) {
            await deleteMutation.mutateAsync(deletingSet.id);
            setDeletingSet(null);
          }
        }}
        isPending={deleteMutation.isPending}
        itemTitle={deletingSet?.title}
        totalSubmissions={deletingSet?.totalSubmissions}
        itemTypeLabel="bộ đề miêu tả tranh"
        description={
          deletingSet ? (
            <div className="space-y-2.5">
              <p>
                Bạn có chắc chắn muốn xóa bộ đề{" "}
                <strong className="text-foreground">
                  &ldquo;{deletingSet.title}&rdquo;
                </strong>
                ?
              </p>
              {deletingSet.totalSubmissions > 0 ? (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-600 dark:text-amber-400 leading-relaxed font-medium">
                  <strong>Lưu ý:</strong> Bộ đề này đã có <strong>{deletingSet.totalSubmissions} lượt làm bài</strong> của học viên. Hệ thống sẽ chuyển sang trạng thái lưu trữ để bảo toàn lịch sử làm bài.
                </div>
              ) : (
                <p className="text-xs text-muted-foreground/80">
                  Toàn bộ {deletingSet.totalQuestions || 0} câu hỏi tranh thuộc bộ đề này sẽ bị xóa hoàn toàn khỏi hệ thống và không thể hoàn tác.
                </p>
              )}
            </div>
          ) : undefined
        }
      />
    </div>
  );
}
