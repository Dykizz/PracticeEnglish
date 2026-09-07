"use client";

import { useEffect, useState, useMemo } from "react";
import { Search, BookOpen } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EssayCard, EssayCardSkeleton } from "@/components/essays/EssayCard";
import { EssayPagination } from "@/components/essays/EssayPagination";
import { useTopics } from "@/hooks/useTopics";
import { useEssays } from "@/hooks/useEssays";

export default function EssaysPage() {
  const [selectedTopic, setSelectedTopic] = useState("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [pageNumber, setPageNumber] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPageNumber(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data: topics = [], isPending: topicsLoading } = useTopics();
  const { data: essayData, isPending: essaysLoading } = useEssays({
    topicSlug: selectedTopic === "all" ? undefined : selectedTopic,
    searchTerm: debouncedSearch.trim() || undefined,
    pageNumber,
    pageSize: 6,
  });

  const essays = essayData?.items ?? [];
  const totalPages = essayData?.totalPages ?? 1;
  const totalItems = essayData?.totalItems ?? 0;
  const totalAllEssays = topics.reduce((acc, t) => acc + t.totalEssays, 0);

  const topicMap = useMemo(
    () => new Map(topics.map((t) => [t.id, t.name])),
    [topics]
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* 1. Header & Giới thiệu */}
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
          Thư viện bài luận mẫu
        </h1>
        <p className="text-muted-foreground text-base leading-relaxed max-w-3xl font-normal">
          Luyện tập dịch từng câu song ngữ, nhận gợi ý từ vựng theo ngữ cảnh và
          cấu trúc câu tương đương giúp nâng cao kỹ năng diễn đạt tự nhiên và tự
          tin viết luận.
        </p>
      </div>

      {/* 2. Thanh tìm kiếm */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kiếm theo tiêu đề, từ khóa, đề bài..."
            className="pl-10 h-11 text-sm rounded-xl bg-background border-border/80 focus-visible:ring-primary/20"
          />
        </div>
      </div>

      {/* 3. Danh mục chủ đề */}
      <div className="border-b border-border/60 overflow-x-auto pb-1.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        <Tabs
          value={selectedTopic}
          onValueChange={(val) => {
            setSelectedTopic(val as string);
            setPageNumber(1);
          }}
        >
          <TabsList variant="line" className="w-max gap-1">
            <TabsTrigger value="all" className="text-sm font-medium py-2">
              <span>Tất cả</span>
              {!topicsLoading && (
                <span className="ml-1.5 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                  {totalAllEssays}
                </span>
              )}
            </TabsTrigger>

            {topics.map((topic) => (
              <TabsTrigger key={topic.id} value={topic.slug} className="text-sm font-medium py-2">
                <span>{topic.name}</span>
                <span className="ml-1.5 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                  {topic.totalEssays}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* 4. Danh sách bài viết */}
      {essaysLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <EssayCardSkeleton key={index} />
          ))}
        </div>
      ) : essays.length > 0 ? (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {essays.map((essay) => (
              <EssayCard
                key={essay.id}
                essay={essay}
                topicName={topicMap.get(essay.topicId)}
              />
            ))}
          </div>

          {/* 5. Phân trang */}
          <EssayPagination
            pageNumber={pageNumber}
            totalPages={totalPages}
            totalItems={totalItems}
            onPageChange={(page) => setPageNumber(page)}
          />
        </div>
      ) : (
        /* Trạng thái trống */
        <div className="py-16 text-center space-y-4 rounded-2xl border border-dashed border-border/80 bg-muted/20">
          <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <BookOpen className="size-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-semibold text-lg text-foreground">Không tìm thấy bài luận</h3>
            <p className="text-muted-foreground text-sm max-w-sm mx-auto">
              Không có bài viết nào phù hợp với bộ lọc hoặc từ khóa tìm kiếm hiện tại.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
