"use client";

import { useState, use } from "react";
import { FileText, Sparkles } from "lucide-react";
import { useEssayDetail } from "@/hooks/useEssays";
import { EssayHeader } from "@/components/essays/EssayHeader";
import { EssayOriginalReader } from "@/components/essays/EssayOriginalReader";
import { EssaySentenceBreakdown } from "@/components/essays/EssaySentenceBreakdown";
import { EssayInsightSidebar } from "@/components/essays/EssayInsightSidebar";
import { DetailSkeleton } from "@/components/common/DetailSkeleton";
import { DetailErrorState } from "@/components/common/DetailErrorState";

type MainTab = "original" | "study";

export default function EssayDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: essay, isLoading, isError, refetch } = useEssayDetail(id);

  // Tab chính: "original" (đọc toàn bộ văn bản gốc) hoặc "study" (phân tích chi tiết từng câu)
  const [mainTab, setMainTab] = useState<MainTab>("original");
  // Thứ tự câu đang được chọn để xem phân tích ở thanh bên phải
  const [selectedSentenceIndex, setSelectedSentenceIndex] = useState<number>(1);

  // Trạng thái đang tải dữ liệu
  if (isLoading) {
    return <DetailSkeleton />;
  }

  // Trạng thái gặp lỗi hoặc không tìm thấy bài viết
  if (isError || !essay) {
    return (
      <DetailErrorState
        title="Không tìm thấy bài viết"
        message="Bài viết không tồn tại hoặc đã bị xóa. Vui lòng kiểm tra lại đường dẫn."
        backHref="/essays"
        backLabel="Danh sách bài luận"
        onRetry={() => refetch()}
      />
    );
  }

  // Lấy câu đang được chọn, mặc định là câu đầu tiên nếu chưa chọn
  const selectedSentence =
    essay.sentences.find((s) => s.orderIndex === selectedSentenceIndex) ||
    essay.sentences[0];

  // Tổng số lượng gợi ý từ vựng trong toàn bộ bài luận
  const allVocabulariesCount = essay.sentences.reduce(
    (acc, s) => acc + (s.vocabularyHints?.length || 0),
    0
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      {/* 1. Tiêu đề, đề bài và nút điều hướng */}
      <EssayHeader essay={essay} />

      {/* 2. Thanh chuyển đổi chế độ xem chính */}
      <div className="flex items-center gap-2 border-b border-border/70 pb-3">
        <div className="inline-flex rounded-xl bg-muted/50 p-1 border border-border/60">
          <button
            onClick={() => setMainTab("original")}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-all cursor-pointer ${
              mainTab === "original"
                ? "bg-background text-foreground shadow-xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <FileText className="size-4 text-primary" />
            <span>Đọc văn bản gốc</span>
          </button>

          <button
            onClick={() => setMainTab("study")}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-all cursor-pointer ${
              mainTab === "study"
                ? "bg-background text-foreground shadow-xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Sparkles className="size-4 text-primary" />
            <span>Phân tích từng câu</span>
          </button>
        </div>
      </div>

      {/* 3. Nội dung hiển thị theo tab được chọn */}
      {mainTab === "original" ? (
        <EssayOriginalReader
          essay={essay}
          onSwitchToStudy={() => setMainTab("study")}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Cột trái: Luồng học và tương tác từng câu */}
          <div className="lg:col-span-7 xl:col-span-8">
            <EssaySentenceBreakdown
              sentences={essay.sentences}
              selectedSentenceIndex={selectedSentenceIndex}
              onSelectSentence={setSelectedSentenceIndex}
            />
          </div>

          {/* Cột phải: Khối phân tích chuyên sâu (từ vựng, ngữ pháp, dịch) */}
          <div className="lg:col-span-5 xl:col-span-4">
            <EssayInsightSidebar
              essayId={essay.id}
              totalSentences={essay.totalSentences}
              selectedSentence={selectedSentence}
              allVocabulariesCount={allVocabulariesCount}
            />
          </div>
        </div>
      )}
    </div>
  );
}
