"use client";

import { useState } from "react";
import {
  Trash2,
  CheckCircle2,
  Languages,
  Plus,
  ChevronDown,
  ChevronUp,
  BookA,
  Pencil,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArticleSentenceDto } from "@/types/article";
import { GrammarHint } from "@/types/practice";
import { VocabularyDto } from "@/types/vocabulary";
import {
  getCefrBadgeStyle,
  getPartOfSpeechLabel,
} from "@/lib/vocabulary-json-helpers";
import { cn } from "@/lib/utils";
import {
  SentenceAudioControls,
  SentenceAudioPlayerInline,
} from "@/components/common/SentenceAudioControls";
import { SentenceVocabEditorDialog } from "./SentenceVocabEditorDialog";

interface SentencePairItemProps {
  sentence: ArticleSentenceDto;
  index: number;
  globalNumber?: number;
  canRemove: boolean;
  isPlayerOpen: boolean;
  isGeneratingAudio?: boolean;
  onTogglePlayer: () => void;
  onGenerateAudio?: () => void;
  previewAudioUrl?: string | null;
  onChange: (field: "englishText" | "vietnameseText", value: string) => void;
  onVocabulariesChange?: (vocabularies: VocabularyDto[]) => void;
  onGrammarChange?: (hints: GrammarHint[]) => void;
  onRemove: () => void;
}

export function SentencePairItem({
  sentence,
  index,
  globalNumber,
  canRemove,
  isPlayerOpen,
  isGeneratingAudio = false,
  onTogglePlayer,
  onGenerateAudio,
  previewAudioUrl,
  onChange,
  onVocabulariesChange,
  onGrammarChange,
  onRemove,
}: SentencePairItemProps) {
  const englishText = sentence.englishText ?? "";
  const vietnameseText = sentence.vietnameseText ?? "";
  const effectiveAudioUrl = sentence.audioUrl || previewAudioUrl;
  const hasPersistedAudio = Boolean(sentence.audioUrl);

  const sentenceVocabs = sentence.vocabularies ?? [];
  const [vocabsExpandOverride, setVocabsExpandOverride] = useState<boolean | null>(null);
  const isVocabsOpen = vocabsExpandOverride ?? sentenceVocabs.length > 0;
  const [editingVocabIndex, setEditingVocabIndex] = useState<number | "new" | null>(null);

  const grammarHints = sentence.grammarHints ?? [];
  const [isGrammarOpen, setIsGrammarOpen] = useState(grammarHints.length > 0);

  const handleSaveSentenceVocab = (vocab: VocabularyDto) => {
    if (editingVocabIndex === "new") {
      onVocabulariesChange?.([...sentenceVocabs, vocab]);
      return;
    }
    if (typeof editingVocabIndex === "number") {
      const updated = sentenceVocabs.map((item, idx) =>
        idx === editingVocabIndex ? vocab : item
      );
      onVocabulariesChange?.(updated);
    }
  };

  const handleRemoveSentenceVocab = (vIdx: number) => {
    const updated = sentenceVocabs.filter((_, idx) => idx !== vIdx);
    onVocabulariesChange?.(updated);
  };

  const handleAddGrammarHint = () => {
    const updated = [...grammarHints, { pattern: "", usage: "" }];
    onGrammarChange?.(updated);
    if (!isGrammarOpen) setIsGrammarOpen(true);
  };

  const handleRemoveGrammarHint = (hIndex: number) => {
    const updated = grammarHints.filter((_, idx) => idx !== hIndex);
    onGrammarChange?.(updated);
  };

  const handleGrammarFieldChange = (
    hIndex: number,
    field: "pattern" | "usage",
    val: string
  ) => {
    const updated = [...grammarHints];
    updated[hIndex] = { ...updated[hIndex], [field]: val };
    onGrammarChange?.(updated);
  };

  const displayNumber = globalNumber ?? index + 1;

  return (
    <div className="p-4 sm:p-5 rounded-2xl border border-border/70 bg-card space-y-3 shadow-2xs transition-all hover:border-border group">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="h-6 px-2 rounded-md bg-primary/10 text-primary flex items-center justify-center text-xs sm:text-sm font-mono font-bold">
            Câu #{displayNumber}
          </span>
          <span className="text-xs sm:text-sm font-medium text-muted-foreground">
            Cặp câu song ngữ
          </span>
          {hasPersistedAudio ? (
            <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 text-xs font-semibold gap-1">
              <CheckCircle2 className="size-3" /> Đã có audio
            </Badge>
          ) : previewAudioUrl ? (
            <Badge variant="outline" className="text-xs font-semibold gap-1 text-primary border-primary/30">
              Nghe thử tạm
            </Badge>
          ) : null}
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          {/* Cụm nút điều khiển audio: Sinh audio / Nghe thử */}
          <SentenceAudioControls
            audioUrl={effectiveAudioUrl}
            isGenerating={isGeneratingAudio}
            isPlayerOpen={isPlayerOpen}
            onTogglePlayer={onTogglePlayer}
            onGenerateAudio={onGenerateAudio}
          />

          {/* Nút xóa câu (duy nhất 1 nút thùng rác, xóa câu đồng thời xóa audio) */}
          {canRemove && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onRemove}
              className="size-8.5 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer opacity-70 group-hover:opacity-100 transition-colors"
              title="Xóa cặp câu này"
            >
              <Trash2 className="size-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Thanh AudioPlayer inline kèm sóng âm (Waveform), mở khi Admin bấm 'Nghe thử' */}
      <SentenceAudioPlayerInline
        audioUrl={effectiveAudioUrl}
        isOpen={isPlayerOpen}
        onClose={onTogglePlayer}
      />

      {/* Câu tiếng Anh */}
      <div className="relative">
        <span className="absolute left-2.5 top-2.5 px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-bold tracking-wider select-none pointer-events-none">
          EN <span className="text-destructive">*</span>
        </span>
        <Textarea
          rows={1}
          value={englishText}
          onChange={(e) => onChange("englishText", e.target.value)}
          placeholder="Nhập câu tiếng Anh..."
          className="text-sm! md:text-base! font-medium rounded-xl leading-relaxed bg-background/50 min-h-[46px] field-sizing-content pl-13 pr-3 py-2.5 resize-y border-l-2 border-l-primary/50"
        />
      </div>

      {/* Câu dịch tiếng Việt */}
      <div className="relative">
        <span className="absolute left-2.5 top-2.5 px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold tracking-wider select-none pointer-events-none">
          VI <span className="text-destructive">*</span>
        </span>
        <Textarea
          rows={1}
          value={vietnameseText}
          onChange={(e) => onChange("vietnameseText", e.target.value)}
          placeholder="Nhập dòng phụ đề tiếng Việt..."
          className="text-sm! md:text-base! font-medium rounded-xl leading-relaxed bg-background/50 min-h-[46px] field-sizing-content pl-13 pr-3 py-2.5 resize-y border-l-2 border-l-emerald-500/50"
        />
      </div>

      {/* Từ vựng mục tiêu của câu (SSOT: ArticleSentence.Vocabularies) */}
      <div className="pt-2 border-t border-border/50 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setVocabsExpandOverride(!isVocabsOpen)}
            className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 cursor-pointer transition-colors"
          >
            <BookA className="size-3.5" />
            <span>Từ vựng trong câu ({sentenceVocabs.length})</span>
            {isVocabsOpen ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
          </button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setEditingVocabIndex("new")}
            className="h-6 px-2 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 rounded-lg gap-1 cursor-pointer"
          >
            <Plus className="size-3" />
            <span>Thêm từ vựng</span>
          </Button>
        </div>

        {isVocabsOpen && (
          <div className="space-y-2 pl-0.5">
            {sentenceVocabs.length === 0 ? (
              <p className="text-xs text-muted-foreground italic">
                Câu này chưa có từ vựng mục tiêu. Bấm &quot;Thêm từ vựng&quot; hoặc dùng Nhập JSON mảng 2 chiều ở Tab 3.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {sentenceVocabs.map((vocab, vIdx) => (
                  <div
                    key={vocab.id || `${vocab.word}-${vIdx}`}
                    className="inline-flex items-center bg-muted/50 hover:bg-muted/80 border border-border/70 hover:border-emerald-500/40 rounded-xl text-xs transition-colors max-w-full overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setEditingVocabIndex(vIdx)}
                      className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1.5 text-left cursor-pointer min-w-0"
                      title={`Nhấp để sửa "${vocab.word}": ${vocab.vietnameseMeaning}`}
                    >
                      <span className="font-bold text-foreground shrink-0">{vocab.word}</span>
                      {vocab.cefrLevel && (
                        <span
                          className={cn(
                            "px-1.5 py-0 text-[10px] font-bold rounded border shrink-0",
                            getCefrBadgeStyle(vocab.cefrLevel)
                          )}
                        >
                          {vocab.cefrLevel}
                        </span>
                      )}
                      <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium shrink-0">
                        ({getPartOfSpeechLabel(vocab.partOfSpeech)})
                      </span>
                      <span className="text-muted-foreground truncate max-w-[260px]">
                        : {vocab.vietnameseMeaning}
                      </span>
                      <Pencil className="size-3 text-muted-foreground/70 shrink-0 ml-0.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveSentenceVocab(vIdx)}
                      className="pr-2 pl-1 py-1.5 text-muted-foreground hover:text-destructive cursor-pointer shrink-0"
                      title="Xóa từ này khỏi câu"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Cấu trúc ngữ pháp câu sử dụng (Grammar Hints) */}
      <div className="pt-2 border-t border-border/50 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setIsGrammarOpen(!isGrammarOpen)}
            className="flex items-center gap-1.5 text-xs font-semibold text-purple-600 dark:text-purple-400 hover:text-purple-700 cursor-pointer transition-colors"
          >
            <Languages className="size-3.5" />
            <span>Ngữ pháp câu ({grammarHints.length})</span>
            {isGrammarOpen ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
          </button>

          {isGrammarOpen && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleAddGrammarHint}
              className="h-6 px-2 text-[11px] font-semibold text-purple-600 dark:text-purple-400 hover:bg-purple-500/10 rounded-lg gap-1 cursor-pointer"
            >
              <Plus className="size-3" />
              <span>Thêm ngữ pháp</span>
            </Button>
          )}
        </div>

        {isGrammarOpen && (
          <div className="space-y-2 pl-0.5">
            {grammarHints.length === 0 ? (
              <p className="text-xs text-muted-foreground italic">
                Chưa có cấu trúc ngữ pháp nào cho câu này. Bấm &quot;Thêm ngữ pháp&quot; để bổ sung.
              </p>
            ) : (
              grammarHints.map((hint, hIdx) => (
                <div key={`${hint.pattern}-${hIdx}`} className="flex items-center gap-2 bg-muted/40 p-2.5 rounded-xl border border-border/60">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
                    <Input
                      value={hint.pattern}
                      onChange={(e) => handleGrammarFieldChange(hIdx, "pattern", e.target.value)}
                      placeholder="Cấu trúc (e.g. I am writing to + V...)"
                      className="h-8 text-xs bg-background font-medium rounded-lg"
                    />
                    <Input
                      value={hint.usage}
                      onChange={(e) => handleGrammarFieldChange(hIdx, "usage", e.target.value)}
                      placeholder="Cách dùng / giải thích..."
                      className="h-8 text-xs bg-background rounded-lg"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveGrammarHint(hIdx)}
                    className="size-7.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg shrink-0 cursor-pointer"
                    title="Xóa điểm ngữ pháp này"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {editingVocabIndex !== null && (
        <SentenceVocabEditorDialog
          open={editingVocabIndex !== null}
          onOpenChange={(open) => {
            if (!open) setEditingVocabIndex(null);
          }}
          sentenceNumber={displayNumber}
          sentenceEnglishText={englishText}
          sentenceVietnameseText={vietnameseText}
          initialVocab={
            typeof editingVocabIndex === "number"
              ? sentenceVocabs[editingVocabIndex] ?? null
              : null
          }
          onSave={handleSaveSentenceVocab}
        />
      )}
    </div>
  );
}
