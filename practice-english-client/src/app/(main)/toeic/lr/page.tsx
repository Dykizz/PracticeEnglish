"use client";

import { useToeicCatalog } from "./hooks/useToeicCatalog";
import ToeicCatalogFilter from "./components/ToeicCatalogFilter";
import ToeicCatalogCard from "./components/ToeicCatalogCard";
import ToeicPreExamModal from "./components/ToeicPreExamModal";
import { PaginationControl } from "@/components/common/PaginationControl";
import { Button } from "@/components/ui/button";
import {
  Headphones,
  BookOpen,
  Award,
  CheckCircle2,
  FileQuestion,
  AlertCircle,
  Loader2,
  RotateCw,
} from "lucide-react";

export default function ToeicCatalogPage() {
  const {
    filters,
    handleFilterChange,
    exams,
    guestLatestScores,
    pageNumber,
    setPageNumber,
    totalPages,
    totalItems,
    isPending,
    isError,
    refetch,
    selectedExam,
    isPreExamModalOpen,
    handleOpenPreExam,
    handleClosePreExam,
    handleResetFilters,
  } = useToeicCatalog();

  return (
    <div className="space-y-4 sm:space-y-8 pb-12 animate-fade-in">
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-primary/15 via-primary/5 to-background border border-primary/20 p-4 sm:p-7 md:p-10 shadow-sm">
        <div className="relative z-10 max-w-3xl space-y-2 sm:space-y-4">
          <h1 className="text-xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground leading-tight">
            Luyện Thi{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-teal-500">
              TOEIC Listening & Reading
            </span>
          </h1>

          <p className="hidden sm:block text-sm sm:text-base text-muted-foreground leading-relaxed">
            Luyện đề TOEIC Listening & Reading sát với bài thi thật, hỗ trợ xem giải thích chi tiết, đối chiếu transcript song ngữ và lưu từ vựng để ôn tập.
          </p>

          <div className="hidden sm:grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 text-xs">
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-background/70 border border-border/60">
              <Headphones className="size-4 text-emerald-500 shrink-0" />
              <span className="font-medium text-foreground">Listening 45p</span>
            </div>
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-background/70 border border-border/60">
              <BookOpen className="size-4 text-blue-500 shrink-0" />
              <span className="font-medium text-foreground">Reading 75p</span>
            </div>
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-background/70 border border-border/60">
              <Award className="size-4 text-amber-500 shrink-0" />
              <span className="font-medium text-foreground">Thang điểm 990</span>
            </div>
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-background/70 border border-border/60">
              <CheckCircle2 className="size-4 text-teal-500 shrink-0" />
              <span className="font-medium text-foreground">Dẫn chứng & Flashcard</span>
            </div>
          </div>
        </div>
      </div>

      <ToeicCatalogFilter
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
        resultCount={exams.length}
        totalCount={totalItems}
      />

      {isPending ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-muted-foreground">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-sm font-medium">Đang tải danh sách đề thi TOEIC...</p>
        </div>
      ) : isError ? (
        <div className="text-center py-16 px-4 bg-destructive/5 border border-destructive/20 rounded-3xl">
          <div className="size-14 mx-auto mb-4 rounded-2xl bg-destructive/10 flex items-center justify-center text-destructive">
            <AlertCircle className="size-7" />
          </div>
          <h3 className="text-lg font-bold text-foreground mb-1">
            Không thể tải danh sách đề thi
          </h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-5">
            Đã xảy ra lỗi khi kết nối tới máy chủ. Vui lòng kiểm tra kết nối mạng và thử lại.
          </p>
          <Button variant="outline" onClick={() => refetch()} className="rounded-xl gap-2">
            <RotateCw className="size-4" />
            Thử lại
          </Button>
        </div>
      ) : exams.length > 0 ? (
        <div className="space-y-6 sm:space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {exams.map((exam) => (
              <ToeicCatalogCard
                key={exam.id}
                exam={exam}
                guestLatestScore={guestLatestScores[exam.id]?.totalScore}
                onOpenPreExam={handleOpenPreExam}
              />
            ))}
          </div>

          <PaginationControl
            pageNumber={pageNumber}
            totalPages={totalPages}
            totalItems={totalItems}
            itemName="đề thi"
            onPageChange={(page) => {
              setPageNumber(page);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>
      ) : (
        <div className="text-center py-16 px-4 bg-muted/20 border border-dashed border-border rounded-3xl">
          <div className="size-14 mx-auto mb-4 rounded-2xl bg-muted flex items-center justify-center text-muted-foreground">
            <FileQuestion className="size-7" />
          </div>
          <h3 className="text-lg font-bold text-foreground mb-1">
            Không tìm thấy đề thi phù hợp
          </h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-5">
            Không có đề thi nào khớp với bộ lọc hiện tại của bạn. Vui lòng thử tìm từ khóa khác hoặc xóa bớt tiêu chí lọc.
          </p>
          <Button variant="outline" onClick={handleResetFilters} className="rounded-xl">
            Đặt lại tất cả bộ lọc
          </Button>
        </div>
      )}

      <ToeicPreExamModal
        exam={selectedExam}
        isOpen={isPreExamModalOpen}
        onClose={handleClosePreExam}
      />
    </div>
  );
}

