"use client";

import { useState, useMemo } from "react";
import { Layers, RotateCcw, Loader2 } from "lucide-react";
import { useContextArticles, useContextArticleStats } from "@/hooks/useContextArticles";
import { useTopics } from "@/hooks/useTopics";
import { useDebounce } from "@/hooks/use-debounce";
import { ArticleLevel, ARTICLE_LEVEL_LABELS } from "@/types/context-article";
import { ContextArticleCard } from "@/components/context-articles/article-list/ContextArticleCard";
import { SearchInput } from "@/components/common/SearchInput";
import { PaginationControl } from "@/components/common/PaginationControl";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { VocabularyTopicTabs } from "@/components/context-articles/article-list/VocabularyTopicTabs";
import { VocabularyPageHeader } from "@/components/context-articles/article-list/VocabularyPageHeader";

const PAGE_SIZE = 6;

const LEVEL_FILTER_ITEMS: Record<string, string> = {
  all: "Tất cả cấp độ",
  [ArticleLevel.Beginner]: ARTICLE_LEVEL_LABELS[ArticleLevel.Beginner],
  [ArticleLevel.Intermediate]: ARTICLE_LEVEL_LABELS[ArticleLevel.Intermediate],
  [ArticleLevel.Advanced]: ARTICLE_LEVEL_LABELS[ArticleLevel.Advanced],
};

export default function ContextArticlesListPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [selectedTopic, setSelectedTopic] = useState("all");
  const [selectedLevel, setSelectedLevel] = useState<ArticleLevel | "all">("all");
  const [pageNumber, setPageNumber] = useState(1);

  const { data: topics = [] } = useTopics();
  const { data: stats } = useContextArticleStats();

  const currentTopic = useMemo(
    () => topics.find((t) => t.name === selectedTopic),
    [topics, selectedTopic]
  );

  const { data, isPending: isLoading } = useContextArticles({
    isPublished: true,
    topicId: currentTopic ? currentTopic.id : undefined,
    level: selectedLevel !== "all" ? selectedLevel : undefined,
    searchTerm: debouncedSearch.trim() || undefined,
    pageNumber,
    pageSize: PAGE_SIZE,
  });

  const articles = useMemo(() => data?.items ?? [], [data?.items]);
  const totalItems = data?.totalItems ?? 0;
  const totalPages = data?.totalPages ?? 1;

  const topicNames = useMemo(() => topics.map((t) => t.name), [topics]);
  const totalPublishedCount = useMemo(() => {
    return (
      stats?.totalPublishedArticles ??
      topics.reduce((acc, t) => acc + (t.totalContextArticles ?? 0), 0)
    );
  }, [stats?.totalPublishedArticles, topics]);

  const topicStats = useMemo(() => {
    const map: Record<string, number> = {};
    topics.forEach((t) => {
      map[t.name] = t.totalContextArticles ?? 0;
    });
    return map;
  }, [topics]);

  const handleResetFilters = () => {
    setSearch("");
    setSelectedTopic("all");
    setSelectedLevel("all");
    setPageNumber(1);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-7 pb-16">
      <VocabularyPageHeader
        totalArticles={totalPublishedCount}
        totalVocab={stats?.totalVocabularies ?? 0}
        avgReadTime={stats?.averageReadTimeMinutes ?? 0}
      />

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPageNumber(1);
          }}
          placeholder="Tìm kiếm theo tiêu đề, từ khóa..."
          containerClassName="max-w-md w-full"
        />

        <div className="flex items-center gap-2 shrink-0">
          <Select<string>
            items={LEVEL_FILTER_ITEMS}
            value={selectedLevel}
            onValueChange={(val) => {
              if (val) {
                setSelectedLevel(val as ArticleLevel | "all");
                setPageNumber(1);
              }
            }}
          >
            <SelectTrigger className="w-[180px] h-11 rounded-xl text-xs sm:text-sm bg-background border-border/80">
              <SelectValue placeholder="Cấp độ">
                {LEVEL_FILTER_ITEMS[selectedLevel] || "Cấp độ"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {Object.entries(LEVEL_FILTER_ITEMS).map(([val, label]) => (
                <SelectItem key={val} value={val}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {(search || selectedTopic !== "all" || selectedLevel !== "all") && (
            <Button
              variant="outline"
              size="default"
              onClick={handleResetFilters}
              className="h-11 px-3.5 rounded-xl text-xs sm:text-sm font-semibold gap-1.5 cursor-pointer text-muted-foreground hover:text-foreground"
              title="Đặt lại bộ lọc tìm kiếm"
            >
              <RotateCcw className="size-3.5" />
              <span className="hidden sm:inline">Đặt lại</span>
            </Button>
          )}
        </div>
      </div>

      <VocabularyTopicTabs
        topics={topicNames}
        topicStats={topicStats}
        selectedTopic={selectedTopic}
        onSelectTopic={(topic) => {
          setSelectedTopic(topic);
          setPageNumber(1);
        }}
        totalArticles={totalPublishedCount}
      />

      {isLoading ? (
        <div className="flex flex-col items-center justify-center min-h-[300px] gap-3">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Đang tải danh sách bài đọc...</p>
        </div>
      ) : articles.length > 0 ? (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <ContextArticleCard key={article.id} article={article} />
            ))}
          </div>

          <PaginationControl
            pageNumber={pageNumber}
            totalPages={totalPages}
            totalItems={totalItems}
            itemName="bài đọc"
            onPageChange={(page) => setPageNumber(page)}
          />
        </div>
      ) : (
        <EmptyState
          icon={Layers}
          title="Không tìm thấy bài đọc phù hợp"
          description="Không có bài đọc nào khớp với từ khóa tìm kiếm hoặc bộ lọc hiện tại. Thử thay đổi từ khóa hoặc đặt lại bộ lọc."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={handleResetFilters}
              className="gap-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <RotateCcw className="size-3.5" />
              <span>Xem tất cả bài đọc</span>
            </Button>
          }
        />
      )}
    </div>
  );
}
