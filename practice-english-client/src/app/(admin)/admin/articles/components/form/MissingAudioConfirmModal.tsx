"use client";

import { Sparkles, Headphones, Loader2, Volume2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface MissingAudioConfirmModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  missingSentenceCount: number;
  missingVocabCount: number;
  isProcessing: boolean;
  progressText: string;
  onAutoGenerateAndSave: () => void;
  onSaveWithoutAudio: () => void;
}

export function MissingAudioConfirmModal({
  isOpen,
  onOpenChange,
  missingSentenceCount,
  missingVocabCount,
  isProcessing,
  progressText,
  onAutoGenerateAndSave,
  onSaveWithoutAudio,
}: MissingAudioConfirmModalProps) {
  const totalMissing = missingSentenceCount + missingVocabCount;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !isProcessing && onOpenChange(open)}>
      <DialogContent className="sm:max-w-[620px]! p-0 overflow-hidden rounded-3xl border border-border/80 bg-card shadow-2xl">
        <div className="p-6 space-y-4">
          <div className="flex items-start gap-3.5">
            <div className="size-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
              <Headphones className="size-6" />
            </div>
            <DialogHeader className="gap-1 text-left">
              <DialogTitle className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
                Phát hiện chưa có đầy đủ âm thanh giọng đọc
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
                Bài học còn một số mục chưa có âm thanh giọng đọc. Bạn có thể lưu và để hệ thống tự động tạo âm thanh ngầm (Background Job).
              </DialogDescription>
            </DialogHeader>
          </div>

          {/* Thống kê các mục còn thiếu */}
          <div className="p-4 rounded-2xl bg-muted/40 border border-border/60 space-y-2.5">
            {missingSentenceCount > 0 && (
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 text-foreground/80 font-medium truncate">
                  <Volume2 className="size-4 text-primary shrink-0" />
                  Câu song ngữ trong bài đọc:
                </span>
                <Badge variant="outline" className="border-amber-500/30 text-amber-600 dark:text-amber-400 font-bold shrink-0">
                  Thiếu {missingSentenceCount} câu
                </Badge>
              </div>
            )}

            {missingVocabCount > 0 && (
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 text-foreground/80 font-medium truncate">
                  <Volume2 className="size-4 text-emerald-500 shrink-0" />
                  Câu ví dụ từ vựng:
                </span>
                <Badge variant="outline" className="border-amber-500/30 text-amber-600 dark:text-amber-400 font-bold shrink-0">
                  Thiếu {missingVocabCount} câu
                </Badge>
              </div>
            )}
          </div>

          {/* Trạng thái đang sinh audio ngầm */}
          {isProcessing && (
            <div className="p-3.5 rounded-2xl bg-primary/10 border border-primary/20 flex items-center gap-3 animate-in fade-in duration-150">
              <Loader2 className="size-5 animate-spin text-primary shrink-0" />
              <div className="text-xs sm:text-sm font-semibold text-primary truncate">
                {progressText || "Đang xử lý tạo giọng đọc..."}
              </div>
            </div>
          )}
        </div>

        {/* Footer hành động căn chỉnh chuẩn không bị vỡ */}
        <div className="px-6 py-4 bg-muted/30 border-t border-border/60 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <Button
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={isProcessing}
            className="rounded-xl text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer"
          >
            Quay lại sửa
          </Button>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={onSaveWithoutAudio}
              disabled={isProcessing}
              className="rounded-xl text-xs sm:text-sm font-semibold gap-1.5 cursor-pointer text-muted-foreground hover:text-foreground"
              title="Lưu bài viết mà không cần audio (có thể sinh sau)"
            >
              <Save className="size-3.5" />
              <span>Vẫn lưu không audio</span>
            </Button>

            <Button
              type="button"
              onClick={onAutoGenerateAndSave}
              disabled={isProcessing}
              className="rounded-xl text-xs sm:text-sm font-bold gap-1.5 bg-primary text-primary-foreground shadow-xs cursor-pointer hover:bg-primary/90"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Đang xử lý...</span>
                </>
              ) : (
                <>
                  <Sparkles className="size-4" />
                  <span>Lưu & Sinh audio ngầm ({totalMissing})</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
