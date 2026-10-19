"use client";

import { ReactNode } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
      <DialogContent className="sm:max-w-md p-0 overflow-hidden rounded-2xl border-border/70">
        <div className="p-6 space-y-4">
          <div
            className={cn(
              "size-12 rounded-2xl flex items-center justify-center shrink-0 shadow-2xs",
              canDelete
                ? "bg-destructive/10 text-destructive"
                : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
            )}
          >
            <AlertTriangle className="size-6" />
          </div>

          <DialogHeader className="gap-1.5 text-left pr-8">
            <DialogTitle className="text-lg font-bold text-foreground">
              {title || defaultTitle}
            </DialogTitle>
            <DialogDescription
              className="text-sm text-muted-foreground leading-relaxed"
              render={<div />}
            >
              {description ? (
                description
              ) : (
                <div className="space-y-2.5">
                  <p>
                    Bạn có chắc chắn muốn xóa {itemTypeLabel}{" "}
                    {itemTitle && (
                      <strong className="text-foreground">
                        &ldquo;{itemTitle}&rdquo;
                      </strong>
                    )}
                    ?
                  </p>
                  {totalSubmissions && totalSubmissions > 0 ? (
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-600 dark:text-amber-400 leading-relaxed font-medium">
                      <strong>Lưu ý:</strong> {itemTypeLabel.charAt(0).toUpperCase() + itemTypeLabel.slice(1)} này đã có <strong>{totalSubmissions} lượt nộp bài</strong> của học viên. Hệ thống sẽ chuyển sang trạng thái lưu trữ (xóa mềm) để bảo toàn lịch sử bài làm.
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground/80">
                      Hành động này sẽ xóa hoàn toàn dữ liệu khỏi hệ thống và không thể hoàn tác.
                    </p>
                  )}
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="px-6 py-4 bg-muted/20 border-t border-border/60 flex items-center justify-end gap-2.5">
          {canDelete ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                disabled={isPending}
                className="rounded-xl h-10 px-4 text-sm font-medium cursor-pointer hover:bg-muted"
              >
                Hủy bỏ
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={onConfirm}
                disabled={isPending}
                className="rounded-xl h-10 px-4 text-sm font-semibold gap-2 cursor-pointer shadow-xs"
              >
                {isPending && <Loader2 className="size-4 animate-spin" />}
                <span>Xác nhận xóa</span>
              </Button>
            </>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="rounded-xl h-10 px-5 text-sm font-semibold cursor-pointer hover:bg-muted"
            >
              Đã hiểu
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
