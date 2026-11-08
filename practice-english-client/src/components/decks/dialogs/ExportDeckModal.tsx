"use client";

import { useState, useMemo } from "react";
import { Download, Copy, Check, FileJson, BookOpen, Layers } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  DeckExportableWord,
  formatDeckToJson,
  downloadJsonFile,
} from "@/lib/vocabulary-json-helpers";

interface ExportDeckModalProps {
  isOpen: boolean;
  onClose: () => void;
  deck: {
    title: string;
    description?: string | null;
    category?: string | null;
    words: DeckExportableWord[];
  };
}

export function ExportDeckModal({ isOpen, onClose, deck }: ExportDeckModalProps) {
  const [hasCopied, setHasCopied] = useState(false);

  const jsonString = useMemo(() => {
    if (!isOpen) return "";
    return formatDeckToJson(deck);
  }, [isOpen, deck]);

  const sanitizedFilename = useMemo(() => {
    const raw = deck.title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return `${raw || "bo-the-tu-vung"}.json`;
  }, [deck.title]);

  const handleCopy = async () => {
    if (!jsonString) return;
    try {
      await navigator.clipboard.writeText(jsonString);
      setHasCopied(true);
      toast.success("Đã sao chép mã JSON vào bộ nhớ tạm!");
      setTimeout(() => setHasCopied(false), 2000);
    } catch {
      toast.error("Không thể sao chép vào bộ nhớ tạm");
    }
  };

  const handleDownload = () => {
    if (!jsonString) return;
    downloadJsonFile(jsonString, sanitizedFilename);
    toast.success(`Đã tải xuống tệp ${sanitizedFilename}!`);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl p-6">
        <DialogHeader className="space-y-1.5">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <FileJson className="size-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold font-heading text-foreground">
                Xuất dữ liệu bộ thẻ (JSON)
              </DialogTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                Tải tệp tin hoặc sao chép mã JSON để chia sẻ bộ thẻ này cho người khác nhập vào hệ thống.
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-3.5 pt-2">
          {/* Thông tin vắn tắt bộ thẻ */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-muted/40 border border-border/70 text-xs">
            <div className="space-y-0.5">
              <span className="font-bold text-foreground line-clamp-1">{deck.title}</span>
              {deck.description && (
                <p className="text-[11px] text-muted-foreground line-clamp-1">{deck.description}</p>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {deck.category && (
                <Badge variant="secondary" className="text-[10px] font-semibold gap-1 px-2 py-0.5 rounded-md">
                  <Layers className="size-2.5 text-primary" />
                  <span>{deck.category}</span>
                </Badge>
              )}
              <Badge variant="outline" className="text-[10px] font-semibold gap-1 px-2 py-0.5 rounded-md">
                <BookOpen className="size-2.5 text-sky-500" />
                <span>{deck.words.length} từ vựng</span>
              </Badge>
            </div>
          </div>

          {/* Hộp xem trước mã JSON */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs px-1">
              <span className="font-medium text-muted-foreground">Xem trước nội dung JSON:</span>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                {deck.words.length} phần tử
              </span>
            </div>
            <Textarea
              readOnly
              value={jsonString}
              rows={11}
              className="font-mono text-xs leading-relaxed bg-muted/20 resize-none rounded-2xl border-border/80 focus-visible:ring-0 select-all"
            />
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-3 border-t border-border/60">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            className="rounded-xl text-xs h-9 order-last sm:order-first cursor-pointer"
          >
            Đóng
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={handleCopy}
            className="rounded-xl text-xs h-9 gap-1.5 font-semibold border-border/80 hover:bg-muted cursor-pointer"
          >
            {hasCopied ? (
              <Check className="size-3.5 text-emerald-500" />
            ) : (
              <Copy className="size-3.5 text-muted-foreground" />
            )}
            <span>{hasCopied ? "Đã sao chép!" : "Sao chép JSON"}</span>
          </Button>

          <Button
            type="button"
            onClick={handleDownload}
            disabled={deck.words.length === 0}
            className="rounded-xl text-xs h-9 gap-1.5 font-bold shadow-xs cursor-pointer"
          >
            <Download className="size-3.5" />
            <span>Tải tệp .json</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

