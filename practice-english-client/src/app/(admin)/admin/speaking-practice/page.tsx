"use client";

import { useState, useMemo } from "react";
import { SortingState } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/DataTable";
import { useTopics } from "@/hooks/useTopics";
import { useDebounce } from "@/hooks/use-debounce";
import {
  useSpeakingPracticeSets,
  useDeleteSpeakingPracticeSet,
} from "@/hooks/useSpeakingPractice";
import { SpeakingPracticeDetailDto } from "@/types/speaking-practice";
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";
import { SpeakingPracticeHeader } from "./components/SpeakingPracticeHeader";
import { SpeakingPracticeStats } from "./components/SpeakingPracticeStats";
import {
  SpeakingPracticeToolbar,
  ViewMode,
} from "./components/SpeakingPracticeToolbar";
import { SpeakingPracticeGrid } from "./components/SpeakingPracticeGrid";
import { getSpeakingPracticeColumns } from "./columns";

export default function AdminSpeakingPracticePage() {
  const [selectedTopicSlug, setSelectedTopicSlug] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [deletingSet, setDeletingSet] =
    useState<SpeakingPracticeDetailDto | null>(null);
  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);

  const debouncedSearch = useDebounce(searchTerm, 350);
  const currentSort = sorting[0];

  const { data: topics = [] } = useTopics();

  const {
    data: pagedData,
    isPending: isLoading,
    isFetching,
  } = useSpeakingPracticeSets({
    topicSlug:
      selectedTopicSlug && selectedTopicSlug !== "all"
        ? selectedTopicSlug
        : undefined,
    searchTerm: debouncedSearch.trim() || undefined,
    pageNumber: 1,
    pageSize: 100,
    sortBy: currentSort?.id,
    isDescending: currentSort ? currentSort.desc : true,
  });

  const sets = useMemo(() => pagedData?.items || [], [pagedData]);
  const deleteMutation = useDeleteSpeakingPracticeSet();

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
      getSpeakingPracticeColumns({
        onDelete: (set) => setDeletingSet(set),
        topicsMap,
      }),
    [topicsMap]
  );

  const handleDeleteConfirm = async () => {
    if (deletingSet) {
      await deleteMutation.mutateAsync(deletingSet.id);
      setDeletingSet(null);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <SpeakingPracticeHeader />

      <SpeakingPracticeStats sets={sets} isLoading={isLoading} />

      <SpeakingPracticeToolbar
        topics={topics}
        topicFilterItems={topicFilterItems}
        selectedTopicSlug={selectedTopicSlug}
        onTopicChange={setSelectedTopicSlug}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {viewMode === "table" ? (
        <DataTable
          columns={columns}
          data={sets}
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          isSearching={isFetching}
          totalCount={pagedData?.totalItems}
          searchPlaceholder="Tìm kiếm theo tiêu đề đề thi..."
          isLoading={isLoading}
          sorting={sorting}
          onSortingChange={setSorting}
          manualSorting
          emptyMessage="Chưa có đề thi luyện nói nào được tìm thấy."
        />
      ) : (
        <SpeakingPracticeGrid
          sets={sets}
          onDelete={(set) => setDeletingSet(set)}
        />
      )}

      <DeleteConfirmDialog
        open={!!deletingSet}
        onClose={() => setDeletingSet(null)}
        onConfirm={handleDeleteConfirm}
        isPending={deleteMutation.isPending}
        itemTitle={deletingSet?.title}
        itemTypeLabel="đề thi luyện nói"
        description={
          deletingSet ? (
            <div className="space-y-2.5">
              <p>
                Bạn có chắc chắn muốn xóa đề thi{" "}
                <strong className="text-foreground">
                  &ldquo;{deletingSet.title}&rdquo;
                </strong>
                ?
              </p>
              <p className="text-xs text-muted-foreground/80">
                Toàn bộ dữ liệu bài mẫu ({deletingSet.modelAnswer?.sections?.length || 0} câu) và gợi ý từ khóa của đề thi này sẽ bị xóa hoàn toàn khỏi hệ thống.
              </p>
            </div>
          ) : undefined
        }
      />
    </div>
  );
}
