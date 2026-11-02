"use client";

import { useState, useMemo } from "react";
import { Wand2 } from "lucide-react";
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
import { ContextParagraph } from "@/types/vocabulary";
import { splitArticleIntoParagraphs } from "@/lib/sentence-splitter";
import { toast } from "sonner";

interface QuickImportParagraphsModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onApply: (paragraphs: ContextParagraph[]) => void;
}

export function QuickImportParagraphsModal({
  isOpen,
  onOpenChange,
  onApply,
}: QuickImportParagraphsModalProps) {
  const [importEnText, setImportEnText] = useState("");
  const [importViText, setImportViText] = useState("");

  const previewParas = useMemo(
    () => splitArticleIntoParagraphs(importEnText, importViText),
    [importEnText, importViText]
  );
  const previewSentences = useMemo(
    () =>
      previewParas.reduce(
        (acc, p) => acc + (p.sentences?.length || 0),
        0
      ),
    [previewParas]
  );

  const handleApply = () => {
    if (!importEnText.trim() && !importViText.trim()) {
      toast.warning("Vui lòng dán văn bản bài đọc trước khi áp dụng");
      return;
    }

    if (previewParas.length === 0) {
      toast.warning("Không nhận diện được đoạn văn nào");
      return;
    }

    onApply(previewParas);
    setImportEnText("");
    setImportViText("");
    onOpenChange(false);

    toast.success(
      `Đã nhập thành công ${previewParas.length} đoạn văn và ${previewSentences} cặp câu song ngữ`
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl lg:max-w-5xl w-[95vw] max-h-[90vh] flex flex-col p-6 sm:p-7 rounded-3xl gap-4 overflow-hidden">
        <DialogHeader className="gap-1.5 pb-2 border-b border-border/50">
          <DialogTitle className="text-xl font-bold text-foreground">
            Nhập nhanh toàn bộ bài đọc
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Dán toàn bộ văn bản tiếng Anh và bản dịch tiếng Việt của bài viết. Mỗi đoạn văn được phân cách bởi một dòng trống. Hệ thống sẽ tự động bóc tách từng đoạn và chia các cặp câu song ngữ 1:1.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 pl-1 md:grid-cols-2 gap-4 flex-1 overflow-y-auto pr-1 py-1">
          {/* Cột dán tiếng Anh */}
          <div className="space-y-2 flex flex-col">
            <label className="text-xs sm:text-sm font-semibold text-foreground">
              Toàn bộ bài viết tiếng Anh
            </label>
            <Textarea
              rows={12}
              value={importEnText}
              onChange={(e) => setImportEnText(e.target.value)}
              placeholder="Dán toàn bộ bài đọc tiếng Anh vào đây...&#10;&#10;Mỗi đoạn văn cách nhau bằng một dòng trống."
              className="flex-1 min-h-[220px] text-xs sm:text-sm font-mono leading-relaxed bg-background p-3.5 rounded-2xl resize-none"
            />
          </div>

          {/* Cột dán tiếng Việt */}
          <div className="space-y-2 flex flex-col">
            <label className="text-xs sm:text-sm font-semibold text-foreground">
              Toàn bộ bản dịch tiếng Việt
            </label>
            <Textarea
              rows={12}
              value={importViText}
              onChange={(e) => setImportViText(e.target.value)}
              placeholder="Dán toàn bộ bản dịch tiếng Việt tương ứng vào đây...&#10;&#10;Mỗi đoạn văn dịch cũng cách nhau bằng một dòng trống."
              className="flex-1 min-h-[220px] text-xs sm:text-sm font-mono leading-relaxed bg-background p-3.5 rounded-2xl resize-none"
            />
          </div>
        </div>

        {/* Thống kê nhận diện preview */}
        <div className="p-3.5 rounded-2xl bg-muted/40 border border-border/60 flex items-center justify-between text-xs sm:text-sm">
          <span className="text-muted-foreground font-medium">Kết quả nhận diện tự động:</span>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="font-semibold text-xs sm:text-sm">
              {previewParas.length} đoạn văn • ~{previewSentences} cặp câu song ngữ
            </Badge>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2 pt-2 border-t border-border/50">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-xl px-4 cursor-pointer text-sm font-semibold"
          >
            Hủy bỏ
          </Button>
          <Button
            type="button"
            onClick={handleApply}
            className="rounded-xl px-5 gap-2 cursor-pointer bg-primary text-primary-foreground text-sm font-semibold"
          >
            <Wand2 className="size-4" />
            <span>Áp dụng vào bài đọc</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

