"use client";

import { useState } from "react";
import { FileJson, Sparkles, Copy, Check, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { VocabularyItem } from "@/types/vocabulary";
import { SAMPLE_JSON_TEMPLATE, parseVocabularyJson } from "@/lib/vocabulary-json-helpers";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface VocabularyJsonImportModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  currentCount: number;
  onApply: (items: VocabularyItem[], mode: "replace" | "append") => void;
}

export function VocabularyJsonImportModal({
  isOpen,
  onOpenChange,
  currentCount,
  onApply,
}: VocabularyJsonImportModalProps) {
  const [jsonInput, setJsonInput] = useState("");
  const [importMode, setImportMode] = useState<"replace" | "append">("append");
  const [hasCopiedTemplate, setHasCopiedTemplate] = useState(false);

  // Kiểm tra cú pháp JSON theo thời gian thực
  const { items: previewItems, error: previewError } = parseVocabularyJson(jsonInput);

  const handleCopyTemplate = () => {
    navigator.clipboard.writeText(SAMPLE_JSON_TEMPLATE);
    setHasCopiedTemplate(true);
    toast.success("Đã sao chép cấu trúc JSON mẫu!");
    setTimeout(() => setHasCopiedTemplate(false), 2000);
  };

  const handleApply = () => {
    if (previewError) {
      toast.error(previewError);
      return;
    }
    if (previewItems.length === 0) {
      toast.warning("Chưa tìm thấy từ vựng nào hợp lệ trong chuỗi JSON");
      return;
    }
    onApply(previewItems, importMode);
    setJsonInput("");
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl lg:max-w-5xl w-[95vw] max-h-[90vh] flex flex-col p-6 sm:p-7 rounded-3xl gap-4 overflow-hidden">
        <DialogHeader className="gap-1.5 pb-2 border-b border-border/50">
          <div className="flex items-center gap-2">
            <Sparkles className="size-5 text-primary" />
            <DialogTitle className="text-xl font-bold text-foreground">
              Nhập từ vựng nhanh từ dữ liệu JSON
            </DialogTitle>
          </div>
          <DialogDescription className="text-sm text-muted-foreground">
            Dán dữ liệu mảng đối tượng JSON từ AI hoặc xuất từ nguồn khác để nạp toàn bộ từ vựng cùng lúc.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopyTemplate}
            className="rounded-xl h-8 text-xs gap-1.5 cursor-pointer font-medium self-start sm:self-auto hover:text-foreground"
          >
            {hasCopiedTemplate ? <Check className="size-3.5 text-emerald-500" /> : <Copy className="size-3.5" />}
            <span>{hasCopiedTemplate ? "Đã sao chép" : "Sao chép JSON mẫu chuẩn"}</span>
          </Button>

          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-medium">Chế độ nhập:</span>
            <div className="flex items-center bg-muted/60 p-0.5 rounded-lg text-xs">
              <button
                type="button"
                onClick={() => setImportMode("replace")}
                className={cn(
                  "px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer",
                  importMode === "replace" ? "bg-card text-foreground shadow-2xs" : "text-muted-foreground hover:text-foreground"
                )}
              >
                Ghi đè ({currentCount} từ cũ)
              </button>
              <button
                type="button"
                onClick={() => setImportMode("append")}
                className={cn(
                  "px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer",
                  importMode === "append" ? "bg-card text-foreground shadow-2xs" : "text-muted-foreground hover:text-foreground"
                )}
              >
                Thêm nối tiếp
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 min-h-[260px] sm:min-h-[320px] flex flex-col space-y-1.5">
          <Textarea
            rows={12}
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder="Dán mã JSON vào đây... Ví dụ: [ { &quot;word&quot;: &quot;catalyst&quot;, &quot;vietnameseMeaning&quot;: &quot;chất xúc tác&quot;, ... } ]"
            className="flex-1 rounded-2xl font-mono text-xs sm:text-sm leading-relaxed p-4 bg-background resize-y"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-muted/40 border border-border/60 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            {previewError ? (
              <div className="flex items-center gap-1.5 text-destructive font-medium">
                <AlertCircle className="size-4 shrink-0" />
                <span className="line-clamp-1">{previewError}</span>
              </div>
            ) : previewItems.length > 0 ? (
              <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>Đã phân tích cú pháp hợp lệ</span>
              </div>
            ) : (
              <span className="text-muted-foreground">Chưa có dữ liệu JSON được dán</span>
            )}
          </div>

          <Badge variant="secondary" className="font-semibold text-xs px-3 py-1 rounded-lg self-start sm:self-auto">
            {previewItems.length} từ vựng nhận diện
          </Badge>
        </div>

        <DialogFooter className="gap-2 sm:gap-2 pt-2 border-t border-border/50">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-xl text-sm px-4 cursor-pointer"
          >
            Hủy bỏ
          </Button>
          <Button
            type="button"
            onClick={handleApply}
            disabled={previewItems.length === 0}
            className="rounded-xl text-sm font-semibold px-4 cursor-pointer gap-1.5 bg-primary text-primary-foreground disabled:opacity-50"
          >
            <FileJson className="size-4" />
            <span>
              {importMode === "replace" ? "Ghi đè danh sách từ" : "Thêm vào danh sách"} ({previewItems.length} từ)
            </span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
