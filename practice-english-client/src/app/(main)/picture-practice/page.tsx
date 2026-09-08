"use client";

import { useEffect, useState, useMemo } from "react";
import { Search, Image as ImageIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  PictureSetCard,
  PictureSetCardSkeleton,
} from "@/components/picture-practice/PictureSetCard";
import { PictureSetPagination } from "@/components/picture-practice/PictureSetPagination";
import { useTopics } from "@/hooks/useTopics";
import { usePicturePracticeSets } from "@/hooks/usePicturePractice";

export default function PicturePracticePage() {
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
  const { data: setData, isPending: setsLoading } = usePicturePracticeSets({
    topicSlug: selectedTopic === "all" ? undefined : selectedTopic,
    searchTerm: debouncedSearch.trim() || undefined,
    pageNumber,
    pageSize: 6,
  });

  const sets = setData?.items ?? [];
  const totalPages = setData?.totalPages ?? 1;
  const totalItems = setData?.totalItems ?? 0;

  const topicMap = useMemo(
    () => new Map(topics.map((t) => [t.id, t.name])),
    [topics],
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Tiêu đề & Giới thiệu */}
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
          Luyện viết miêu tả tranh
        </h1>
        <p className="text-muted-foreground text-base leading-relaxed max-w-3xl font-normal">
          Thực hành viết 1 câu miêu tả hoàn chỉnh dựa trên tranh vẽ thực tế và 2
          từ khóa gợi ý. AI sẽ phân tích ngữ pháp, cách dùng từ và chấm điểm câu
          viết của bạn.
        </p>
      </div>

      {/* Thanh tìm kiếm */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kiếm bộ đề theo tên chủ đề, từ khóa..."
            className="pl-10 h-11 text-sm rounded-xl bg-background border-border/80 focus-visible:ring-primary/20"
          />
        </div>
      </div>

      {/* Danh mục chủ đề */}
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
            </TabsTrigger>

            {topics.map((topic) => (
              <TabsTrigger
                key={topic.id}
                value={topic.slug}
                className="text-sm font-medium py-2"
              >
                <span>{topic.name}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Danh sách bộ đề */}
      {setsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, index) => (
            <PictureSetCardSkeleton key={index} />
          ))}
        </div>
      ) : sets.length > 0 ? (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sets.map((set) => (
              <PictureSetCard
                key={set.id}
                set={set}
                topicName={set.topicId ? topicMap.get(set.topicId) : undefined}
              />
            ))}
          </div>

          {/* Phân trang */}
          <PictureSetPagination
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
            <ImageIcon className="size-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-semibold text-lg text-foreground">
              Không tìm thấy bộ đề luyện tập
            </h3>
            <p className="text-muted-foreground text-sm max-w-sm mx-auto">
              Chưa có gói câu hỏi nào phù hợp với bộ lọc hoặc từ khóa tìm kiếm
              hiện tại.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
