"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  Flag,
  Loader2,
  Send,
} from "lucide-react";

interface ToeicSubmitDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmSubmit: () => void;
  totalQuestions: number;
  answeredCount: number;
  unansweredCount: number;
  flaggedCount: number;
  isPracticeMode?: boolean;
  isTimeUp?: boolean;
  isSubmitting?: boolean;
}

export default function ToeicSubmitDialog({
  isOpen,
  onClose,
  onConfirmSubmit,
  totalQuestions,
  answeredCount,
  unansweredCount,
  flaggedCount,
  isPracticeMode = false,
  isTimeUp = false,
  isSubmitting = false,
}: ToeicSubmitDialogProps) {
  const hasUnanswered = unansweredCount > 0;
  const isLockedTimeUp = isTimeUp && !isPracticeMode;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !isLockedTimeUp) onClose();
      }}
    >
      <DialogContent
        showCloseButton={!isLockedTimeUp}
        className="sm:max-w-md rounded-3xl p-6 sm:p-7 select-none"
      >
        <DialogHeader className="space-y-2">
          <div className="flex items-center gap-3 pr-6">
            <div
              className={cn(
                "size-10 rounded-xl shrink-0 flex items-center justify-center",
                isLockedTimeUp
                  ? "bg-rose-500/10 text-rose-500"
                  : hasUnanswered
                    ? "bg-amber-500/10 text-amber-500"
                    : "bg-emerald-500/10 text-emerald-500"
              )}
            >
              {isLockedTimeUp ? (
                <Clock className="size-5" />
              ) : hasUnanswered ? (
                <AlertTriangle className="size-5" />
              ) : (
                <CheckCircle2 className="size-5" />
              )}
            </div>

            <DialogTitle className="text-xl font-bold tracking-tight">
              {isLockedTimeUp
                ? "Đã hết thời gian làm bài!"
                : isPracticeMode
                  ? "Hoàn thành buổi luyện tập?"
                  : "Xác nhận nộp bài thi?"}
            </DialogTitle>
          </div>

          <DialogDescription className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            {isLockedTimeUp
              ? "Thời gian làm bài Full Test đã kết thúc và hệ thống đã khóa thao tác chọn đáp án. Vui lòng nộp bài để xem kết quả chi tiết."
              : isPracticeMode
                ? hasUnanswered
                  ? `Bạn đã làm ${answeredCount}/${totalQuestions} câu. Bạn có muốn kết thúc buổi luyện tập để xem bảng tổng kết tiến độ không?`
                  : "Bạn đã hoàn thành tất cả các câu hỏi trong phần luyện tập! Xem tổng kết kết quả ngay bây giờ?"
                : hasUnanswered
                  ? `Bạn vẫn còn ${unansweredCount} câu chưa trả lời. Bạn có chắc chắn muốn nộp bài để xem điểm quy đổi ngay bây giờ không?`
                  : "Bạn đã hoàn thành tất cả các câu hỏi trong bài thi! Bạn đã sẵn sàng nộp bài và xem phân tích kết quả chưa?"}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-2 my-4">
          <div className="p-3 rounded-2xl bg-muted/40 text-center border border-border/60">
            <div className="text-2xs text-muted-foreground mb-1">Đã trả lời</div>
            <div className="text-lg font-bold text-foreground font-mono">
              {answeredCount}/{totalQuestions}
            </div>
          </div>

          <div
            className={cn(
              "p-3 rounded-2xl text-center border",
              hasUnanswered
                ? "bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400"
                : "bg-muted/40 border-border/60 text-muted-foreground"
            )}
          >
            <div className="text-2xs mb-1">Chưa làm</div>
            <div className="text-lg font-bold font-mono">
              {unansweredCount}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-muted/40 text-center border border-border/60">
            <div className="text-2xs text-muted-foreground mb-1">Đánh dấu</div>
            <div className="text-lg font-bold text-foreground font-mono flex items-center justify-center gap-1">
              <Flag className="size-3.5 fill-amber-500 text-amber-500" />
              {flaggedCount}
            </div>
          </div>
        </div>

        <DialogFooter className="mt-2 gap-2">
          {!isLockedTimeUp && (
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl"
            >
              Làm tiếp
            </Button>
          )}

          <Button
            disabled={isSubmitting}
            onClick={() => {
              if (!isLockedTimeUp) onClose();
              onConfirmSubmit();
            }}
            className="rounded-xl font-semibold shadow-xs"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                <span>Đang nộp bài...</span>
              </>
            ) : isPracticeMode ? (
              <span>Kết thúc luyện tập</span>
            ) : (
              <>
                <Send className="size-3.5 mr-1.5" />
                <span>Nộp bài ngay</span>
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

