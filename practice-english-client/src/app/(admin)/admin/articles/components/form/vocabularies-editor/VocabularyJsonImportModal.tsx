"use client";

import { useState } from "react";
import { FileJson, Sparkles, Copy, Check, AlertCircle, CheckCircle2, AlertTriangle } from "lucide-react";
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
import {
  SAMPLE_SENTENCE_VOCAB_MATRIX_TEMPLATE,
  parseSentenceVocabMatrixJson,
} from "@/lib/vocabulary-json-helpers";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface VocabularyJsonImportModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  currentCount: number;
  totalSentences: number;
  onApply: (matrix: VocabularyItem[][], mode: "replace" | "append") => void;
}

export function VocabularyJsonImportModal({
  isOpen,
  onOpenChange,
  currentCount,
  totalSentences,
  onApply,
}: VocabularyJsonImportModalProps) {
  const [jsonInput, setJsonInput] = useState("");
  const [importMode, setImportMode] = useState<"replace" | "append">("append");
  const [hasCopiedTemplate, setHasCopiedTemplate] = useState(false);

  // Kiểm tra cú pháp JSON ma trận 2 chiều [[], []] theo thời gian thực
  const {
    matrix: previewMatrix,
    totalWords,
    nonEmptySentenceCount,
    error: previewError,
  } = parseSentenceVocabMatrixJson(jsonInput);

  const hasLengthMismatch =
    !previewError &&
    previewMatrix.length > 0 &&
    totalSentences > 0 &&
    previewMatrix.length !== totalSentences;

  const handleCopyTemplate = () => {
    navigator.clipboard.writeText(SAMPLE_SENTENCE_VOCAB_MATRIX_TEMPLATE);
    setHasCopiedTemplate(true);
    toast.success("Đã sao chép cấu trúc JSON ma trận [[], []] mẫu!");
    setTimeout(() => setHasCopiedTemplate(false), 2000);
  };

  const handleApply = () => {
    if (totalSentences === 0) {
      toast.error("Bài học chưa có câu nào ở Tab 2. Vui lòng nhập đoạn văn trước khi nạp từ vựng!");
      return;
    }
    if (previewError) {
      toast.error(previewError);
      return;
    }
    if (previewMatrix.length === 0) {
      toast.warning("Chưa tìm thấy dữ liệu mảng câu hợp lệ trong chuỗi JSON");
      return;
    }
    onApply(previewMatrix, importMode);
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
              Nhập từ vựng theo từng câu (JSON Mảng 2 chiều [[], []])
            </DialogTitle>
          </div>
          <DialogDescription className="text-sm text-muted-foreground">
            Dán mảng các mảng <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">[[], []]</code> theo đúng thứ tự câu ({totalSentences} câu ở Tab 2). Câu nào không có từ vựng mục tiêu thì để mảng rỗng <code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">[]</code>.
            <span className="block mt-1 text-xs">
              <strong className="text-foreground">partOfSpeech hợp lệ:</strong>{" "}
              <code className="font-mono text-[11px]">Noun, Verb, Adjective, Adverb, Phrase, PhrasalVerb, Idiom, Preposition, Conjunction</code>
            </span>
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
            <span>{hasCopiedTemplate ? "Đã sao chép" : "Sao chép JSON mẫu [[], []]"}</span>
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
            placeholder='Dán mã JSON [[], []] vào đây... Ví dụ: [ [ { "word": "bustling", "vietnameseMeaning": "nhộn nhịp", ... } ], [], [ { "word": "brew", ... } ] ]'
            className="flex-1 rounded-2xl font-mono text-xs sm:text-sm leading-relaxed p-4 bg-background resize-y"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-muted/40 border border-border/60 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            {totalSentences === 0 ? (
              <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-medium">
                <AlertTriangle className="size-4 shrink-0" />
                <span>Chưa có câu nào ở Tab 2. Vui lòng nhập nội dung bài đọc trước!</span>
              </div>
            ) : previewError ? (
              <div className="flex items-center gap-1.5 text-destructive font-medium">
                <AlertCircle className="size-4 shrink-0" />
                <span className="line-clamp-2">{previewError}</span>
              </div>
            ) : hasLengthMismatch ? (
              <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-medium">
                <AlertTriangle className="size-4 shrink-0" />
                <span>
                  JSON có {previewMatrix.length} câu, bài học hiện có {totalSentences} câu (chỉ nạp {Math.min(previewMatrix.length, totalSentences)} câu đầu).
                </span>
              </div>
            ) : previewMatrix.length > 0 ? (
              <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>Khớp cú pháp ma trận {previewMatrix.length} câu ({nonEmptySentenceCount} câu có từ vựng)</span>
              </div>
            ) : (
              <span className="text-muted-foreground">Chưa có dữ liệu JSON được dán</span>
            )}
          </div>

          <Badge variant="secondary" className="font-semibold text-xs px-3 py-1 rounded-lg self-start sm:self-auto">
            {previewMatrix.length} câu • {totalWords} từ vựng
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
            disabled={previewMatrix.length === 0 || totalSentences === 0 || Boolean(previewError)}
            className="rounded-xl text-sm font-semibold px-4 cursor-pointer gap-1.5 bg-primary text-primary-foreground disabled:opacity-50"
          >
            <FileJson className="size-4" />
            <span>
              {importMode === "replace" ? "Ghi đè theo từng câu" : "Thêm nối tiếp theo câu"} ({totalWords} từ)
            </span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
