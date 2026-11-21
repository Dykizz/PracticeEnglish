"use client";

import { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { BookMarked, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/DataTable";
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";
import {
  ArticleSummaryDto,
  ArticleLevel,
  ARTICLE_LEVEL_LABELS,
  ArticleType,
} from "@/types/article";
import {
  useArticles,
  useArticleStats,
  useDeleteArticle,
  useTogglePublishArticle,
} from "@/hooks/useArticles";
import { useActiveAudioJobs } from "@/hooks/useAudioJob";
import { AudioJobTargetType } from "@/types/audio-job";
import { useTopics } from "@/hooks/useTopics";
import { useDebounce } from "@/hooks/use-debounce";
import { getArticleColumns } from "./columns";
import { ArticleStats } from "./components/list/ArticleStats";
import { ArticlesToolbar } from "./components/list/ArticlesToolbar";

const LEVEL_FILTER_ITEMS: Record<string, string> = {
  all: "Tất cả cấp độ",
  [ArticleLevel.Beginner]: ARTICLE_LEVEL_LABELS[ArticleLevel.Beginner],
  [ArticleLevel.Intermediate]: ARTICLE_LEVEL_LABELS[ArticleLevel.Intermediate],
  [ArticleLevel.Advanced]: ARTICLE_LEVEL_LABELS[ArticleLevel.Advanced],
};

const TYPE_FILTER_ITEMS: Record<string, string> = {
  all: "Tất cả thể loại",
  [ArticleType.Reading]: "Bài đọc",
  [ArticleType.Essay]: "Bài luận",
  [ArticleType.Email]: "Email",
};

export default function AdminArticlesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const [selectedType, setSelectedType] = useState<ArticleType | "all">("all");
  const [selectedTopicId, setSelectedTopicId] = useState("all");
  const [selectedLevel, setSelectedLevel] = useState<ArticleLevel | "all">("all");
  const [deletingArticle, setDeletingArticle] = useState<ArticleSummaryDto | null>(null);

  const { data: topics = [] } = useTopics();

  const { data, isPending: isLoading } = useArticles({
    searchTerm: debouncedSearchTerm.trim() || undefined,
    topicId: selectedTopicId !== "all" ? selectedTopicId : undefined,
    type: selectedType !== "all" ? selectedType : undefined,
    level: selectedLevel !== "all" ? selectedLevel : undefined,
    pageSize: 100,
  });
  const { data: stats, isPending: isStatsLoading } = useArticleStats();

  const articles = useMemo(() => data?.items ?? [], [data?.items]);

  const deleteMutation = useDeleteArticle();
  const togglePublishMutation = useTogglePublishArticle();

  const { data: activeAudioJobs } = useActiveAudioJobs(AudioJobTargetType.Article);
  const activeJobMap = useMemo(
    () => new Map((activeAudioJobs || []).map((j) => [j.targetId, j])),
    [activeAudioJobs]
  );

  const topicFilterItems = useMemo(() => {
    const map: Record<string, string> = { all: "Tất cả chủ đề" };
    topics.forEach((t) => {
      map[t.id] = t.name;
    });
    return map;
  }, [topics]);

  const handleOpenDelete = useCallback((article: ArticleSummaryDto) => {
    setDeletingArticle(article);
  }, []);

  const handleConfirmDelete = async () => {
    if (!deletingArticle) return;
    await deleteMutation.mutateAsync(deletingArticle.id);
    setDeletingArticle(null);
  };

  const handleTogglePublish = useCallback((id: string) => {
    togglePublishMutation.mutate(id);
  }, [togglePublishMutation]);

  const columns = useMemo(
    () =>
      getArticleColumns({
        onDelete: handleOpenDelete,
        onTogglePublish: handleTogglePublish,
        isTogglingPublish: togglePublishMutation.isPending,
        activeJobMap,
      }),
    [handleOpenDelete, handleTogglePublish, togglePublishMutation.isPending, activeJobMap]
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Tiêu đề trang & Nút hành động */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <BookMarked className="size-7 text-teal-600 dark:text-teal-400" />
            <span>Quản lý Bài học</span>
          </h1>
          <p className="text-sm md:text-base text-muted-foreground max-w-3xl leading-relaxed">
            Tạo và biên tập bài học song ngữ thông minh, gán câu đối chiếu tiếng Anh - tiếng Việt và quản lý từ vựng mục tiêu.
          </p>
        </div>

        <Link href="/admin/articles/create" className="w-full sm:w-auto shrink-0">
          <Button
            size="sm"
            className="w-full sm:w-auto shadow-xs rounded-xl h-9.5 sm:h-10 px-4 cursor-pointer bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 text-xs sm:text-sm"
          >
            <Plus className="size-4" />
            <span>Thêm bài học mới</span>
          </Button>
        </Link>
      </div>

      {/* 4 Thẻ thống kê số liệu */}
      <ArticleStats articles={articles} stats={stats} isLoading={isLoading || isStatsLoading} />

      {/* Thanh công cụ tìm kiếm và bộ lọc */}
      <ArticlesToolbar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedType={selectedType}
        onTypeChange={(val) => setSelectedType(val as ArticleType | "all")}
        typeFilterItems={TYPE_FILTER_ITEMS}
        selectedTopic={selectedTopicId}
        onTopicChange={setSelectedTopicId}
        topicFilterItems={topicFilterItems}
        selectedLevel={selectedLevel}
        onLevelChange={(val) => setSelectedLevel(val as ArticleLevel | "all")}
        levelFilterItems={LEVEL_FILTER_ITEMS}
      />

      {/* Bảng dữ liệu danh sách bài đọc */}
      <DataTable
        columns={columns}
        data={articles}
        isLoading={isLoading}
        emptyMessage="Không tìm thấy bài học nào phù hợp."
      />

      {/* Hộp thoại xác nhận xóa bài đọc */}
      <DeleteConfirmDialog
        open={!!deletingArticle}
        onClose={() => setDeletingArticle(null)}
        onConfirm={handleConfirmDelete}
        isPending={deleteMutation.isPending}
        itemTitle={deletingArticle?.titleEn}
        itemTypeLabel="bài học"
      />
    </div>
  );
}
