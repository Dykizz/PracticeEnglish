"use client";

import { memo } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CefrLevel, PartOfSpeech } from "@/types/toeic";
import { ToeicVocabularyItemDto } from "@/types/toeic-dto";

const PART_OF_SPEECH_OPTIONS: { value: PartOfSpeech; label: string }[] = [
  { value: PartOfSpeech.Noun, label: "Danh từ (Noun)" },
  { value: PartOfSpeech.Verb, label: "Động từ (Verb)" },
  { value: PartOfSpeech.Adjective, label: "Tính từ (Adjective)" },
  { value: PartOfSpeech.Adverb, label: "Trạng từ (Adverb)" },
  { value: PartOfSpeech.Phrase, label: "Cụm từ (Phrase)" },
  { value: PartOfSpeech.PhrasalVerb, label: "Cụm động từ (Phrasal Verb)" },
  { value: PartOfSpeech.Idiom, label: "Thành ngữ (Idiom)" },
  { value: PartOfSpeech.Preposition, label: "Giới từ (Preposition)" },
  { value: PartOfSpeech.Conjunction, label: "Liên từ (Conjunction)" },
];

const CEFR_LEVEL_OPTIONS: CefrLevel[] = [
  CefrLevel.A1,
  CefrLevel.A2,
  CefrLevel.B1,
  CefrLevel.B2,
  CefrLevel.C1,
  CefrLevel.C2,
];

interface GroupVocabularyEditorProps {
  vocabularies: ToeicVocabularyItemDto[];
  onChange: (next: ToeicVocabularyItemDto[]) => void;
}

export const GroupVocabularyEditor = memo(function GroupVocabularyEditor({
  vocabularies,
  onChange,
}: GroupVocabularyEditorProps) {
  const handleAdd = () => {
    const newItem: ToeicVocabularyItemDto = {
      id: `vocab-${Date.now()}-${vocabularies.length + 1}`,
      word: "",
      phonetic: "",
      partOfSpeech: PartOfSpeech.Noun,
      cefrLevel: CefrLevel.B1,
      vietnameseMeaning: "",
      exampleEn: "",
      exampleVi: "",
    };
    onChange([...vocabularies, newItem]);
  };

  const handleUpdate = (
    idx: number,
    updater: (v: ToeicVocabularyItemDto) => ToeicVocabularyItemDto
  ) => {
    onChange(vocabularies.map((v, i) => (i === idx ? updater(v) : v)));
  };

  const handleRemove = (idx: number) => {
    onChange(vocabularies.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-3 pt-2">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-base font-bold">
            Từ vựng nên học ({vocabularies.length})
          </h4>
          <p className="text-sm text-muted-foreground">
            Từ vựng trọng tâm của nhóm câu hỏi để học viên ôn tập và lưu vào bộ thẻ SRS.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAdd}
          className="h-9 rounded-xl text-sm gap-1.5 cursor-pointer"
        >
          <Plus className="size-4" />
          <span>Thêm từ vựng</span>
        </Button>
      </div>

      {vocabularies.length > 0 && (
        <div className="space-y-2.5">
          {vocabularies.map((vocab, idx) => (
            <div
              key={vocab.id || idx}
              className="rounded-xl border border-border/70 bg-muted/20 p-3 space-y-2.5"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                <Input
                  value={vocab.word}
                  onChange={(e) =>
                    handleUpdate(idx, (v) => ({ ...v, word: e.target.value }))
                  }
                  placeholder="Từ vựng (VD: compliance)"
                  className="md:col-span-3 h-9 rounded-xl text-sm font-medium"
                />
                <Input
                  value={vocab.phonetic ?? ""}
                  onChange={(e) =>
                    handleUpdate(idx, (v) => ({ ...v, phonetic: e.target.value }))
                  }
                  placeholder="Phiên âm (/kəmˈplaɪ.əns/)"
                  className="md:col-span-2 h-9 rounded-xl text-sm"
                />
                <div className="md:col-span-2">
                  <Select
                    value={vocab.partOfSpeech}
                    onValueChange={(val) =>
                      handleUpdate(idx, (v) => ({
                        ...v,
                        partOfSpeech: val as PartOfSpeech,
                      }))
                    }
                  >
                    <SelectTrigger className="h-9 rounded-xl text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PART_OF_SPEECH_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-1">
                  <Select
                    value={vocab.cefrLevel}
                    onValueChange={(val) =>
                      handleUpdate(idx, (v) => ({
                        ...v,
                        cefrLevel: val as CefrLevel,
                      }))
                    }
                  >
                    <SelectTrigger className="h-9 rounded-xl text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CEFR_LEVEL_OPTIONS.map((lvl) => (
                        <SelectItem key={lvl} value={lvl}>
                          {lvl}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Input
                  value={vocab.vietnameseMeaning}
                  onChange={(e) =>
                    handleUpdate(idx, (v) => ({
                      ...v,
                      vietnameseMeaning: e.target.value,
                    }))
                  }
                  placeholder="Nghĩa tiếng Việt (VD: sự tuân thủ)"
                  className="md:col-span-3 h-9 rounded-xl text-sm"
                />
                <div className="md:col-span-1 flex justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemove(idx)}
                    className="size-9 text-muted-foreground hover:text-destructive cursor-pointer"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <Input
                  value={vocab.exampleEn ?? ""}
                  onChange={(e) =>
                    handleUpdate(idx, (v) => ({ ...v, exampleEn: e.target.value }))
                  }
                  placeholder="Câu ví dụ tiếng Anh (tùy chọn)"
                  className="h-9 rounded-xl text-sm"
                />
                <Input
                  value={vocab.exampleVi ?? ""}
                  onChange={(e) =>
                    handleUpdate(idx, (v) => ({ ...v, exampleVi: e.target.value }))
                  }
                  placeholder="Dịch ví dụ tiếng Việt (tùy chọn)"
                  className="h-9 rounded-xl text-sm"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

