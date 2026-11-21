"use client";

import Link from "next/link";
import { AlertCircle, ArrowRight, FileQuestion, Loader2, RotateCw } from "lucide-react";
import { PaginationControl } from "@/components/common/PaginationControl";
import { PracticeCardProgress } from "@/components/practice/PracticeCardProgress";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/use-auth-store";
import { TOEIC_SOURCE_LABELS, ToeicPartNumber } from "@/types/toeic";
import { ToeicCatalogDto } from "@/types/toeic-dto";
import ToeicCatalogFilter from "../lr/components/ToeicCatalogFilter";
import { useToeicCatalog } from "../lr/hooks/useToeicCatalog";
import { LISTENING_PARTS_META } from "./constants";

export default function ToeicDictationCatalogPage() {
  const {
    filters,
    handleFilterChange,
    exams,
    pageNumber,
    setPageNumber,
    totalPages,
    totalItems,
    isPending,
    isError,
    refetch,
    handleResetFilters,
  } = useToeicCatalog();

  return (
    <div className="space-y-4 sm:space-y-8 pb-12 animate-fade-in">
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-emerald-500/15 via-teal-500/5 to-background border border-emerald-500/20 p-4 sm:p-7 md:p-10 shadow-sm">
        <div className="relative z-10 max-w-3xl space-y-2 sm:space-y-3">
          <h1 className="text-xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground leading-tight">
            Nghe Chép Chính Tả{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-emerald-600 to-teal-500">
              TOEIC Listening
            </span>
          </h1>

          <p className="hidden sm:block text-sm sm:text-base text-muted-foreground leading-relaxed">
            Luyện nghe sâu từng câu theo từng Part (Part 1–4) trên chính bộ đề ETS chuẩn, chấm lỗi từng từ tức thì, hỗ trợ lặp đoạn và đối chiếu dịch nghĩa song ngữ.
          </p>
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
          <p className="text-sm font-medium">Đang tải danh sách đề nghe chép...</p>
        </div>
      ) : isError ? (
        <div className="text-center py-16 px-4 bg-destructive/5 border border-destructive/20 rounded-3xl">
          <div className="size-14 mx-auto mb-4 rounded-2xl bg-destructive/10 flex items-center justify-center text-destructive">
            <AlertCircle className="size-7" />
          </div>
          <h3 className="text-lg font-bold text-foreground mb-1">
            Không thể tải danh sách đề
          </h3>
          <p className="text-sm text-muted-foreground mb-5">
            Đã có lỗi kết nối máy chủ. Vui lòng thử lại sau.
          </p>
          <Button
            onClick={() => refetch()}
            variant="outline"
            className="rounded-xl gap-2 cursor-pointer"
          >
            <RotateCw className="size-4" />
            Thử lại
          </Button>
        </div>
      ) : exams.length === 0 ? (
        <div className="text-center py-20 px-4 bg-card/50 border border-dashed border-border rounded-3xl">
          <div className="size-16 mx-auto mb-4 rounded-2xl bg-muted flex items-center justify-center text-muted-foreground">
            <FileQuestion className="size-8" />
          </div>
          <h3 className="text-lg font-bold text-foreground mb-1">
            Không tìm thấy đề phù hợp
          </h3>
          <p className="text-sm text-muted-foreground mb-5">
            Thử đổi từ khóa tìm kiếm hoặc đặt lại bộ lọc.
          </p>
          <Button
            onClick={handleResetFilters}
            variant="secondary"
            className="rounded-xl cursor-pointer"
          >
            Đặt lại bộ lọc
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {exams.map((exam) => (
            <DictationExamCard key={exam.id} exam={exam} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <PaginationControl
          pageNumber={pageNumber}
          totalPages={totalPages}
          onPageChange={setPageNumber}
          totalItems={totalItems}
          itemName="đề thi"
        />
      )}
    </div>
  );
}

function DictationExamCard({ exam }: { exam: ToeicCatalogDto }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const sourceLabel = TOEIC_SOURCE_LABELS[exam.source] ?? exam.source;
  const availableListening = LISTENING_PARTS_META.filter((item) =>
    exam.availableParts.includes(item.part)
  );
  const firstPart = availableListening[0]?.part ?? ToeicPartNumber.Part1;
  const totalDictation = exam.totalDictationSentences ?? 0;
  const completedDictation = isAuthenticated
    ? Math.min(totalDictation, exam.dictationCompletedCount ?? 0)
    : 0;
  const ctaHref =
    completedDictation > 0
      ? `/toeic/dictation/${exam.slug}`
      : `/toeic/dictation/${exam.slug}?part=${firstPart}`;

  return (
    <div className="group flex flex-col justify-between bg-card border border-border/70 rounded-3xl p-5 sm:p-6 shadow-xs hover:shadow-md hover:border-emerald-500/40 transition-all duration-300">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <Badge
            variant="secondary"
            className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 font-semibold"
          >
            {sourceLabel} {exam.year}
          </Badge>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-lg font-bold text-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-2">
            {exam.title}
          </h3>
          {exam.description && (
            <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 leading-relaxed">
              {exam.description}
            </p>
          )}
        </div>

        <div className="space-y-2 pt-1">
          <p className="text-xs font-medium text-muted-foreground">
            Chọn nhanh theo Part:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {availableListening.map((item) => (
              <Link
                key={item.part}
                href={`/toeic/dictation/${exam.slug}?part=${item.part}`}
                title={`${item.shortLabel} • ${item.topic}`}
                className="px-3 py-1.5 rounded-xl bg-muted/50 hover:bg-emerald-500/10 border border-border/60 hover:border-emerald-500/30 text-xs font-semibold text-foreground transition-colors cursor-pointer"
              >
                {item.shortLabel}
              </Link>
            ))}
          </div>
        </div>

        {isAuthenticated && totalDictation > 0 && (
          <PracticeCardProgress
            completedCount={completedDictation}
            totalCount={totalDictation}
            lastPracticedAt={exam.dictationLastPracticedAt}
            className="pt-1"
          />
        )}
      </div>

      <div className="pt-5 mt-5 border-t border-border/60">
        <Link
          href={ctaHref}
          className={cn(
            buttonVariants(),
            "w-full rounded-xl h-10 font-semibold gap-1.5 cursor-pointer"
          )}
        >
          <span>{completedDictation > 0 ? "Tiếp tục nghe chép" : "Bắt đầu nghe chép"}</span>
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
