"use client";

import { useState } from "react";
import {
  History,
  Calendar,
  FileText,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { formatDate } from "@/lib/utils";
import { ArticleType } from "@/types/article";
import {
  useWritingSubmissions,
  useWritingSubmissionDetail,
} from "@/hooks/useWritingSubmissions";
import { FullWritingResultCard } from "./FullWritingResultCard";

interface WritingHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: ArticleType;
  articleId?: string;
}

export function WritingHistoryModal({
  isOpen,
  onClose,
  type,
  articleId,
}: WritingHistoryModalProps) {
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string | null>(
    null
  );

  const { data: pagedResult, isLoading: isLoadingList } =
    useWritingSubmissions(
      {
        type,
        articleId,
        pageSize: 50,
      },
      isOpen
    );

  const submissions = pagedResult?.items || [];

  const { data: detailData, isLoading: isLoadingDetail } =
    useWritingSubmissionDetail(selectedSubmissionId);

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          setSelectedSubmissionId(null);
          onClose();
        }
      }}
    >
      <DialogContent className="max-w-4xl! p-0 overflow-hidden rounded-3xl border-border/80 shadow-2xl max-h-[90vh] flex flex-col">
        <DialogHeader className="px-5 py-3.5 sm:py-4 border-b border-border/60 bg-muted/20 flex-row items-center justify-between gap-3 space-y-0">
          <div className="flex items-center gap-2.5">
            {selectedSubmissionId ? (
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedSubmissionId(null)}
                  className="gap-1.5 text-xs rounded-lg -ml-1.5 h-8 px-2 cursor-pointer"
                >
                  <ArrowLeft className="size-4" />
                  <span>Quay lại</span>
                </Button>
                <div>
                  <DialogTitle className="font-bold text-base text-foreground">
                    Chi tiết bài làm
                  </DialogTitle>
                  <DialogDescription className="sr-only">
                    Kết quả đánh giá và chấm điểm chi tiết bài viết
                  </DialogDescription>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                  <History className="size-4.5" />
                </div>
                <div>
                  <DialogTitle className="font-bold text-base sm:text-lg text-foreground">
                    Lịch sử bài làm
                  </DialogTitle>
                  <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                    Các lần nộp bài tự viết trước đây của bạn
                  </DialogDescription>
                </div>
              </div>
            )}
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 pt-3 sm:pt-4 space-y-4 [scrollbar-width:thin]">
          {selectedSubmissionId ? (
            isLoadingDetail || !detailData ? (
              <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
                <Loader2 className="size-6 animate-spin text-primary" />
                <span className="text-sm">Đang tải chi tiết bài làm...</span>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-muted-foreground pb-2 border-b border-border/50">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="size-3.5" />
                    Đã nộp vào: {formatDate(detailData.createdAt)}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <FileText className="size-3.5" />
                    {detailData.wordCount} từ
                  </span>
                </div>

                <FullWritingResultCard
                  result={{
                    score: detailData.score,
                    isAcceptable: detailData.isAcceptable,
                    finalText: detailData.finalText,
                    finalTextVietnamese: detailData.finalTextVietnamese || "",
                    feedback: detailData.feedback,
                  }}
                  userContent={detailData.userContent}
                  retryLabel="Quay lại làm bài"
                  onRetry={() => {
                    setSelectedSubmissionId(null);
                    onClose();
                  }}
                />
              </div>
            )
          ) : isLoadingList ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
              <Loader2 className="size-6 animate-spin text-primary" />
              <span className="text-sm">Đang tải danh sách bài làm...</span>
            </div>
          ) : !submissions || submissions.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <div className="mx-auto size-12 rounded-2xl bg-muted/60 flex items-center justify-center text-muted-foreground">
                <History className="size-6" />
              </div>
              <p className="text-sm font-medium text-foreground">
                Chưa có bài nộp nào
              </p>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Khi bạn hoàn thành và nộp bài viết ở chế độ này, bài làm và kết
                quả đánh giá của AI sẽ được lưu tại đây.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {submissions.map((sub) => {
                const isHigh = sub.score >= 80;
                const isAcceptable = sub.isAcceptable || sub.score >= 60;

                return (
                  <Card
                    key={sub.id}
                    onClick={() => setSelectedSubmissionId(sub.id)}
                    className="p-4 rounded-2xl border border-border/70 hover:border-primary/50 hover:bg-muted/20 transition-all cursor-pointer shadow-xs group"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-base text-foreground group-hover:text-primary transition-colors">
                            {sub.score}
                            <span className="text-xs text-muted-foreground font-normal">/100 điểm</span>
                          </span>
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

                        <p className="text-xs text-muted-foreground">
                          {formatDate(sub.createdAt)} • {sub.wordCount} từ
                        </p>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        className="rounded-xl text-xs font-medium h-8 text-muted-foreground group-hover:text-foreground group-hover:bg-background border border-transparent group-hover:border-border cursor-pointer shrink-0"
                      >
                        Xem chi tiết →
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
