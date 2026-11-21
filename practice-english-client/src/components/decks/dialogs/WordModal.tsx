"use client";

import { useState, useMemo } from "react";
import { Loader2, BookA, Bookmark } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { VocabularyDto, CreateVocabularyPayload, PartOfSpeech, CefrLevel } from "@/types/vocabulary";
import { DeckSummaryDto } from "@/types/deck";
import { PART_OF_SPEECH_MAP, CEFR_LEVEL_MAP } from "@/lib/vocabulary-json-helpers";
import { TagInput } from "@/components/decks/common/TagInput";

export interface WordModalProps {
  isOpen: boolean;
  onClose: () => void;
  vocabulary?: VocabularyDto | null;
  decks?: DeckSummaryDto[];
  defaultDeckId?: string;
  isDeckFixed?: boolean;
  onSave: (data: CreateVocabularyPayload, deckId?: string) => void | Promise<unknown>;
  isSaving?: boolean;
}

const DEFAULT_FORM: CreateVocabularyPayload = {
  word: "", phonetic: "", partOfSpeech: PartOfSpeech.Noun, cefrLevel: CefrLevel.B1,
  vietnameseMeaning: "", englishDefinition: "", example: "", exampleVi: "", collocations: [], mnemonic: "",
};

function toPayload(v?: VocabularyDto | null): CreateVocabularyPayload {
  if (!v) return DEFAULT_FORM;
  return {
    word: v.word, phonetic: v.phonetic || "", partOfSpeech: v.partOfSpeech, cefrLevel: v.cefrLevel,
    vietnameseMeaning: v.vietnameseMeaning, englishDefinition: v.englishDefinition || "",
    example: v.example || "", exampleVi: v.exampleVi || "", collocations: v.collocations || [], mnemonic: v.mnemonic || "",
  };
}

interface WordModalContentProps {
  vocabulary?: VocabularyDto | null;
  decks?: DeckSummaryDto[];
  defaultDeckId?: string;
  isDeckFixed?: boolean;
  onClose: () => void;
  onSave: (data: CreateVocabularyPayload, deckId?: string) => void | Promise<unknown>;
  isSaving?: boolean;
}

function WordModalContent({
  vocabulary,
  decks,
  defaultDeckId,
  isDeckFixed = false,
  onClose,
  onSave,
  isSaving = false,
}: WordModalContentProps) {
  const selectableDecks = useMemo(() => decks?.filter((d) => !d.isSystem) ?? [], [decks]);
  const [form, setForm] = useState<CreateVocabularyPayload>(() => toPayload(vocabulary));
  const [selectedDeckId, setSelectedDeckId] = useState(defaultDeckId || (selectableDecks[0]?.id ?? ""));
  const selectedDeck = useMemo(
    () => selectableDecks.find((d) => d.id === selectedDeckId),
    [selectableDecks, selectedDeckId]
  );

  const updateField = <K extends keyof CreateVocabularyPayload>(key: K, value: CreateVocabularyPayload[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.word.trim() || !form.vietnameseMeaning.trim() || isSaving) return;

    const targetDeckId = isDeckFixed ? defaultDeckId : (selectedDeckId || defaultDeckId);
    onSave({
      ...form,
      word: form.word.trim(),
      vietnameseMeaning: form.vietnameseMeaning.trim(),
    }, targetDeckId);
  };

  const isEditing = Boolean(vocabulary);
  const activeDeckTitle = isDeckFixed ? decks?.find((d) => d.id === defaultDeckId)?.title : undefined;
  const showDeckSelector = !isEditing && !isDeckFixed && selectableDecks.length > 1;

  return (
    <DialogContent className="sm:max-w-2xl max-h-[90dvh] overflow-y-auto rounded-2xl sm:rounded-3xl p-4 sm:p-6">
      <DialogHeader className="space-y-1.5 pr-6">
        <div className="flex items-center justify-between gap-2">
          <div className="size-9 sm:size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <BookA className="size-4.5 sm:size-5" />
          </div>
          {activeDeckTitle && (
            <Badge variant="secondary" className="gap-1.5 bg-primary/10 text-primary border border-primary/20 text-xs font-semibold py-1 px-2.5 rounded-lg max-w-[200px] sm:max-w-[240px]">
              <Bookmark className="size-3 shrink-0" />
              <span className="truncate">{activeDeckTitle}</span>
            </Badge>
          )}
        </div>
        <DialogTitle className="text-lg sm:text-xl font-bold font-heading">
          {isEditing ? `Chỉnh sửa: "${vocabulary?.word}"` : "Thêm Từ vựng Mới"}
        </DialogTitle>
        <p className="text-xs text-muted-foreground">
          {activeDeckTitle
            ? `Từ mới sẽ lưu vào bộ thẻ "${activeDeckTitle}"`
            : "Nhập thông tin từ vựng mới để thêm vào bộ thẻ của bạn."}
        </p>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="space-y-4 pt-2">
        {showDeckSelector && (
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Lưu vào bộ thẻ <span className="text-rose-500">*</span>
            </label>
            <Select value={selectedDeckId} onValueChange={(val) => val && setSelectedDeckId(val)}>
              <SelectTrigger className="rounded-xl text-xs h-9">
                <SelectValue placeholder="Chọn bộ thẻ...">
                  {() => selectedDeck?.title ?? "Chọn bộ thẻ..."}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {selectableDecks.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Thông tin từ vựng cơ bản */}
        <div className="space-y-3.5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Từ tiếng Anh <span className="text-rose-500">*</span>
            </label>
            <Input
              value={form.word}
              onChange={(e) => updateField("word", e.target.value)}
              placeholder="Ví dụ: resilience, meticulous..."
              className="rounded-xl text-sm font-semibold h-10"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Phiên âm IPA</label>
              <Input
                value={form.phonetic || ""}
                onChange={(e) => updateField("phonetic", e.target.value)}
                placeholder="/rɪˈzɪl.jəns/"
                className="rounded-xl font-mono text-xs h-9"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Cấp độ CEFR</label>
              <Select
                value={form.cefrLevel}
                onValueChange={(val) => val && updateField("cefrLevel", val as CefrLevel)}
              >
                <SelectTrigger className="rounded-xl text-xs h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {Object.values(CefrLevel).map((lvl) => (
                    <SelectItem key={lvl} value={lvl}>
                      {lvl} - {CEFR_LEVEL_MAP[lvl]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Từ loại</label>
              <Select
                items={PART_OF_SPEECH_MAP}
                value={form.partOfSpeech}
                onValueChange={(val) => val && updateField("partOfSpeech", val as PartOfSpeech)}
              >
                <SelectTrigger className="rounded-xl text-xs h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {Object.values(PartOfSpeech).map((pos) => (
                    <SelectItem key={pos} value={pos}>
                      {PART_OF_SPEECH_MAP[pos]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Nghĩa & ngữ cảnh sử dụng */}
        <div className="space-y-3.5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Nghĩa tiếng Việt <span className="text-rose-500">*</span>
            </label>
            <Input
              value={form.vietnameseMeaning}
              onChange={(e) => updateField("vietnameseMeaning", e.target.value)}
              placeholder="Khả năng phục hồi, kiên cường vượt qua khó khăn"
              className="rounded-xl text-xs h-9"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Định nghĩa tiếng Anh</label>
            <Input
              value={form.englishDefinition || ""}
              onChange={(e) => updateField("englishDefinition", e.target.value)}
              placeholder="The capacity to recover quickly from difficulties..."
              className="rounded-xl text-xs h-9"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Câu ví dụ (English)</label>
              <Textarea
                rows={2}
                value={form.example || ""}
                onChange={(e) => updateField("example", e.target.value)}
                placeholder="Emotional resilience is essential for handling workplace stress."
                className="rounded-xl text-xs resize-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Dịch ví dụ (Tiếng Việt)</label>
              <Textarea
                rows={2}
                value={form.exampleVi || ""}
                onChange={(e) => updateField("exampleVi", e.target.value)}
                placeholder="Sự kiên cường về mặt cảm xúc là điều tối quan trọng..."
                className="rounded-xl text-xs resize-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Mẹo ghi nhớ (Mnemonic)</label>
            <Input
              value={form.mnemonic || ""}
              onChange={(e) => updateField("mnemonic", e.target.value)}
              placeholder="Re (lặp lại) + silence (im lặng) -> kiên cường im lặng vượt qua sóng gió"
              className="rounded-xl text-xs h-9"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">Collocations đi kèm</label>
            <TagInput
              value={form.collocations || []}
              onChange={(tags) => updateField("collocations", tags)}
            />
          </div>
        </div>

        <DialogFooter className="mx-0 mb-0 px-0 pb-0 pt-3 bg-transparent border-t border-border/60 flex-row justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSaving} className="rounded-xl text-xs h-9 cursor-pointer">
            Hủy
          </Button>
          <Button
            type="submit"
            disabled={!form.word.trim() || !form.vietnameseMeaning.trim() || isSaving}
            className="rounded-xl text-xs h-9 font-semibold gap-1.5 cursor-pointer bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {isSaving && <Loader2 className="size-3.5 animate-spin" />}
            <span>{isEditing ? "Lưu thay đổi" : "Tạo từ vựng"}</span>
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

export function WordModal({
  isOpen,
  onClose,
  vocabulary,
  decks,
  defaultDeckId,
  isDeckFixed = false,
  onSave,
  isSaving = false,
}: WordModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      {isOpen && (
        <WordModalContent
          key={vocabulary?.id ?? "create-new"}
          vocabulary={vocabulary}
          decks={decks}
          defaultDeckId={defaultDeckId}
          isDeckFixed={isDeckFixed}
          onClose={onClose}
          onSave={onSave}
          isSaving={isSaving}
        />
      )}
    </Dialog>
  );
}
