"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RotateCcw,
  RotateCw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { PaginationControl } from "@/components/common/PaginationControl";
import { EmptyState } from "@/components/common/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn, formatRelativeTime } from "@/lib/utils";
import {
  ALL_TOEIC_PARTS,
  TOEIC_PART_CONFIGS,
  ToeicPartNumber,
  ToeicSectionType,
} from "@/types/toeic";
import {
  useDeleteWrongQuestion,
  useToeicWrongAnswerList,
  useToeicWrongAnswerSummary,
} from "./hooks/useToeicWrongAnswers";
import { GuestAuthRequiredCard } from "@/components/common/GuestAuthRequiredCard";
import { useAuthStore } from "@/store/use-auth-store";

type SortOption = "recent" | "mostWrong";

const PAGE_SIZE = 10;

export default function ToeicWrongAnswersPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAuthLoading = useAuthStore((s) => s.isLoading);
  const [selectedPart, setSelectedPart] = useState<ToeicPartNumber | undefined>(
    undefined
  );
  const [selectedExamId, setSelectedExamId] = useState<string | undefined>(
    undefined
  );
  const [sortBy, setSortBy] = useState<SortOption>("recent");
  const [pageNumber, setPageNumber] = useState(1);

  const { data: summary, isLoading: isSummaryLoading } =
    useToeicWrongAnswerSummary();

  const {
    data: listData,
    isLoading: isListLoading,
    isError,
    refetch,
  } = useToeicWrongAnswerList({
    pageNumber,
    pageSize: PAGE_SIZE,
    examId: selectedExamId,
    partNumber: selectedPart,
    sortBy,
  });

  const deleteMutation = useDeleteWrongQuestion();

  const partCountMap = useMemo(
    () => new Map((summary?.byPart ?? []).map((p) => [p.partNumber, p.count])),
    [summary?.byPart]
  );

  if (!isAuthLoading && !isAuthenticated) {
    return (
      <GuestAuthRequiredCard
        title="Đăng nhập để mở Sổ tay câu sai"
        description="Hệ thống tự động lưu các câu bạn làm sai khi thi TOEIC để ôn tập theo cơ chế lặp lại thông minh."
        backHref="/toeic/lr"
        backLabel="Về danh sách đề TOEIC"
      />
    );
  }

  const drillHref = (() => {
    const search = new URLSearchParams();
    if (selectedExamId) search.set("examId", selectedExamId);
    if (selectedPart) search.set("partNumber", String(selectedPart));
    const qs = search.toString();
    return qs ? `/toeic/wrong-answers/drill?${qs}` : "/toeic/wrong-answers/drill";
  })();

  const isFiltered =
    selectedPart !== undefined ||
    selectedExamId !== undefined ||
    sortBy !== "recent";

  const handleFilterChange = (updater: () => void) => {
    updater();
    setPageNumber(1);
  };

  const handleResetFilters = () => {
    setSelectedPart(undefined);
    setSelectedExamId(undefined);
    setSortBy("recent");
    setPageNumber(1);
  };

  const handleDeleteOne = async (questionId: string, questionNumber: number) => {
    try {
      await deleteMutation.mutateAsync(questionId);
      toast.success(`Đã xóa câu ${questionNumber} khỏi sổ tay.`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Không thể xóa câu hỏi."
      );
    }
  };

  const items = listData?.items ?? [];
  const totalCount = summary?.totalCount ?? 0;

  return (
    <div className="space-y-4 sm:space-y-8 pb-12 animate-fade-in">
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-primary/15 via-primary/5 to-background border border-primary/20 p-4 sm:p-7 md:p-10 shadow-sm">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6">
          <div className="max-w-3xl space-y-2 sm:space-y-3">
            <h1 className="text-xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground leading-tight">
              Sổ Tay Câu Sai{" "}
              <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-teal-500">
                TOEIC Listening & Reading
              </span>
            </h1>

            <p className="hidden sm:block text-sm sm:text-base text-muted-foreground leading-relaxed">
              Tự động tổng hợp các câu chọn sai khi làm đề thi để bạn ôn lại kèm đầy đủ audio, đoạn văn và giải thích. Làm đúng theo hệ số 2 sẽ tự động xóa khỏi sổ tay.
            </p>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div className="rounded-xl sm:rounded-2xl bg-background/80 border border-border/60 px-3.5 py-2 sm:px-4 sm:py-2.5 text-center">
              <p className="text-[11px] font-medium text-muted-foreground">
                Cần ôn
              </p>
              <p className="text-lg sm:text-xl font-bold tabular-nums text-foreground">
                {isSummaryLoading ? "..." : totalCount}
              </p>
            </div>

            {totalCount === 0 ? (
              <Button disabled size="lg" className="rounded-xl gap-2 h-11 flex-1 sm:flex-initial">
                <span>Luyện ngay (0)</span>
                <ArrowRight className="size-4" />
              </Button>
            ) : (
              <Link
                href={drillHref}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "rounded-xl gap-2 shadow-xs h-11 flex-1 sm:flex-initial"
                )}
              >
                <span>Luyện ngay ({totalCount} câu)</span>
                <ArrowRight className="size-4" />
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="bg-card border border-border/70 rounded-2xl p-3 sm:p-4 shadow-xs space-y-3">
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto [scrollbar-width:none] pb-0.5 sm:flex-wrap">
          <button
            type="button"
            onClick={() => handleFilterChange(() => setSelectedPart(undefined))}
            className={cn(
              "cursor-pointer px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap shrink-0",
              selectedPart === undefined
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background/80 text-muted-foreground border-border/80 hover:text-foreground"
            )}
          >
            Tất cả Part ({isSummaryLoading ? "..." : totalCount})
          </button>

          {ALL_TOEIC_PARTS.map((part) => {
            const count = partCountMap.get(part) ?? 0;
            const isSelected = selectedPart === part;

            return (
              <button
                key={part}
                type="button"
                onClick={() =>
                  handleFilterChange(() =>
                    setSelectedPart(isSelected ? undefined : part)
                  )
                }
                className={cn(
                  "cursor-pointer px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap shrink-0",
                  isSelected
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background/80 text-muted-foreground border-border/80 hover:text-foreground"
                )}
              >
                Part {part} ({isSummaryLoading ? "..." : count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 pt-2 border-t border-border/60">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>
              Hiển thị{" "}
              <strong className="text-foreground font-semibold">
                {listData?.totalItems ?? items.length}
              </strong>{" "}
              câu hỏi
            </span>
            {isFiltered && (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={handleResetFilters}
                className="gap-1 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <RotateCcw className="size-3" />
                Đặt lại
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5">
            <Select
              value={selectedExamId ?? "ALL"}
              onValueChange={(val) =>
                handleFilterChange(() =>
                  setSelectedExamId(!val || val === "ALL" ? undefined : val)
                )
              }
            >
              <SelectTrigger className="h-9 w-full sm:min-w-[190px] sm:w-auto text-xs bg-background/80 rounded-xl border-border/80 cursor-pointer">
                <SelectValue placeholder="Tất cả đề thi">
                  {selectedExamId
                    ? (summary?.byExam ?? []).find(
                        (e) => e.examId === selectedExamId
                      )?.examTitle ?? "Tất cả đề thi"
                    : "Tất cả đề thi"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL" className="text-xs">
                  Tất cả đề thi
                </SelectItem>
                {(summary?.byExam ?? []).map((exam) => (
                  <SelectItem
                    key={exam.examId}
                    value={exam.examId}
                    className="text-xs"
                  >
                    {exam.examTitle} ({exam.count} câu)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={sortBy}
              onValueChange={(val) =>
                handleFilterChange(() =>
                  setSortBy((val as SortOption) || "recent")
                )
              }
            >
              <SelectTrigger className="h-9 min-w-[170px] text-xs bg-background/80 rounded-xl border-border/80 cursor-pointer">
                <SelectValue>
                  {sortBy === "mostWrong"
                    ? "Sai nhiều lần nhất"
                    : "Mới sai gần đây"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent" className="text-xs">
                  Mới sai gần đây
                </SelectItem>
                <SelectItem value="mostWrong" className="text-xs">
                  Sai nhiều lần nhất
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {isListLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-muted-foreground">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-sm font-medium">Đang tải danh sách câu sai...</p>
        </div>
      ) : isError ? (
        <div className="text-center py-16 px-4 bg-destructive/5 border border-destructive/20 rounded-3xl">
          <div className="size-14 mx-auto mb-4 rounded-2xl bg-destructive/10 flex items-center justify-center text-destructive">
            <AlertCircle className="size-7" />
          </div>
          <h3 className="text-lg font-bold text-foreground mb-1">
            Không thể tải danh sách câu sai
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
      ) : items.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title={
            isFiltered
              ? "Không có câu sai nào khớp bộ lọc"
              : "Sổ tay câu sai đang trống"
          }
          description={
            isFiltered
              ? "Thử đặt lại bộ lọc Part hoặc Đề thi để xem các câu hỏi khác."
              : "Khi bạn làm đề thi TOEIC L&R và chọn sai đáp án, câu hỏi sẽ tự động được lưu vào đây."
          }
          action={
            isFiltered ? (
              <Button
                variant="outline"
                onClick={handleResetFilters}
                className="rounded-xl cursor-pointer"
              >
                Đặt lại bộ lọc
              </Button>
            ) : (
              <Link
                href="/toeic/lr"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "rounded-xl"
                )}
              >
                Đi tới Luyện thi TOEIC
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const neededToClear = Math.ceil(item.wrongCount / 2);
            const isListening =
              TOEIC_PART_CONFIGS[item.partNumber]?.section ===
              ToeicSectionType.Listening;

            return (
              <Card
                key={item.id}
                className="rounded-2xl border-border/70 hover:border-primary/40 hover:shadow-sm transition-all duration-200"
              >
                <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">Part {item.partNumber}</Badge>
                      <span className="text-xs font-semibold text-foreground">
                        Câu {item.questionNumber}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {item.examTitle}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        · {formatRelativeTime(item.lastWrongAt)}
                      </span>
                    </div>

                    <p className="text-sm text-foreground leading-relaxed line-clamp-2">
                      {item.promptEn?.trim()
                        ? item.promptEn
                        : isListening
                          ? `Câu hỏi nghe Part ${item.partNumber} — nhấn Luyện câu này để nghe audio và xem đáp án`
                          : `Câu hỏi đọc điền khuyết Part ${item.partNumber} — nhấn Luyện câu này để xem đoạn văn và đáp án`}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                      <span className="text-muted-foreground">
                        Điểm sai:{" "}
                        <strong
                          className={cn(
                            "font-semibold",
                            item.wrongCount >= 3
                              ? "text-amber-600 dark:text-amber-400"
                              : "text-foreground"
                          )}
                        >
                          {item.wrongCount}
                        </strong>{" "}
                        · Cần đúng{" "}
                        <strong className="font-semibold text-foreground">
                          {neededToClear} lần
                        </strong>{" "}
                        để xóa
                      </span>
                      {item.lastSelectedChoice && (
                        <span className="text-muted-foreground">
                          Chọn gần nhất:{" "}
                          <strong className="font-semibold text-rose-600 dark:text-rose-400">
                            {item.lastSelectedChoice}
                          </strong>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href={`/toeic/wrong-answers/drill?questionId=${item.questionId}`}
                      className={cn(
                        buttonVariants({ size: "sm" }),
                        "rounded-xl shadow-2xs"
                      )}
                    >
                      Luyện câu này
                    </Link>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="size-8 rounded-xl text-muted-foreground hover:text-destructive cursor-pointer"
                      title="Xóa khỏi sổ tay"
                      aria-label={`Xóa câu ${item.questionNumber} khỏi sổ tay`}
                      disabled={deleteMutation.isPending}
                      onClick={() =>
                        handleDeleteOne(item.questionId, item.questionNumber)
                      }
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          <PaginationControl
            pageNumber={listData?.pageNumber ?? pageNumber}
            totalPages={listData?.totalPages ?? 1}
            totalItems={listData?.totalItems}
            itemName="câu hỏi"
            onPageChange={setPageNumber}
          />
        </div>
      )}
    </div>
  );
}
