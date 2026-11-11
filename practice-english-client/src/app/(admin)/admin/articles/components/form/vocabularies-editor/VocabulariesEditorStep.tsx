"use client";

import { useState, useMemo } from "react";
import { Plus, BookmarkCheck, FileJson } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArticleParagraph, ArticleSentenceDto } from "@/types/article";
import { VocabularyItem, PartOfSpeech, CefrLevel } from "@/types/vocabulary";
import { speakWord } from "@/lib/speech";
import { generateClientUuid } from "@/lib/vocabulary-json-helpers";
import { useVocabularyAudioPreview } from "../../../hooks/useVocabularyAudioPreview";
import { AdminEmptyState } from "@/components/admin/AdminEmptyState";
import { VocabularyCard } from "./VocabularyCard";
import { VocabularyJsonImportModal } from "./VocabularyJsonImportModal";
import { VocabulariesEditorHeader } from "./VocabulariesEditorHeader";
import { toast } from "sonner";

function createEmptyVocabularyItem(sentence?: ArticleSentenceDto): VocabularyItem {
  return {
    id: generateClientUuid(),
    word: "",
    phonetic: "",
    partOfSpeech: PartOfSpeech.Noun,
    cefrLevel: CefrLevel.B1,
    vietnameseMeaning: "",
    englishDefinition: "",
    example: sentence?.englishText || "",
    exampleVi: sentence?.vietnameseText || "",
    collocations: [],
    mnemonic: "",
  };
}

interface VocabulariesEditorStepProps {
  paragraphs: ArticleParagraph[];
  onChangeParagraphs: (paragraphs: ArticleParagraph[]) => void;
}

export function VocabulariesEditorStep({
  paragraphs,
  onChangeParagraphs,
}: VocabulariesEditorStepProps) {
  const [playingWordId, setPlayingWordId] = useState<string | null>(null);
  const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);
  const [hasCopiedExport, setHasCopiedExport] = useState(false);
  const [targetSentenceIdx, setTargetSentenceIdx] = useState<number>(0);

  const flatSentenceMeta = useMemo(() => {
    const list: {
      pIndex: number;
      sIndex: number;
      globalNumber: number;
      sentence: ArticleSentenceDto;
    }[] = [];
    let counter = 1;
    paragraphs.forEach((p, pIndex) => {
      (p.sentences || []).forEach((s, sIndex) => {
        list.push({ pIndex, sIndex, globalNumber: counter++, sentence: s });
      });
    });
    return list;
  }, [paragraphs]);

  const vocabEntries = useMemo(() => {
    return flatSentenceMeta.flatMap(({ pIndex, sIndex, globalNumber, sentence }) =>
      (sentence.vocabularies || []).map((item, vIndex) => ({
        item,
        pIndex,
        sIndex,
        vIndex,
        globalSentenceNumber: globalNumber,
      }))
    );
  }, [flatSentenceMeta]);

  const derivedVocabularyList = useMemo(
    () => vocabEntries.map((e) => e.item),
    [vocabEntries]
  );

  // Đồng bộ các thay đổi (ví dụ gỡ audio) ngược vào đúng câu trong paragraphs
  const handleDerivedListSync = (nextList: VocabularyItem[]) => {
    if (nextList.length !== vocabEntries.length) return;
    const nextParagraphs = paragraphs.map((p) => ({
      ...p,
      sentences: (p.sentences || []).map((s) => ({
        ...s,
        vocabularies: [...(s.vocabularies || [])],
      })),
    }));

    vocabEntries.forEach((entry, flatIdx) => {
      const targetSent = nextParagraphs[entry.pIndex]?.sentences[entry.sIndex];
      if (targetSent?.vocabularies) {
        targetSent.vocabularies[entry.vIndex] = nextList[flatIdx];
      }
    });

    onChangeParagraphs(nextParagraphs);
  };

  const {
    activePlayerVocabId,
    generatingVocabId,
    previewAudioMap,
    totalExampleSentences,
    audioCount,
    handleTogglePlayer,
    handleGenerateSingleAudio,
    handleRemoveAudio,
  } = useVocabularyAudioPreview(derivedVocabularyList, handleDerivedListSync);

  const safeTargetIdx =
    flatSentenceMeta.length > 0
      ? Math.min(targetSentenceIdx, flatSentenceMeta.length - 1)
      : 0;

  const targetSentenceItems = useMemo(() => {
    const map: Record<string, string> = {};
    flatSentenceMeta.forEach((meta, idx) => {
      const preview = meta.sentence.englishText.trim();
      const snippet = preview.length > 26 ? `${preview.slice(0, 26)}...` : preview;
      map[String(idx)] = `Câu #${meta.globalNumber}${snippet ? `: ${snippet}` : ""}`;
    });
    return map;
  }, [flatSentenceMeta]);

  const handleAddWord = () => {
    if (flatSentenceMeta.length === 0) {
      toast.warning("Vui lòng nhập ít nhất 1 câu ở Tab 2 trước khi thêm từ vựng!");
      return;
    }
    const targetMeta = flatSentenceMeta[safeTargetIdx];
    const nextParagraphs = paragraphs.map((p, pIdx) => {
      if (pIdx !== targetMeta.pIndex) return p;
      return {
        ...p,
        sentences: p.sentences.map((s, sIdx) => {
          if (sIdx !== targetMeta.sIndex) return s;
          return {
            ...s,
            vocabularies: [
              ...(s.vocabularies || []),
              createEmptyVocabularyItem(s),
            ],
          };
        }),
      };
    });
    onChangeParagraphs(nextParagraphs);
    toast.success(`Đã thêm ô từ vựng mới vào Câu #${targetMeta.globalNumber}`);
  };

  const handleFieldChange = <K extends keyof VocabularyItem>(
    entryIdx: number,
    field: K,
    value: VocabularyItem[K]
  ) => {
    const entry = vocabEntries[entryIdx];
    if (!entry) return;

    const nextParagraphs = paragraphs.map((p, pIdx) => {
      if (pIdx !== entry.pIndex) return p;
      return {
        ...p,
        sentences: p.sentences.map((s, sIdx) => {
          if (sIdx !== entry.sIndex) return s;
          return {
            ...s,
            vocabularies: (s.vocabularies || []).map((v, vIdx) =>
              vIdx === entry.vIndex ? { ...v, [field]: value } : v
            ),
          };
        }),
      };
    });
    onChangeParagraphs(nextParagraphs);
  };

  const handleRemoveEntry = (entryIdx: number) => {
    const entry = vocabEntries[entryIdx];
    if (!entry) return;

    const nextParagraphs = paragraphs.map((p, pIdx) => {
      if (pIdx !== entry.pIndex) return p;
      return {
        ...p,
        sentences: p.sentences.map((s, sIdx) => {
          if (sIdx !== entry.sIndex) return s;
          return {
            ...s,
            vocabularies: (s.vocabularies || []).filter((_, vIdx) => vIdx !== entry.vIndex),
          };
        }),
      };
    });
    onChangeParagraphs(nextParagraphs);
  };

  const handlePlayWord = (id: string, word: string) => {
    if (!word.trim()) return;
    setPlayingWordId(id);
    speakWord(word).finally(() => setPlayingWordId(null));
  };

  const handleExportJson = () => {
    if (flatSentenceMeta.length === 0) {
      toast.warning("Chưa có câu nào để xuất JSON");
      return;
    }
    const matrixExport = flatSentenceMeta.map(({ sentence }) =>
      (sentence.vocabularies || []).map((item) => {
        const copy = { ...item };
        delete (copy as Partial<VocabularyItem>).id;
        return copy;
      })
    );
    navigator.clipboard.writeText(JSON.stringify(matrixExport, null, 2));
    setHasCopiedExport(true);
    toast.success(
      `Đã sao chép ma trận JSON (${matrixExport.length} câu, ${derivedVocabularyList.length} từ) vào bộ nhớ tạm!`
    );
    setTimeout(() => setHasCopiedExport(false), 2000);
  };

  const handleApplyJsonImport = (matrix: VocabularyItem[][], mode: "replace" | "append") => {
    let sentenceCursor = 0;
    let appliedWords = 0;
    let skippedDuplicates = 0;

    const nextParagraphs = paragraphs.map((p) => ({
      ...p,
      sentences: (p.sentences || []).map((s) => {
        const currentIdx = sentenceCursor++;
        if (currentIdx >= matrix.length) {
          return mode === "replace" ? { ...s, vocabularies: [] } : s;
        }

        const incoming = matrix[currentIdx].map((item) => ({
          ...item,
          example: item.example || s.englishText || "",
          exampleVi: item.exampleVi || s.vietnameseText || "",
        }));

        if (mode === "replace") {
          appliedWords += incoming.length;
          return { ...s, vocabularies: incoming };
        }

        const existing = s.vocabularies || [];
        const existingKeys = new Set(
          existing.map(
            (v) =>
              `${v.word.trim().toLowerCase()}::${(v.partOfSpeech || "").toLowerCase()}::${v.vietnameseMeaning.trim().toLowerCase()}`
          )
        );

        const toAdd = incoming.filter((item) => {
          const key = `${item.word.trim().toLowerCase()}::${(item.partOfSpeech || "").toLowerCase()}::${item.vietnameseMeaning.trim().toLowerCase()}`;
          if (existingKeys.has(key)) {
            skippedDuplicates++;
            return false;
          }
          existingKeys.add(key);
          return true;
        });

        appliedWords += toAdd.length;
        return { ...s, vocabularies: [...existing, ...toAdd] };
      }),
    }));

    onChangeParagraphs(nextParagraphs);

    if (skippedDuplicates > 0) {
      toast.success(
        `Đã bổ sung ${appliedWords} từ vựng theo từng câu (bỏ qua ${skippedDuplicates} từ trùng trong cùng câu)!`
      );
    } else {
      toast.success(
        `Đã nạp thành công ${appliedWords} từ vựng vào ${Math.min(matrix.length, flatSentenceMeta.length)} câu!`
      );
    }
  };

  return (
    <div className="space-y-6">
      <VocabulariesEditorHeader
        count={derivedVocabularyList.length}
        audioCount={audioCount}
        totalExampleSentences={totalExampleSentences}
        hasCopiedExport={hasCopiedExport}
        onOpenJsonModal={() => setIsJsonModalOpen(true)}
        onExportJson={handleExportJson}
        onAddWord={handleAddWord}
      />

      {flatSentenceMeta.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-muted/40 border border-border/60 text-xs sm:text-sm">
          <span className="text-muted-foreground font-medium">
            Toàn bộ từ vựng được liên kết trực tiếp với từng câu ở Tab 2 ({flatSentenceMeta.length} câu).
          </span>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-medium shrink-0">
              Câu đích khi thêm mới:
            </span>
            <Select
              items={targetSentenceItems}
              value={String(safeTargetIdx)}
              onValueChange={(val) => setTargetSentenceIdx(Number(val))}
            >
              <SelectTrigger className="h-8 w-52 text-xs bg-background rounded-lg">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {flatSentenceMeta.map((meta, idx) => (
                  <SelectItem key={meta.sentence.id || idx} value={String(idx)} className="text-xs">
                    Câu #{meta.globalNumber}: {meta.sentence.englishText.slice(0, 26)}...
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {vocabEntries.length === 0 ? (
        <AdminEmptyState
          icon={BookmarkCheck}
          title="Chưa có từ vựng mục tiêu nào"
          description="Dùng tính năng &ldquo;Nhập JSON&rdquo; với định dạng mảng 2 chiều [[], []] khớp theo từng câu, hoặc thêm trực tiếp trên từng câu ở Tab 2."
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsJsonModalOpen(true)}
            className="h-10 px-4 rounded-xl gap-2 cursor-pointer text-sm font-semibold text-primary border-primary/30 hover:bg-primary/10 shadow-xs"
          >
            <FileJson className="size-4" />
            <span>Nhập JSON mảng 2 chiều [[], []]</span>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleAddWord}
            className="h-10 px-4 rounded-xl gap-2 cursor-pointer text-sm font-semibold bg-primary text-primary-foreground shadow-xs"
          >
            <Plus className="size-4" />
            <span>Thêm từ vào Câu #{safeTargetIdx + 1}</span>
          </Button>
        </AdminEmptyState>
      ) : (
        <div className="space-y-5">
          {vocabEntries.map((entry, idx) => (
            <VocabularyCard
              key={entry.item.id || `${entry.pIndex}-${entry.sIndex}-${entry.vIndex}`}
              item={entry.item}
              index={idx}
              sentenceLabel={`Câu #${entry.globalSentenceNumber}`}
              canRemove={true}
              isPlaying={playingWordId === entry.item.id}
              isPlayerOpen={activePlayerVocabId === entry.item.id}
              isGeneratingAudio={generatingVocabId === entry.item.id}
              onPlayAudio={() => handlePlayWord(entry.item.id, entry.item.word)}
              onTogglePlayer={() => handleTogglePlayer(entry.item.id)}
              onGenerateAudio={() => handleGenerateSingleAudio(idx)}
              onRemoveAudio={() => handleRemoveAudio(idx)}
              previewAudioUrl={previewAudioMap[entry.item.id]}
              onRemove={() => handleRemoveEntry(idx)}
              onFieldChange={(field, val) => handleFieldChange(idx, field, val)}
            />
          ))}
        </div>
      )}

      <VocabularyJsonImportModal
        isOpen={isJsonModalOpen}
        onOpenChange={setIsJsonModalOpen}
        currentCount={derivedVocabularyList.length}
        totalSentences={flatSentenceMeta.length}
        onApply={handleApplyJsonImport}
      />
    </div>
  );
}
