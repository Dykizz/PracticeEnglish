"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  History,
  Calendar,
  FileText,
  Loader2,
  PenLine,
  Mail,
  ArrowUpRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { cn, formatDate } from "@/lib/utils";
import { ArticleType } from "@/types/article";
import {
  useWritingSubmissions,
  useWritingSubmissionDetail,
} from "@/hooks/useWritingSubmissions";
import { FullWritingResultCard } from "@/components/practice/full-writing/FullWritingResultCard";
import { PaginationControl } from "@/components/common/PaginationControl";
import { GuestAuthRequiredCard } from "@/components/common/GuestAuthRequiredCard";
import { useAuthStore } from "@/store/use-auth-store";

export default function HistoryPage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAuthLoading = useAuthStore((s) => s.isLoading);
  const [selectedType, setSelectedType] = useState<ArticleType>(ArticleType.Essay);
  const [pageNumber, setPageNumber] = useState(1);
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string | null>(
    null
  );

  const { data: pagedData, isLoading } = useWritingSubmissions(
    {
      type: selectedType,
      pageNumber,
      pageSize: 10,
    },
    !isAuthLoading && isAuthenticated
  );

  const { data: detailData, isLoading: isLoadingDetail } =
    useWritingSubmissionDetail(isAuthenticated ? selectedSubmissionId : null);

  if (!isAuthLoading && !isAuthenticated) {
    return (
      <GuestAuthRequiredCard
        title="Đăng nhập để xem Lịch sử bài viết"
        description="Lịch sử chấm bài luận và email được lưu theo tài khoản cá nhân của bạn."
      />
    );
  }

  const handleTypeChange = (type: ArticleType) => {
    setSelectedType(type);
    setPageNumber(1);
    setSelectedSubmissionId(null);
  };

  const items = pagedData?.items || [];
  const totalPages = pagedData?.totalPages || 1;

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/70 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <History className="size-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Lịch sử bài viết
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Xem lại tất cả các bài tiểu luận và email bạn đã nộp cùng nhận xét chi tiết của AI
          </p>
        </div>
      </div>

      {/* Bộ lọc phân loại: Bài luận / Email */}
      <div className="grid grid-cols-2 sm:inline-flex rounded-xl bg-muted/60 p-1 border border-border/60 w-full sm:w-auto gap-1">
        <button
          onClick={() => handleTypeChange(ArticleType.Essay)}
          className={cn(
            "flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-all cursor-pointer",
            selectedType === ArticleType.Essay
              ? "bg-background text-foreground font-semibold shadow-2xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <PenLine className="size-3.5" />
          <span>Bài luận</span>
          {selectedType === ArticleType.Essay && pagedData?.totalItems !== undefined && (
            <span className="text-xs opacity-80 tabular-nums">({pagedData.totalItems})</span>
          )}
        </button>
        <button
          onClick={() => handleTypeChange(ArticleType.Email)}
          className={cn(
            "flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-all cursor-pointer",
            selectedType === ArticleType.Email
              ? "bg-background text-foreground font-semibold shadow-2xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Mail className="size-3.5" />
          <span>Email</span>
          {selectedType === ArticleType.Email && pagedData?.totalItems !== undefined && (
            <span className="text-xs opacity-80 tabular-nums">({pagedData.totalItems})</span>
          )}
        </button>
      </div>

      {/* Danh sách bài nộp */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-muted-foreground">
          <Loader2 className="size-7 animate-spin text-primary" />
          <span className="text-sm">Đang tải lịch sử bài làm...</span>
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 space-y-4 border border-dashed border-border/70 rounded-3xl bg-muted/10 p-8">
          <div className="mx-auto size-12 rounded-2xl bg-muted/60 flex items-center justify-center text-muted-foreground">
            <History className="size-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-foreground">
              Chưa có bài nộp nào
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
              Bạn chưa hoàn thành bài viết tự do nào. Hãy chọn một bài Essay hoặc Email để bắt đầu luyện viết!
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Button render={<Link href="/articles?type=Essay" />} size="sm" className="rounded-xl">
              Luyện viết Essay
            </Button>
            <Button render={<Link href="/articles?type=Email" />} variant="outline" size="sm" className="rounded-xl">
              Luyện viết Email
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3">
            {items.map((sub) => {
              const isHigh = sub.score >= 80;
              const isAcceptable = sub.isAcceptable || sub.score >= 60;
              const isEssay = sub.articleType === ArticleType.Essay;

              return (
                <Card
                  key={sub.id}
                  onClick={() => setSelectedSubmissionId(sub.id)}
                  className="p-4 sm:p-5 rounded-2xl border border-border/70 hover:border-primary/50 hover:bg-muted/20 transition-all cursor-pointer shadow-xs group"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <Badge
                          variant="secondary"
                          className={cn(
                            "text-[10px] font-semibold px-2 py-0.5 rounded-md border",
                            isEssay
                              ? "bg-primary/10 text-primary border-primary/20"
                              : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
                          )}
                        >
                          {isEssay ? "Bài luận" : "Email"}
                        </Badge>

                        {sub.topicName && (
                          <span className="font-medium text-muted-foreground/80">
                            • {sub.topicName}
                          </span>
                        )}
                      </div>

                      <h2 className="font-bold text-base text-foreground group-hover:text-primary transition-colors line-clamp-1">
                        {sub.articleTitle}
                      </h2>

                      <p className="text-xs text-muted-foreground">
                        {formatDate(sub.createdAt)} • {sub.wordCount} từ
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-border/40">
                      <div className="text-left sm:text-right space-y-0.5">
                        <div className="flex items-baseline sm:justify-end gap-1">
                          <span
                            className={cn(
                              "font-bold text-xl",
                              isHigh
                                ? "text-emerald-600 dark:text-emerald-400"
                                : isAcceptable
                                ? "text-primary"
                                : "text-amber-600 dark:text-amber-400"
                            )}
                          >
                            {sub.score}
                          </span>
                          <span className="text-xs text-muted-foreground">/100</span>
                        </div>
                        <div>
                          <Badge
                            variant={
                              isHigh
                                ? "default"
                                : isAcceptable
                                ? "secondary"
                                : "destructive"
                            }
                            className="text-[10px] px-2 py-0 font-medium"
                          >
                            {isHigh
                              ? "Xuất sắc"
                              : isAcceptable
                              ? "Đạt yêu cầu"
                              : "Cần cải thiện"}
                          </Badge>
                        </div>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        className="rounded-xl text-xs font-medium h-8 text-muted-foreground group-hover:text-foreground group-hover:bg-background border border-transparent group-hover:border-border cursor-pointer"
                      >
                        Xem chi tiết →
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Phân trang */}
          <PaginationControl
            pageNumber={pageNumber}
            totalPages={totalPages}
            totalItems={pagedData?.totalItems}
            itemName="bài nộp"
            onPageChange={(page) => setPageNumber(page)}
          />
        </div>
      )}

      {/* Dialog xem chi tiết bài nộp cũ */}
      <Dialog
        open={Boolean(selectedSubmissionId)}
        onOpenChange={(open) => !open && setSelectedSubmissionId(null)}
      >
        <DialogContent className="max-w-4xl! p-0 overflow-hidden rounded-3xl border-border/80 shadow-2xl max-h-[90vh] flex flex-col">
          <DialogHeader className="px-5 py-3.5 sm:py-4 border-b border-border/60 bg-muted/20">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-[10px] font-semibold">
                  {detailData?.articleType === ArticleType.Essay ? "Bài luận" : "Email"}
                </Badge>
                {detailData?.topicName && (
                  <span className="text-xs text-muted-foreground">
                    {detailData.topicName}
                  </span>
                )}
              </div>
              <DialogTitle className="font-bold text-base sm:text-lg text-foreground line-clamp-1">
                {detailData?.articleTitle || "Chi tiết bài nộp"}
              </DialogTitle>
              {detailData ? (
                <DialogDescription className="text-xs text-muted-foreground flex items-center gap-3 pt-0.5">
                  <span className="flex items-center gap-1">
                    <Calendar className="size-3" />
                    Đã nộp vào: {formatDate(detailData.createdAt)}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <FileText className="size-3" />
                    {detailData.wordCount} từ
                  </span>
                </DialogDescription>
              ) : (
                <DialogDescription className="sr-only">
                  Chi tiết kết quả đánh giá bài viết
                </DialogDescription>
              )}
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto p-4 sm:p-5 pt-3 sm:pt-4 [scrollbar-width:thin] pt-0!">
            {isLoadingDetail || !detailData ? (
              <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
                <Loader2 className="size-6 animate-spin text-primary" />
                <span className="text-sm">Đang tải chi tiết bài làm...</span>
              </div>
            ) : (
              <FullWritingResultCard
                result={{
                  score: detailData.score,
                  isAcceptable: detailData.isAcceptable,
                  finalText: detailData.finalText,
                  finalTextVietnamese: detailData.finalTextVietnamese || "",
                  feedback: detailData.feedback,
                }}
                userContent={detailData.userContent}
                retryLabel="Luyện tập lại bài này"
                retryIcon={<ArrowUpRight className="size-3.5" />}
                onRetry={() => {
                  router.push(`/articles/${detailData.articleId}?tab=practice`);
                }}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
