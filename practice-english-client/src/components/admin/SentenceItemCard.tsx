"use client";

import { useState } from "react";
import {
  ChevronUp,
  ChevronDown,
  Trash2,
  Sparkles,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { HintEditorModal } from "./HintEditorModal";
import { VocabularyHint, GrammarHint } from "@/types/practice";
import { cn } from "@/lib/utils";

export interface EditableSentenceItem {
  orderIndex: number;
  vietnameseText: string;
  englishText: string;
  alternativeAnswers?: string[];
  vocabularyHints?: VocabularyHint[];
  grammarHints?: GrammarHint[];
}

interface SentenceItemCardProps<T extends EditableSentenceItem = EditableSentenceItem> {
  sentence: T;
  index: number;
  total: number;
  isHighlighted?: boolean;
  onFocus?: () => void;
  onChange: (updated: T) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete: () => void;
}

export function SentenceItemCard<T extends EditableSentenceItem>({
  sentence,
  index,
  total,
  isHighlighted = false,
  onFocus,
  onChange,
  onMoveUp,
  onMoveDown,
  onDelete,
}: SentenceItemCardProps<T>) {
  const [isHintModalOpen, setIsHintModalOpen] = useState(false);

  const totalHints =
    (sentence.vocabularyHints?.length || 0) + (sentence.grammarHints?.length || 0);

  const handleAddAlternative = () => {
    const list = sentence.alternativeAnswers || [];
    onChange({ ...sentence, alternativeAnswers: [...list, ""] });
  };

  const handleUpdateAlternative = (targetIndex: number, value: string) => {
    const list = [...(sentence.alternativeAnswers || [])];
    list[targetIndex] = value;
    onChange({ ...sentence, alternativeAnswers: list });
  };

  const handleDeleteAlternative = (targetIndex: number) => {
    const list = (sentence.alternativeAnswers || []).filter((_, i) => i !== targetIndex);
    onChange({ ...sentence, alternativeAnswers: list });
  };

  const handleSaveHints = (vocab: VocabularyHint[], grammar: GrammarHint[]) => {
    onChange({
      ...sentence,
      vocabularyHints: vocab,
      grammarHints: grammar,
    });
  };

  const altAnswers = sentence.alternativeAnswers || [];

  return (
    <div
      id={`sentence-card-${sentence.orderIndex}`}
      onFocus={onFocus}
      className={cn(
        "bg-card ml-1 border rounded-2xl p-4 shadow-2xs space-y-3 transition-all duration-300",
        isHighlighted
          ? "border-primary ring-2 ring-primary/40 shadow-md bg-primary/[0.02]"
          : "border-border/70 hover:border-border"
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/50 pb-2.5">
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="font-bold text-sm bg-primary/10 text-primary border-primary/20 px-2.5 py-0.5 rounded-lg"
          >
            Câu {sentence.orderIndex}
          </Badge>
          <span className="text-sm text-muted-foreground">Thứ tự luyện tập</span>
        </div>

        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onMoveUp}
            disabled={index === 0}
            className="size-8 p-0 rounded-lg text-muted-foreground hover:text-foreground disabled:opacity-30"
            title="Đẩy lên trước"
          >
            <ChevronUp className="size-4.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onMoveDown}
            disabled={index === total - 1}
            className="size-8 p-0 rounded-lg text-muted-foreground hover:text-foreground disabled:opacity-30"
            title="Đẩy xuống sau"
          >
            <ChevronDown className="size-4.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onDelete}
            className="size-8 p-0 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            title="Xóa câu"
          >
            <Trash2 className="size-4.5" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="space-y-1.5">
          <label className="text-sm md:text-base font-semibold text-foreground/85">
            Tiếng Việt (Câu hỏi mẫu) <span className="text-destructive">*</span>
          </label>
          <Textarea
            placeholder="Nhập câu tiếng Việt mà học viên cần dịch..."
            value={sentence.vietnameseText}
            onChange={(e) => onChange({ ...sentence, vietnameseText: e.target.value })}
            rows={2}
            className="text-sm! md:text-base! min-h-[72px] bg-background/50 rounded-xl leading-relaxed resize-y"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm md:text-base font-semibold text-foreground/85">
            Tiếng Anh (Đáp án chuẩn) <span className="text-destructive">*</span>
          </label>
          <Textarea
            placeholder="Nhập bản dịch tiếng Anh chuẩn xác..."
            value={sentence.englishText}
            onChange={(e) => onChange({ ...sentence, englishText: e.target.value })}
            rows={2}
            className="text-sm! md:text-base! min-h-[72px] bg-background/50 rounded-xl leading-relaxed resize-y"
            required
          />
        </div>
      </div>

      <div className="space-y-2.5 pt-1.5 border-t border-border/40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <label className="text-sm md:text-base font-semibold text-foreground/85">
              Các đáp án đúng khác
            </label>
            {altAnswers.length > 0 && (
              <Badge variant="secondary" className="px-2 py-0.5 text-xs rounded-full font-semibold">
                {altAnswers.length}
              </Badge>
            )}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleAddAlternative}
            className="h-8 text-sm px-2.5 gap-1.5 text-primary hover:text-primary hover:bg-primary/10 rounded-lg font-medium"
          >
            <Plus className="size-4" />
            <span>Thêm đáp án khác</span>
          </Button>
        </div>

        {altAnswers.length === 0 ? (
          <div className="py-2.5 px-3.5 rounded-xl border border-dashed border-border/70 bg-muted/20 flex items-center justify-between text-sm md:text-base text-muted-foreground">
            <span>Chưa có đáp án đúng thay thế nào cho câu này.</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddAlternative}
              className="h-8 text-sm px-3 gap-1.5 rounded-lg hover:text-primary hover:border-primary/40"
            >
              <Plus className="size-4" />
              <span>Thêm đáp án</span>
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            {altAnswers.map((alt, altIndex) => (
              <div key={altIndex} className="flex items-start gap-2">
                <div className="relative flex-1">
                  <Textarea
                    placeholder={`Đáp án thay thế #${altIndex + 1} (Ví dụ: It is vital to protect the environment)...`}
                    value={alt}
                    onChange={(e) => handleUpdateAlternative(altIndex, e.target.value)}
                    rows={2}
                    className="text-sm! md:text-base! min-h-[56px] bg-background/50 rounded-xl leading-relaxed resize-y pr-10"
                  />
                  <span className="absolute top-2.5 right-3 text-xs text-muted-foreground/60 select-none font-mono">
                    #{altIndex + 1}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteAlternative(altIndex)}
                  className="size-9 p-0 mt-1 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0"
                  title="Xóa đáp án này"
                >
                  <Trash2 className="size-4.5" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-1.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setIsHintModalOpen(true)}
          className="h-9 gap-2 text-sm rounded-xl font-medium text-foreground hover:bg-muted"
        >
          <Sparkles className="size-4 text-primary" />
          <span>Gợi ý học tập</span>
          {totalHints > 0 && (
            <Badge variant="secondary" className="px-2 py-0.5 text-xs ml-0.5 rounded-full font-bold">
              {totalHints}
            </Badge>
          )}
        </Button>

        <span className="text-xs sm:text-sm text-muted-foreground italic">
          {sentence.vocabularyHints?.length || 0} từ vựng, {sentence.grammarHints?.length || 0} ngữ pháp
        </span>
      </div>

      <HintEditorModal
        open={isHintModalOpen}
        onOpenChange={setIsHintModalOpen}
        sentenceIndex={sentence.orderIndex}
        initialVocabHints={sentence.vocabularyHints || []}
        initialGrammarHints={sentence.grammarHints || []}
        onSave={handleSaveHints}
      />
    </div>
  );
}
