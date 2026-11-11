"use client";

import { useState } from "react";
import { BookA } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CefrLevel, PartOfSpeech, VocabularyDto } from "@/types/vocabulary";
import {
  CEFR_LEVEL_MAP,
  generateClientUuid,
  PART_OF_SPEECH_MAP,
} from "@/lib/vocabulary-json-helpers";

const CEFR_SELECT_ITEMS = Object.fromEntries(
  (Object.entries(CEFR_LEVEL_MAP) as [CefrLevel, string][]).map(([lvl, label]) => [
    lvl,
    `${lvl} - ${label}`,
  ])
);

interface SentenceVocabEditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sentenceNumber: number;
  sentenceEnglishText: string;
  sentenceVietnameseText: string;
  initialVocab?: VocabularyDto | null;
  onSave: (vocab: VocabularyDto) => void;
}

export function SentenceVocabEditorDialog({
  open,
  onOpenChange,
  sentenceNumber,
  sentenceEnglishText,
  sentenceVietnameseText,
  initialVocab,
  onSave,
}: SentenceVocabEditorDialogProps) {
  const isEditing = Boolean(initialVocab);

  const [word, setWord] = useState(initialVocab?.word ?? "");
  const [phonetic, setPhonetic] = useState(initialVocab?.phonetic ?? "");
  const [partOfSpeech, setPartOfSpeech] = useState<PartOfSpeech>(
    initialVocab?.partOfSpeech ?? PartOfSpeech.Noun
  );
  const [cefrLevel, setCefrLevel] = useState<CefrLevel>(
    initialVocab?.cefrLevel ?? CefrLevel.B1
  );
  const [vietnameseMeaning, setVietnameseMeaning] = useState(
    initialVocab?.vietnameseMeaning ?? ""
  );
  const [englishDefinition, setEnglishDefinition] = useState(
    initialVocab?.englishDefinition ?? ""
  );
  const [example, setExample] = useState(
    initialVocab?.example ?? sentenceEnglishText ?? ""
  );
  const [exampleVi, setExampleVi] = useState(
    initialVocab?.exampleVi ?? sentenceVietnameseText ?? ""
  );
  const [collocationsRaw, setCollocationsRaw] = useState(
    (initialVocab?.collocations || []).join(", ")
  );
  const [mnemonic, setMnemonic] = useState(initialVocab?.mnemonic ?? "");

  const canSave = Boolean(word.trim() && vietnameseMeaning.trim());

  const handleSave = () => {
    if (!canSave) return;

    const collocations = collocationsRaw
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);

    onSave({
      id: initialVocab?.id || generateClientUuid(),
      word: word.trim(),
      phonetic: phonetic.trim() || null,
      partOfSpeech,
      cefrLevel,
      vietnameseMeaning: vietnameseMeaning.trim(),
      englishDefinition: englishDefinition.trim() || null,
      example: example.trim() || null,
      exampleVi: exampleVi.trim() || null,
      collocations,
      mnemonic: mnemonic.trim() || null,
      exampleAudioUrl: initialVocab?.exampleAudioUrl ?? initialVocab?.audioUrl ?? null,
      audioUrl: initialVocab?.audioUrl ?? initialVocab?.exampleAudioUrl ?? null,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col p-6 gap-4">
        <DialogHeader className="gap-1 border-b border-border/60 pb-3">
          <DialogTitle className="text-lg font-bold flex items-center gap-2">
            <BookA className="size-5 text-emerald-600 dark:text-emerald-400" />
            <span>
              {isEditing
                ? `Chỉnh sửa từ vựng — Câu ${sentenceNumber}`
                : `Thêm từ vựng mục tiêu — Câu ${sentenceNumber}`}
            </span>
          </DialogTitle>
          {sentenceEnglishText && (
            <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 italic">
              &ldquo;{sentenceEnglishText}&rdquo;
            </p>
          )}
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 ml-1">
            <div className="space-y-1.5">
              <label className="text-xs sm:text-sm font-semibold text-foreground/90 block">
                Từ vựng / Cụm từ <span className="text-destructive">*</span>
              </label>
              <Input
                value={word}
                onChange={(e) => setWord(e.target.value)}
                maxLength={100}
                required
                placeholder="vd: bustling"
                className="h-10 rounded-xl text-sm bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs sm:text-sm font-semibold text-foreground/90 block">
                Phiên âm IPA
              </label>
              <Input
                value={phonetic}
                onChange={(e) => setPhonetic(e.target.value)}
                maxLength={100}
                placeholder="vd: /ˈbʌs.lɪŋ/"
                className="h-10 rounded-xl text-sm font-mono bg-background"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs sm:text-sm font-semibold text-foreground/90 block">
                Từ loại
              </label>
              <Select
                items={PART_OF_SPEECH_MAP}
                value={partOfSpeech}
                onValueChange={(val) => val && setPartOfSpeech(val as PartOfSpeech)}
              >
                <SelectTrigger className="w-full h-10 rounded-xl text-sm bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.entries(PART_OF_SPEECH_MAP) as [PartOfSpeech, string][]).map(
                    ([val, label]) => (
                      <SelectItem key={val} value={val} className="text-sm">
                        {label}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs sm:text-sm font-semibold text-foreground/90 block">
                Cấp độ CEFR
              </label>
              <Select
                items={CEFR_SELECT_ITEMS}
                value={cefrLevel}
                onValueChange={(val) => val && setCefrLevel(val as CefrLevel)}
              >
                <SelectTrigger className="w-full h-10 rounded-xl text-sm bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.entries(CEFR_LEVEL_MAP) as [CefrLevel, string][]).map(
                    ([lvl, label]) => (
                      <SelectItem key={lvl} value={lvl} className="text-sm">
                        {lvl} - {label}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs sm:text-sm font-semibold text-foreground/90 block">
              Nghĩa tiếng Việt theo ngữ cảnh câu <span className="text-destructive">*</span>
            </label>
            <Input
              value={vietnameseMeaning}
              onChange={(e) => setVietnameseMeaning(e.target.value)}
              maxLength={300}
              required
              placeholder="vd: nhộn nhịp, hối hả, tấp nập"
              className="h-10 rounded-xl text-sm bg-background"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs sm:text-sm font-semibold text-foreground/90 block">
              Định nghĩa tiếng Anh
            </label>
            <Input
              value={englishDefinition}
              onChange={(e) => setEnglishDefinition(e.target.value)}
              placeholder="vd: full of busy activity, crowded and lively"
              className="h-10 rounded-xl text-sm bg-background"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs sm:text-sm font-semibold text-foreground/90 block">
                Câu ví dụ (Tiếng Anh)
              </label>
              <Textarea
                rows={2}
                value={example}
                onChange={(e) => setExample(e.target.value)}
                placeholder="Câu ví dụ tiếng Anh (mặc định theo câu hiện tại)"
                className="rounded-xl text-sm bg-background resize-y"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs sm:text-sm font-semibold text-foreground/90 block">
                Dịch câu ví dụ (Tiếng Việt)
              </label>
              <Textarea
                rows={2}
                value={exampleVi}
                onChange={(e) => setExampleVi(e.target.value)}
                placeholder="Dịch nghĩa câu ví dụ"
                className="rounded-xl text-sm bg-background resize-y"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs sm:text-sm font-semibold text-foreground/90 block">
                Collocations (cách nhau bởi dấu phẩy)
              </label>
              <Input
                value={collocationsRaw}
                onChange={(e) => setCollocationsRaw(e.target.value)}
                placeholder="vd: bustling streets, bustling city"
                className="h-10 rounded-xl text-sm bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs sm:text-sm font-semibold text-foreground/90 block">
                Mẹo ghi nhớ (Mnemonic)
              </label>
              <Input
                value={mnemonic}
                onChange={(e) => setMnemonic(e.target.value)}
                placeholder="Gợi ý liên tưởng nhanh..."
                className="h-10 rounded-xl text-sm bg-background"
              />
            </div>
          </div>
        </div>

        <DialogFooter className="border-t border-border/60 pt-3 gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="rounded-xl h-9 px-4 cursor-pointer"
          >
            Hủy
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={!canSave}
            className="rounded-xl h-9 px-4 cursor-pointer"
          >
            {isEditing ? "Cập nhật từ vựng" : "Thêm vào câu"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

