"use client";

import { ReactNode } from "react";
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

export interface DeleteConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  isPending?: boolean;
  canDelete?: boolean;
  title?: string;
  itemTitle?: string;
  totalSubmissions?: number;
  itemTypeLabel?: string;
  description?: ReactNode;
}

export function DeleteConfirmDialog({
  open,
  onClose,
  onConfirm,
  isPending = false,
  canDelete = true,
  title,
  itemTitle,
  totalSubmissions,
  itemTypeLabel = "mục này",
  description,
}: DeleteConfirmDialogProps) {
  const defaultTitle = canDelete
    ? `Xóa ${itemTypeLabel}`
    : `Không thể xóa ${itemTypeLabel}`;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-md p-6 gap-5">
        <DialogHeader className="gap-2">
          <div
            className={`size-11 rounded-2xl flex items-center justify-center shrink-0 ${
              canDelete
                ? "bg-destructive/10 text-destructive"
                : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
            }`}
          >
            <AlertTriangle className="size-5" />
          </div>
          <div>
            <DialogTitle className="text-lg font-bold text-foreground">
              {title || defaultTitle}
            </DialogTitle>
            <DialogDescription
              className="text-sm text-muted-foreground mt-1.5 leading-relaxed"
              render={<div />}
            >
              {description ? (
                description
              ) : (
                <div>
                  Bạn có chắc chắn muốn xóa {itemTypeLabel}{" "}
                  {itemTitle && (
                    <strong className="text-foreground">
                      &ldquo;{itemTitle}&rdquo;
                    </strong>
                  )}
                  ?
                  {totalSubmissions && totalSubmissions > 0 ? (
                    <span className="block mt-2 text-amber-600 dark:text-amber-400 font-medium">
                      Lưu ý: {itemTypeLabel.charAt(0).toUpperCase() + itemTypeLabel.slice(1)} này đã có {totalSubmissions} lượt nộp bài của học viên. Hệ thống sẽ xóa mềm (ẩn bài) để bảo toàn dữ liệu lịch sử bài làm cho học viên.
                    </span>
                  ) : (
                    <span className="block mt-1">
                      {itemTypeLabel.charAt(0).toUpperCase() + itemTypeLabel.slice(1)} này chưa có lượt làm bài nào và sẽ được xóa hoàn toàn khỏi cơ sở dữ liệu.
                    </span>
                  )}
                </div>
              )}
            </DialogDescription>
          </div>
        </DialogHeader>

        <DialogFooter className="gap-2 sm:gap-2 border-t border-border/50 pt-4">
          {canDelete ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                disabled={isPending}
                className="rounded-xl h-10 px-4 text-sm font-medium cursor-pointer"
              >
                Hủy bỏ
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={onConfirm}
                disabled={isPending}
                className="rounded-xl h-10 px-4 text-sm font-semibold gap-2 cursor-pointer"
              >
                {isPending && <Loader2 className="size-4 animate-spin" />}
                <span>Xác nhận xóa</span>
              </Button>
            </>
          ) : (
            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={onClose}
              className="rounded-xl h-10 px-5 text-sm font-semibold cursor-pointer ml-auto"
            >
              Đã hiểu
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
