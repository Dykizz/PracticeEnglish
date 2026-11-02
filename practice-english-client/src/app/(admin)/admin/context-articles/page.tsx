"use client";

import { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { BookMarked, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/DataTable";
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";
import {
  ContextArticleSummaryDto,
  ArticleLevel,
  ARTICLE_LEVEL_LABELS,
} from "@/types/context-article";
import {
  useContextArticles,
  useContextArticleStats,
  useDeleteContextArticle,
  useTogglePublishContextArticle,
} from "@/hooks/useContextArticles";
import { useTopics } from "@/hooks/useTopics";
import { useDebounce } from "@/hooks/use-debounce";
import { getContextArticleColumns } from "./columns";
import { ArticleStats } from "./components/ArticleStats";
import { ContextArticlesToolbar } from "./components/ContextArticlesToolbar";

const LEVEL_FILTER_ITEMS: Record<string, string> = {
  all: "Tất cả cấp độ",
  [ArticleLevel.Beginner]: ARTICLE_LEVEL_LABELS[ArticleLevel.Beginner],
  [ArticleLevel.Intermediate]: ARTICLE_LEVEL_LABELS[ArticleLevel.Intermediate],
  [ArticleLevel.Advanced]: ARTICLE_LEVEL_LABELS[ArticleLevel.Advanced],
};

export default function AdminContextArticlesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const [selectedTopic, setSelectedTopic] = useState("all");
  const [selectedLevel, setSelectedLevel] = useState<ArticleLevel | "all">("all");
  const [deletingArticle, setDeletingArticle] = useState<ContextArticleSummaryDto | null>(null);

  const { data: topics = [] } = useTopics();
  const currentTopic = useMemo(
    () => topics.find((t) => t.name === selectedTopic),
    [topics, selectedTopic]
  );

  const { data, isPending: isLoading } = useContextArticles({
    searchTerm: debouncedSearchTerm.trim() || undefined,
    topicId: currentTopic ? currentTopic.id : undefined,
    level: selectedLevel !== "all" ? selectedLevel : undefined,
    pageSize: 100,
  });
  const { data: stats, isPending: isStatsLoading } = useContextArticleStats();

  const articles = useMemo(() => data?.items ?? [], [data?.items]);

  const deleteMutation = useDeleteContextArticle();
  const togglePublishMutation = useTogglePublishContextArticle();

  const topicFilterItems = useMemo(() => {
    const map: Record<string, string> = { all: "Tất cả chủ đề" };
    topics.forEach((t) => {
      map[t.name] = t.name;
    });
    return map;
  }, [topics]);

  const handleOpenDelete = useCallback((article: ContextArticleSummaryDto) => {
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
      getContextArticleColumns({
        onDelete: handleOpenDelete,
        onTogglePublish: handleTogglePublish,
        isTogglingPublish: togglePublishMutation.isPending,
      }),
    [handleOpenDelete, handleTogglePublish, togglePublishMutation.isPending]
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Tiêu đề trang & Nút hành động */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <BookMarked className="size-7 text-teal-600 dark:text-teal-400" />
            <span>Quản lý Bài đọc Ngữ cảnh</span>
          </h1>
          <p className="text-sm md:text-base text-muted-foreground max-w-3xl leading-relaxed">
            Tạo và biên tập bài đọc song ngữ thông minh, gán câu đối chiếu tiếng Anh - tiếng Việt và quản lý từ vựng mục tiêu.
          </p>
        </div>

        <Link href="/admin/context-articles/create">
          <Button
            size="sm"
            className="shadow-xs rounded-xl h-10 px-4 cursor-pointer bg-primary text-primary-foreground font-semibold flex items-center gap-2"
          >
            <Plus className="size-4" />
            <span>Thêm bài đọc mới</span>
          </Button>
        </Link>
      </div>

      {/* 4 Thẻ thống kê số liệu */}
      <ArticleStats articles={articles} stats={stats} isLoading={isLoading || isStatsLoading} />

      {/* Thanh công cụ tìm kiếm và bộ lọc */}
      <ContextArticlesToolbar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedTopic={selectedTopic}
        onTopicChange={setSelectedTopic}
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
        emptyMessage="Không tìm thấy bài đọc nào phù hợp."
      />

      {/* Hộp thoại xác nhận xóa bài đọc */}
      <DeleteConfirmDialog
        open={!!deletingArticle}
        onClose={() => setDeletingArticle(null)}
        onConfirm={handleConfirmDelete}
        isPending={deleteMutation.isPending}
        itemTitle={deletingArticle?.titleEn}
        itemTypeLabel="bài đọc ngữ cảnh"
      />
    </div>
  );
}
