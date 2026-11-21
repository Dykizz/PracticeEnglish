"use client";

import { useState, useMemo } from "react";
import { FileJson, CheckCircle2, AlertCircle, Copy, Bookmark, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { CreateVocabularyDto, DeckSummaryDto } from "@/types/deck";
import { parseVocabularyJson, SAMPLE_JSON_TEMPLATE } from "@/lib/vocabulary-json-helpers";

interface ImportJsonVocabModalProps {
  isOpen: boolean;
  onClose: () => void;
  decks: DeckSummaryDto[];
  defaultDeckId?: string;
  isDeckFixed?: boolean;
  onSaveBulk: (items: CreateVocabularyDto[], deckId?: string) => void | Promise<unknown>;
  isSaving?: boolean;
}

export function ImportJsonVocabModal({
  isOpen,
  onClose,
  decks,
  defaultDeckId,
  isDeckFixed = false,
  onSaveBulk,
  isSaving = false,
}: ImportJsonVocabModalProps) {
  const [jsonInput, setJsonInput] = useState("");
  const [selectedDeckId, setSelectedDeckId] = useState<string>(defaultDeckId || "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectableDecks = useMemo(() => decks.filter((d) => !d.isSystem), [decks]);

  const deckItemsMap = useMemo(() => {
    const map: Record<string, string> = { all: "Tất cả (Chung)" };
    selectableDecks.forEach((d) => { map[d.id] = d.title; });
    return map;
  }, [selectableDecks]);

  const activeDeckTitle = useMemo(() => {
    const id = isDeckFixed ? defaultDeckId : selectedDeckId;
    return decks.find((d) => d.id === id)?.title || "Tất cả (Chung)";
  }, [decks, isDeckFixed, defaultDeckId, selectedDeckId]);

  const handleClose = () => {
    setJsonInput("");
    setSelectedDeckId(defaultDeckId || "");
    onClose();
  };

  const parseResult = useMemo(() => {
    if (!jsonInput.trim()) return { isValid: false, items: [], error: null };
    const { items, error } = parseVocabularyJson(jsonInput);
    if (error || items.length === 0) {
      return { isValid: false, items: [], error: error || "Không tìm thấy từ vựng hợp lệ." };
    }
    const dtos: CreateVocabularyDto[] = items.map((item) => ({
      word: item.word,
      phonetic: item.phonetic || null,
      partOfSpeech: item.partOfSpeech,
      cefrLevel: item.cefrLevel,
      vietnameseMeaning: item.vietnameseMeaning,
      englishDefinition: item.englishDefinition || null,
      example: item.example || null,
      exampleVi: item.exampleVi || null,
      collocations: item.collocations || [],
      mnemonic: item.mnemonic || null,
      exampleAudioUrl: null,
    }));
    return { isValid: true, items: dtos, error: null };
  }, [jsonInput]);

  const isPending = isSaving || isSubmitting;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parseResult.isValid || parseResult.items.length === 0 || isPending) return;
    const finalDeckId = isDeckFixed
      ? defaultDeckId
      : selectedDeckId === "all" ? undefined : selectedDeckId || undefined;

    setIsSubmitting(true);
    try {
      await onSaveBulk(parseResult.items, finalDeckId);
      handleClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-xl max-h-[90dvh] overflow-y-auto rounded-2xl sm:rounded-3xl p-4 sm:p-6">
        <DialogHeader className="space-y-1.5 pr-6">
          <div className="flex items-center justify-between gap-2">
            <div className="size-9 sm:size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <FileJson className="size-4.5 sm:size-5" />
            </div>
            {isDeckFixed && (
              <Badge variant="secondary" className="gap-1.5 bg-primary/10 text-primary border border-primary/20 text-xs font-semibold py-1 px-2.5 rounded-lg max-w-[200px] sm:max-w-[220px]">
                <Bookmark className="size-3 shrink-0" />
                <span className="truncate">{activeDeckTitle}</span>
              </Badge>
            )}
          </div>
          <DialogTitle className="text-lg sm:text-xl font-bold font-heading">
            {isDeckFixed ? "Nhập Hàng Loạt Từ Bằng JSON" : "Tạo Hàng Loạt Từ Vựng Bằng JSON"}
          </DialogTitle>
          <p className="text-xs text-muted-foreground">
            {isDeckFixed
              ? `Toàn bộ từ vựng import sẽ được lưu vào bộ thẻ "${activeDeckTitle}"`
              : "Dán danh sách từ vựng dạng JSON để nhập nhanh vào bộ thẻ SRS"}
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {!isDeckFixed ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 flex-1">
                <label className="text-xs font-semibold text-foreground">Bộ thẻ đích (Deck)</label>
                <Select
                  items={deckItemsMap}
                  value={selectedDeckId || "all"}
                  onValueChange={(val) => setSelectedDeckId(val === "all" ? "" : (val ?? ""))}
                >
                  <SelectTrigger className="w-full h-9 rounded-xl text-xs bg-background">
                    <SelectValue placeholder="Chọn bộ thẻ">{deckItemsMap[selectedDeckId || "all"] || "Tất cả (Chung)"}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả (Chung)</SelectItem>
                    {selectableDecks.map((d) => <SelectItem key={d.id} value={d.id}>{d.title}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="button" variant="outline" size="sm" onClick={() => setJsonInput(SAMPLE_JSON_TEMPLATE)}
                className="gap-1.5 text-xs font-semibold h-9 rounded-xl self-end shrink-0 border-primary/30 text-primary hover:bg-primary/10 cursor-pointer"
              >
                <Copy className="size-3.5" />
                <span>Dán JSON mẫu</span>
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-foreground">
                Dữ liệu JSON <span className="text-rose-500">*</span>
              </label>
              <Button
                type="button" variant="outline" size="sm" onClick={() => setJsonInput(SAMPLE_JSON_TEMPLATE)}
                className="gap-1.5 text-xs font-semibold h-8 rounded-xl border-primary/30 text-primary hover:bg-primary/10 cursor-pointer"
              >
                <Copy className="size-3.5" />
                <span>Dán JSON mẫu</span>
              </Button>
            </div>
          )}

          {!isDeckFixed && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Dữ liệu JSON <span className="text-rose-500">*</span></label>
            </div>
          )}
          <Textarea
            placeholder={`[\n  {\n    "word": "resilient",\n    "vietnameseMeaning": "Kiên cường..."\n  }\n]`}
            rows={8} value={jsonInput} onChange={(e) => setJsonInput(e.target.value)}
            className="rounded-2xl font-mono text-xs leading-relaxed" required
          />

          {jsonInput.trim() && (
            <div>
              {parseResult.isValid ? (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                  <CheckCircle2 className="size-4 shrink-0" />
                  <span>Hợp lệ: Sẵn sàng nhập {parseResult.items.length} từ vựng vào hệ thống</span>
                </div>
              ) : (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 text-xs font-medium">
                  <AlertCircle className="size-4 shrink-0 mt-0.5" />
                  <span>{parseResult.error}</span>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="mx-0 mb-0 px-0 pb-0 pt-3 bg-transparent border-t border-border/60 flex-row justify-end gap-2">
            <Button type="button" variant="ghost" onClick={handleClose} disabled={isPending} className="rounded-xl text-xs h-9">Hủy</Button>
            <Button
              type="submit"
              disabled={!parseResult.isValid || parseResult.items.length === 0 || isPending}
              className="rounded-xl text-xs h-9 font-bold shadow-sm cursor-pointer gap-1.5"
            >
              {isPending && <Loader2 className="size-3.5 animate-spin" />}
              <span>Nhập {parseResult.items.length > 0 ? `${parseResult.items.length} từ vựng` : ""}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
