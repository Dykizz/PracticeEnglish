"use client";

import { Plus, FileJson, Copy, Check, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdminStepHeader } from "@/components/admin/AdminStepHeader";
import { cn } from "@/lib/utils";

interface VocabulariesEditorHeaderProps {
  count: number;
  audioCount: number;
  totalExampleSentences: number;
  isGeneratingBulkAudio: boolean;
  bulkProgressText: string;
  hasCopiedExport: boolean;
  onOpenJsonModal: () => void;
  onExportJson: () => void;
  onBulkGenerateAudio: () => void;
  onAddWord: () => void;
}

export function VocabulariesEditorHeader({
  count,
  audioCount,
  totalExampleSentences,
  isGeneratingBulkAudio,
  bulkProgressText,
  hasCopiedExport,
  onOpenJsonModal,
  onExportJson,
  onBulkGenerateAudio,
  onAddWord,
}: VocabulariesEditorHeaderProps) {
  return (
    <AdminStepHeader
      title="Từ vựng mục tiêu trong bài đọc"
      description="Gắn thẻ các từ vựng cốt lõi xuất hiện trong bài đọc kèm định nghĩa, phiên âm và mẹo nhớ thông minh."
      badge={
        <Badge
          variant="secondary"
          className={cn(
            "text-xs font-semibold px-2.5 py-0.5 rounded-full border transition-colors",
            audioCount > 0 && audioCount === totalExampleSentences
              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20"
              : "bg-primary/10 text-primary border-primary/20"
          )}
        >
          {count} từ vựng
          {totalExampleSentences > 0 ? ` • ${audioCount}/${totalExampleSentences} audio ví dụ` : ""}
        </Badge>
      }
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onOpenJsonModal}
        className="rounded-xl h-9 px-3 gap-1.5 cursor-pointer text-xs sm:text-sm font-medium text-foreground hover:bg-muted"
      >
        <FileJson className="size-3.5 text-primary" />
        <span>Nhập JSON</span>
      </Button>

      {count > 0 && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onExportJson}
          className="rounded-xl h-9 px-3 gap-1.5 cursor-pointer text-xs sm:text-sm font-medium hover:text-foreground"
        >
          {hasCopiedExport ? <Check className="size-3.5 text-emerald-500" /> : <Copy className="size-3.5" />}
          <span>{hasCopiedExport ? "Đã sao chép" : "Xuất JSON"}</span>
        </Button>
      )}

      {count > 0 && totalExampleSentences > 0 && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isGeneratingBulkAudio}
          onClick={onBulkGenerateAudio}
          className="rounded-xl h-9 px-3 gap-1.5 cursor-pointer text-xs sm:text-sm font-medium text-emerald-700 dark:text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/10"
        >
          {isGeneratingBulkAudio ? (
            <Loader2 className="size-3.5 animate-spin text-emerald-600" />
          ) : (
            <Sparkles className="size-3.5 text-amber-500" />
          )}
          <span>{bulkProgressText || "Sinh audio ví dụ"}</span>
        </Button>
      )}

      <Button
        type="button"
        size="sm"
        onClick={onAddWord}
        className="rounded-xl h-9 px-3.5 gap-1.5 cursor-pointer bg-primary text-primary-foreground text-xs sm:text-sm font-semibold shadow-xs hover:bg-primary/90"
      >
        <Plus className="size-3.5" />
        <span>Thêm từ mới</span>
      </Button>
    </AdminStepHeader>
  );
}
