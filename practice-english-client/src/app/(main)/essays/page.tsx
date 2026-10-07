"use client";

import { useState } from "react";
import { BookOpen } from "lucide-react";
import { EssayCard, EssayCardSkeleton } from "@/components/essays/EssayCard";
import { PaginationControl } from "@/components/common/PaginationControl";
import { SearchInput } from "@/components/common/SearchInput";
import { TopicFilterTabs } from "@/components/common/TopicFilterTabs";
import { EmptyState } from "@/components/common/EmptyState";
import { useTopicMap } from "@/hooks/useTopics";
import { useEssays } from "@/hooks/useEssays";
import { useDebouncedSearch } from "@/hooks/use-debounce";

export default function EssaysPage() {
  const [selectedTopic, setSelectedTopic] = useState("all");
  const { search, setSearch, debouncedSearch, pageNumber, setPageNumber } =
    useDebouncedSearch("", 300);

  const { topics, topicMap, isPending: topicsLoading } = useTopicMap();
  const { data: essayData, isPending: essaysLoading } = useEssays({
    topicSlug: selectedTopic === "all" ? undefined : selectedTopic,
    searchTerm: debouncedSearch.trim() || undefined,
    pageNumber,
    pageSize: 6,
  });

  const essays = essayData?.items ?? [];
  const totalPages = essayData?.totalPages ?? 1;
  const totalItems = essayData?.totalItems ?? 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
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

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Tìm kiếm theo tiêu đề, từ khóa, đề bài..."
        />
      </div>

      <TopicFilterTabs
        topics={topics}
        selectedTopic={selectedTopic}
        onSelectTopic={(val) => {
          setSelectedTopic(val);
          setPageNumber(1);
        }}
        isLoading={topicsLoading}
        showCounts={true}
      />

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

          <PaginationControl
            pageNumber={pageNumber}
            totalPages={totalPages}
            totalItems={totalItems}
            itemName="bài viết"
            onPageChange={(page) => setPageNumber(page)}
          />
        </div>
      ) : (
        <EmptyState
          icon={BookOpen}
          title="Không tìm thấy bài luận"
          description="Không có bài viết nào phù hợp với bộ lọc hoặc từ khóa tìm kiếm hiện tại."
        />
      )}
    </div>
  );
}
