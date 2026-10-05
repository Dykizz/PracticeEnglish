"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, BookA, Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VocabularyHint, GrammarHint, VOCAB_TYPE_OPTIONS } from "@/types/practice";

export interface HintEditorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sentenceIndex: number;
  initialVocabHints: VocabularyHint[];
  initialGrammarHints: GrammarHint[];
  onSave: (vocab: VocabularyHint[], grammar: GrammarHint[]) => void;
}

export function HintEditorModal({
  open,
  onOpenChange,
  sentenceIndex,
  initialVocabHints,
  initialGrammarHints,
  onSave,
}: HintEditorModalProps) {
  const [vocabHints, setVocabHints] = useState<VocabularyHint[]>(initialVocabHints);
  const [grammarHints, setGrammarHints] = useState<GrammarHint[]>(initialGrammarHints);

  useEffect(() => {
    if (open) {
      setVocabHints(initialVocabHints);
      setGrammarHints(initialGrammarHints);
    }
  }, [open, initialVocabHints, initialGrammarHints]);

  const handleAddVocab = () => {
    setVocabHints((prev) => [...prev, { word: "", meaning: "", type: "n" }]);
  };

  const handleUpdateVocab = (index: number, field: keyof VocabularyHint, value: string) => {
    setVocabHints((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handleRemoveVocab = (index: number) => {
    setVocabHints((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddGrammar = () => {
    setGrammarHints((prev) => [...prev, { pattern: "", usage: "" }]);
  };

  const handleUpdateGrammar = (index: number, field: keyof GrammarHint, value: string) => {
    setGrammarHints((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handleRemoveGrammar = (index: number) => {
    setGrammarHints((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    const cleanVocab = vocabHints.filter((v) => v.word.trim() && v.meaning.trim());
    const cleanGrammar = grammarHints.filter((g) => g.pattern.trim() && g.usage.trim());
    onSave(cleanVocab, cleanGrammar);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col p-6 gap-5">
        <DialogHeader className="gap-1 border-b border-border/60 pb-3">
          <DialogTitle className="text-lg font-bold flex items-center gap-2 text-foreground">
            <Sparkles className="size-5 text-primary" />
            <span>Gợi ý cho Câu số {sentenceIndex}</span>
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="vocab" className="flex-1 flex flex-col min-h-0">
          <TabsList className="grid grid-cols-2 w-full mb-3 h-10 p-1">
            <TabsTrigger value="vocab" className="gap-2 text-sm font-semibold">
              <BookA className="size-4.5" />
              <span>Từ vựng ({vocabHints.length})</span>
            </TabsTrigger>
            <TabsTrigger value="grammar" className="gap-2 text-sm font-semibold">
              <Sparkles className="size-4.5" />
              <span>Ngữ pháp ({grammarHints.length})</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="vocab" className="flex-1 flex flex-col min-h-0 space-y-3 mt-0">
            <div className="flex items-center justify-between">
              <span className="text-sm md:text-base text-muted-foreground">
                Gợi ý từ vựng mới hoặc quan trọng trong câu
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddVocab}
                className="h-9 gap-1.5 text-sm font-medium rounded-xl"
              >
                <Plus className="size-4" />
                <span>Thêm từ</span>
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[320px]">
              {vocabHints.length === 0 ? (
                <div className="py-8 text-center text-sm md:text-base text-muted-foreground border border-dashed border-border rounded-xl">
                  Chưa có từ vựng gợi ý nào cho câu này.
                </div>
              ) : (
                vocabHints.map((v, i) => (
                  <div key={i} className="flex items-center gap-2 bg-muted/40 p-2.5 rounded-xl border border-border/50">
                    <Input
                      placeholder="Từ vựng (vd: consequence)"
                      value={v.word}
                      onChange={(e) => handleUpdateVocab(i, "word", e.target.value)}
                      className="flex-1 h-9 text-sm! md:text-base! bg-background"
                    />
                    <Select
                      value={v.type || "n"}
                      onValueChange={(val) => handleUpdateVocab(i, "type", val || "")}
                    >
                      <SelectTrigger className="w-32 h-9 text-sm! md:text-base! bg-background shrink-0 font-medium">
                        <SelectValue placeholder="Loại từ" />
                      </SelectTrigger>
                      <SelectContent>
                        {v.type && !VOCAB_TYPE_OPTIONS.some((o) => o.value === v.type) && (
                          <SelectItem value={v.type as string} className="text-sm md:text-base">
                            <span className="font-semibold">{v.type}</span>
                          </SelectItem>
                        )}
                        {VOCAB_TYPE_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value} className="text-sm md:text-base">
                            <span className="font-semibold text-primary">{opt.label}</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      placeholder="Nghĩa (vd: hậu quả)"
                      value={v.meaning}
                      onChange={(e) => handleUpdateVocab(i, "meaning", e.target.value)}
                      className="flex-1 h-9 text-sm! md:text-base! bg-background"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveVocab(i)}
                      className="size-9 p-0 text-muted-foreground hover:text-destructive shrink-0"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="grammar" className="flex-1 flex flex-col min-h-0 space-y-3 mt-0">
            <div className="flex items-center justify-between">
              <span className="text-sm md:text-base text-muted-foreground">
                Cấu trúc câu hoặc điểm ngữ pháp trọng tâm
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddGrammar}
                className="h-9 gap-1.5 text-sm font-medium rounded-xl"
              >
                <Plus className="size-4" />
                <span>Thêm cấu trúc</span>
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[320px]">
              {grammarHints.length === 0 ? (
                <div className="py-8 text-center text-sm md:text-base text-muted-foreground border border-dashed border-border rounded-xl">
                  Chưa có điểm ngữ pháp gợi ý nào cho câu này.
                </div>
              ) : (
                grammarHints.map((g, i) => (
                  <div key={i} className="flex items-center gap-2 bg-muted/40 p-2.5 rounded-xl border border-border/50">
                    <Input
                      placeholder="Cấu trúc (vd: It is essential that...)"
                      value={g.pattern}
                      onChange={(e) => handleUpdateGrammar(i, "pattern", e.target.value)}
                      className="flex-1 h-9 text-sm! md:text-base! bg-background"
                    />
                    <Input
                      placeholder="Cách dùng (vd: Câu giả định với tính từ)"
                      value={g.usage}
                      onChange={(e) => handleUpdateGrammar(i, "usage", e.target.value)}
                      className="flex-1 h-9 text-sm! md:text-base! bg-background"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveGrammar(i)}
                      className="size-9 p-0 text-muted-foreground hover:text-destructive shrink-0"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter className="border-t border-border/60 pt-3 gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="rounded-lg h-9 px-4"
          >
            Đóng
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            className="rounded-lg h-9 px-4"
          >
            Lưu gợi ý
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
