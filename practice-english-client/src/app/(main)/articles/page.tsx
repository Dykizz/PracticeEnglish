"use client";

import { Suspense, useState, useMemo, useCallback } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import {
  Layers,
  RotateCcw,
  Loader2,
  BookMarked,
  BookOpen,
  PenLine,
  Mail,
} from "lucide-react";
import { useArticles, useArticleStats } from "@/hooks/useArticles";
import { useTopics } from "@/hooks/useTopics";
import { useDebounce } from "@/hooks/use-debounce";
import { ArticleLevel, ARTICLE_LEVEL_LABELS, ArticleType } from "@/types/article";
import { ArticleCard } from "@/components/articles/article-list/ArticleCard";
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
import { VocabularyPageHeader } from "@/components/articles/article-list/VocabularyPageHeader";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 9;

const LEVEL_FILTER_ITEMS: Record<string, string> = {
  all: "Tất cả cấp độ",
  [ArticleLevel.Beginner]: ARTICLE_LEVEL_LABELS[ArticleLevel.Beginner],
  [ArticleLevel.Intermediate]: ARTICLE_LEVEL_LABELS[ArticleLevel.Intermediate],
  [ArticleLevel.Advanced]: ARTICLE_LEVEL_LABELS[ArticleLevel.Advanced],
};

const TYPE_FILTER_TABS: {
  value: ArticleType | "all";
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { value: "all", label: "Tất cả bài học", icon: BookMarked },
  { value: ArticleType.Reading, label: "Bài đọc ngữ cảnh", icon: BookOpen },
  { value: ArticleType.Essay, label: "Luyện viết Essay", icon: PenLine },
  { value: ArticleType.Email, label: "Email công sở", icon: Mail },
];

function parseArticleType(raw: string | null): ArticleType | "all" {
  if (
    raw === ArticleType.Reading ||
    raw === ArticleType.Essay ||
    raw === ArticleType.Email
  ) {
    return raw;
  }
  return "all";
}

function parseArticleLevel(raw: string | null): ArticleLevel | "all" {
  if (
    raw === ArticleLevel.Beginner ||
    raw === ArticleLevel.Intermediate ||
    raw === ArticleLevel.Advanced
  ) {
    return raw;
  }
  return "all";
}

function ArticlesListContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedType = parseArticleType(searchParams.get("type"));
  const selectedTopicId = searchParams.get("topic") || "all";
  const selectedLevel = parseArticleLevel(searchParams.get("level"));
  const parsedPage = Number(searchParams.get("page"));
  const pageNumber = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const { data: topics = [] } = useTopics();
  const { data: stats } = useArticleStats();

  const topicFilterItems: Record<string, string> = useMemo(() => {
    const map: Record<string, string> = { all: "Tất cả chủ đề" };
    topics.forEach((t) => {
      map[t.id] = t.name;
    });
    return map;
  }, [topics]);

  const updateUrlParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, val]) => {
        if (!val || val === "all") {
          params.delete(key);
        } else {
          params.set(key, val);
        }
      });
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [searchParams, pathname, router]
  );

  const { data, isPending: isLoading } = useArticles({
    isPublished: true,
    topicId: selectedTopicId !== "all" ? selectedTopicId : undefined,
    level: selectedLevel !== "all" ? selectedLevel : undefined,
    type: selectedType !== "all" ? selectedType : undefined,
    searchTerm: debouncedSearch.trim() || undefined,
    pageNumber,
    pageSize: PAGE_SIZE,
  });

  const articles = useMemo(() => data?.items ?? [], [data?.items]);
  const totalItems = data?.totalItems ?? 0;
  const totalPages = data?.totalPages ?? 1;

  const totalPublishedCount = useMemo(() => {
    return (
      stats?.totalPublishedArticles ??
      topics.reduce((acc, t) => acc + (t.totalArticles ?? 0), 0)
    );
  }, [stats?.totalPublishedArticles, topics]);

  const handleResetFilters = () => {
    setSearch("");
    router.replace(pathname, { scroll: false });
  };

  const isFiltered =
    Boolean(search) ||
    selectedTopicId !== "all" ||
    selectedLevel !== "all" ||
    selectedType !== "all";

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6 pb-16">
      <VocabularyPageHeader
        totalArticles={totalPublishedCount}
        totalVocab={stats?.totalVocabularies ?? 0}
        avgReadTime={stats?.averageReadTimeMinutes ?? 0}
      />

      {/* 1. Bộ lọc phân loại thể loại bài học */}
      <div className="flex items-center gap-1 sm:gap-1.5 p-1 sm:p-1.5 bg-muted/60 dark:bg-muted/30 rounded-2xl border border-border/70 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden w-full sm:w-fit max-w-full shadow-2xs">
        {TYPE_FILTER_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = selectedType === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() =>
                updateUrlParams({
                  type: tab.value === "all" ? null : tab.value,
                  page: null,
                })
              }
              className={cn(
                "flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0",
                isActive
                  ? "bg-card text-foreground font-bold shadow-xs border border-border/60"
                  : "text-muted-foreground hover:text-foreground hover:bg-background/40"
              )}
            >
              <Icon
                className={cn(
                  "size-3.5 sm:size-4",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 2. Thanh tìm kiếm và lọc */}
      <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center justify-between">
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            if (pageNumber !== 1) {
              updateUrlParams({ page: null });
            }
          }}
          placeholder="Tìm kiếm bài học, từ khóa..."
          containerClassName="flex-1 w-full"
        />

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 shrink-0">
          <Select<string>
            items={topicFilterItems}
            value={selectedTopicId}
            onValueChange={(val) => {
              if (val) {
                updateUrlParams({
                  topic: val === "all" ? null : val,
                  page: null,
                });
              }
            }}
          >
            <SelectTrigger className="w-full sm:w-[190px] h-9.5 sm:h-11 rounded-xl text-xs sm:text-sm bg-background border-border/80">
              <SelectValue placeholder="Chủ đề">
                {topicFilterItems[selectedTopicId] || "Chủ đề"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {Object.entries(topicFilterItems).map(([val, label]) => (
                <SelectItem key={val} value={val}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select<string>
            items={LEVEL_FILTER_ITEMS}
            value={selectedLevel}
            onValueChange={(val) => {
              if (val) {
                updateUrlParams({
                  level: val === "all" ? null : val,
                  page: null,
                });
              }
            }}
          >
            <SelectTrigger className="w-full sm:w-[160px] h-9.5 sm:h-11 rounded-xl text-xs sm:text-sm bg-background border-border/80">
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

          {isFiltered && (
            <Button
              variant="outline"
              size="default"
              onClick={handleResetFilters}
              className="col-span-2 sm:col-span-1 h-9 sm:h-11 px-3.5 rounded-xl text-xs sm:text-sm font-semibold gap-1.5 cursor-pointer text-muted-foreground hover:text-foreground shrink-0"
              title="Đặt lại bộ lọc tìm kiếm"
            >
              <RotateCcw className="size-3.5" />
              <span>Đặt lại bộ lọc</span>
            </Button>
          )}
        </div>
      </div>

      {/* 3. Danh sách bài học */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center min-h-[260px] gap-3">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Đang tải danh sách bài học...</p>
        </div>
      ) : articles.length > 0 ? (
        <div className="space-y-6 sm:space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>

          <PaginationControl
            pageNumber={pageNumber}
            totalPages={totalPages}
            totalItems={totalItems}
            itemName="bài học"
            onPageChange={(page) =>
              updateUrlParams({ page: page > 1 ? String(page) : null })
            }
          />
        </div>
      ) : (
        <EmptyState
          icon={Layers}
          title="Không tìm thấy bài học phù hợp"
          description="Không có bài học nào khớp với thể loại, từ khóa tìm kiếm hoặc bộ lọc hiện tại. Thử thay đổi từ khóa hoặc đặt lại bộ lọc."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={handleResetFilters}
              className="gap-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <RotateCcw className="size-3.5" />
              <span>Xem tất cả bài học</span>
            </Button>
          }
        />
      )}
    </div>
  );
}

export default function ArticlesListPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center min-h-[300px] gap-3">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Đang tải danh sách bài học...</p>
        </div>
      }
    >
      <ArticlesListContent />
    </Suspense>
  );
}
