"use client";

import { useState } from "react";
import { Mic } from "lucide-react";
import { SearchInput } from "@/components/common/SearchInput";
import { TopicFilterTabs } from "@/components/common/TopicFilterTabs";
import { PaginationControl } from "@/components/common/PaginationControl";
import { EmptyState } from "@/components/common/EmptyState";
import { useTopicMap } from "@/hooks/useTopics";
import { useDebouncedSearch } from "@/hooks/use-debounce";
import { useSpeakingPracticeSets } from "@/hooks/useSpeakingPractice";
import { SpeakingPracticeListHeader } from "./components/SpeakingPracticeListHeader";
import {
  SpeakingPracticeCard,
  SpeakingPracticeCardSkeleton,
} from "./components/SpeakingPracticeCard";
import { GuestAuthRequiredCard } from "@/components/common/GuestAuthRequiredCard";
import { useAuthStore } from "@/store/use-auth-store";

const ITEMS_PER_PAGE = 8;

export default function SpeakingPracticeListPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAuthLoading = useAuthStore((s) => s.isLoading);
  const [selectedTopic, setSelectedTopic] = useState("all");

  const { search, setSearch, debouncedSearch, pageNumber, setPageNumber } =
    useDebouncedSearch("", 300);

  const { topics, topicMap, isPending: isTopicsLoading } = useTopicMap();

  const { data: pagedData, isPending: isSetsLoading } = useSpeakingPracticeSets({
    topicSlug: selectedTopic === "all" ? undefined : selectedTopic,
    searchTerm: debouncedSearch.trim() || undefined,
    pageNumber,
    pageSize: ITEMS_PER_PAGE,
  });

  const speakingSets = pagedData?.items ?? [];
  const totalPages = pagedData?.totalPages ?? 1;
  const totalItems = pagedData?.totalItems ?? 0;

  const handleSelectTopic = (slug: string) => {
    setSelectedTopic(slug);
    setPageNumber(1);
  };

  if (!isAuthLoading && !isAuthenticated) {
    return (
      <GuestAuthRequiredCard
        title="Đăng nhập để luyện Speaking với AI"
        description="Tính năng luyện nói sử dụng AI nhận diện giọng nói và chấm phát âm theo từng bước. Vui lòng đăng nhập Google để sử dụng."
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-7 pb-16">
      <SpeakingPracticeListHeader />

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Tìm kiếm đề thi theo chủ đề, tiêu đề tranh..."
        />
      </div>

      <TopicFilterTabs
        topics={topics}
        selectedTopic={selectedTopic}
        onSelectTopic={handleSelectTopic}
        isLoading={isTopicsLoading}
        showCounts={true}
        countKey="totalSpeakingPractices"
      />

      {isSetsLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {Array.from({ length: ITEMS_PER_PAGE }).map((_, idx) => (
            <SpeakingPracticeCardSkeleton key={idx} />
          ))}
        </div>
      ) : speakingSets.length > 0 ? (
        <div className="space-y-6 sm:space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {speakingSets.map((set) => (
              <SpeakingPracticeCard
                key={set.id}
                set={set}
                topicName={set.topicId ? topicMap.get(set.topicId) : undefined}
              />
            ))}
          </div>

          <PaginationControl
            pageNumber={pageNumber}
            totalPages={totalPages}
            totalItems={totalItems}
            itemName="đề thi luyện nói"
            onPageChange={setPageNumber}
          />
        </div>
      ) : (
        <EmptyState
          icon={Mic}
          title="Không tìm thấy đề thi luyện nói"
          description="Chưa có đề thi nào phù hợp với bộ lọc hoặc từ khóa tìm kiếm hiện tại."
        />
      )}
    </div>
  );
}
