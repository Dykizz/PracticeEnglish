"use client";

import { useState } from "react";
import { Image as ImageIcon } from "lucide-react";
import {
  PictureSetCard,
  PictureSetCardSkeleton,
} from "@/components/picture-practice/PictureSetCard";
import { PaginationControl } from "@/components/common/PaginationControl";
import { SearchInput } from "@/components/common/SearchInput";
import { TopicFilterTabs } from "@/components/common/TopicFilterTabs";
import { EmptyState } from "@/components/common/EmptyState";
import { useTopicMap } from "@/hooks/useTopics";
import { usePicturePracticeSets } from "@/hooks/usePicturePractice";
import { useDebouncedSearch } from "@/hooks/use-debounce";

export default function PicturePracticePage() {
  const [selectedTopic, setSelectedTopic] = useState("all");
  const { search, setSearch, debouncedSearch, pageNumber, setPageNumber } =
    useDebouncedSearch("", 300);

  const { topics, topicMap, isPending: topicsLoading } = useTopicMap();
  const { data: setData, isPending: setsLoading } = usePicturePracticeSets({
    topicSlug: selectedTopic === "all" ? undefined : selectedTopic,
    searchTerm: debouncedSearch.trim() || undefined,
    pageNumber,
    pageSize: 6,
  });

  const sets = setData?.items ?? [];
  const totalPages = setData?.totalPages ?? 1;
  const totalItems = setData?.totalItems ?? 0;

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6 pb-12">
      <div className="space-y-1.5 sm:space-y-2">
        <h1 className="text-xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground">
          Luyện viết miêu tả tranh
        </h1>
        <p className="hidden sm:block text-muted-foreground text-sm md:text-base leading-relaxed max-w-3xl font-normal">
          Thực hành viết 1 câu miêu tả hoàn chỉnh dựa trên tranh vẽ thực tế và 2
          từ khóa gợi ý. AI sẽ phân tích ngữ pháp, cách dùng từ và chấm điểm câu
          viết của bạn.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Tìm kiếm bộ đề theo tên chủ đề, từ khóa..."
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
        countKey="totalPicturePracticeSets"
      />

      {setsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {Array.from({ length: 3 }).map((_, index) => (
            <PictureSetCardSkeleton key={index} />
          ))}
        </div>
      ) : sets.length > 0 ? (
        <div className="space-y-6 sm:space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {sets.map((set) => (
              <PictureSetCard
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
            itemName="bộ đề"
            onPageChange={(page) => setPageNumber(page)}
          />
        </div>
      ) : (
        <EmptyState
          icon={ImageIcon}
          title="Không tìm thấy bộ đề luyện tập"
          description="Chưa có gói câu hỏi nào phù hợp với bộ lọc hoặc từ khóa tìm kiếm hiện tại."
        />
      )}
    </div>
  );
}
