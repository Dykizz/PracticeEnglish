"use client";

import { AlertTriangle, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useDeleteEssay } from "@/hooks/useEssays";
import { EssaySummaryDto } from "@/types/essay";

interface DeleteEssayDialogProps {
  essay: EssaySummaryDto | null;
  onClose: () => void;
}

export function DeleteEssayDialog({ essay, onClose }: DeleteEssayDialogProps) {
  const deleteMutation = useDeleteEssay();

  const handleDelete = async () => {
    if (!essay) return;
    try {
      await deleteMutation.mutateAsync(essay.id);
      onClose();
    } catch {
      // Handled by react-query mutation onError
    }
  };

  return (
    <Dialog open={!!essay} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md p-6 gap-5">
        <DialogHeader className="gap-2">
          <div className="size-11 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center">
            <AlertTriangle className="size-5" />
          </div>
          <div>
            <DialogTitle className="text-lg font-bold text-foreground">
              Xóa bài luận
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
              Bạn có chắc chắn muốn xóa bài luận{" "}
              <strong className="text-foreground">&ldquo;{essay?.title}&rdquo;</strong>?
              {essay?.totalSubmissions && essay.totalSubmissions > 0 ? (
                <span className="block mt-2 text-amber-600 dark:text-amber-400 font-medium">
                  Lưu ý: Bài luận này đã có {essay.totalSubmissions} lượt nộp bài của học viên. Hệ thống sẽ xóa mềm (ẩn bài) để bảo toàn dữ liệu lịch sử bài làm cho học viên.
                </span>
              ) : (
                <span className="block mt-1">
                  Bài luận này chưa có lượt làm bài nào và sẽ được xóa hoàn toàn khỏi cơ sở dữ liệu.
                </span>
              )}
            </DialogDescription>
          </div>
        </DialogHeader>

        <DialogFooter className="gap-2 sm:gap-2 border-t border-border/50 pt-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={deleteMutation.isPending}
            className="rounded-xl h-10 px-4 text-sm font-medium"
          >
            Hủy bỏ
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="rounded-xl h-10 px-4 text-sm font-semibold gap-2"
          >
            {deleteMutation.isPending && (
              <Loader2 className="size-4 animate-spin" />
            )}
            <span>Xác nhận xóa</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
