"use client";

import { useState } from "react";
import { Plus, BookmarkCheck, FileJson } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VocabularyItem } from "@/types/vocabulary";
import { speakWord } from "@/lib/speech";
import { createEmptyVocabularyItem } from "@/lib/context-article-helpers";
import { useVocabularyAudio } from "@/hooks/useVocabularyAudio";
import { AdminEmptyState } from "@/components/admin/AdminEmptyState";
import { VocabularyCard } from "./VocabularyCard";
import { VocabularyJsonImportModal } from "./VocabularyJsonImportModal";
import { VocabulariesEditorHeader } from "./VocabulariesEditorHeader";
import { toast } from "sonner";

interface VocabulariesEditorStepProps {
  vocabularyList: VocabularyItem[];
  onChange: (vocabularyList: VocabularyItem[]) => void;
}

export function VocabulariesEditorStep({
  vocabularyList,
  onChange,
}: VocabulariesEditorStepProps) {
  const [playingWordId, setPlayingWordId] = useState<string | null>(null);
  const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);
  const [hasCopiedExport, setHasCopiedExport] = useState(false);

  const {
    activePlayerVocabId,
    generatingVocabId,
    isGeneratingBulkAudio,
    bulkProgressText,
    totalExampleSentences,
    audioCount,
    handleTogglePlayer,
    handleGenerateSingleAudio,
    handleRemoveAudio,
    handleBulkGenerateAudio,
  } = useVocabularyAudio(vocabularyList, onChange);

  const handleAddWord = () => {
    onChange([...vocabularyList, createEmptyVocabularyItem(vocabularyList.length)]);
  };

  const handleFieldChange = <K extends keyof VocabularyItem>(
    index: number,
    field: K,
    value: VocabularyItem[K]
  ) => {
    const updated = [...vocabularyList];
    updated[index] = { ...updated[index], [field]: value };
    onChange(updated);
  };

  const handlePlayWord = (id: string, word: string) => {
    if (!word.trim()) return;
    setPlayingWordId(id);
    speakWord(word).finally(() => setPlayingWordId(null));
  };

  const handleExportJson = () => {
    if (vocabularyList.length === 0) {
      toast.warning("Chưa có từ vựng nào để xuất JSON");
      return;
    }
    const cleanList = vocabularyList.map((item) => {
      const copy = { ...item };
      delete (copy as Partial<VocabularyItem>).id;
      return copy;
    });
    navigator.clipboard.writeText(JSON.stringify(cleanList, null, 2));
    setHasCopiedExport(true);
    toast.success(`Đã sao chép ${cleanList.length} từ vựng dạng JSON vào bộ nhớ tạm!`);
    setTimeout(() => setHasCopiedExport(false), 2000);
  };

  const handleApplyJsonImport = (items: VocabularyItem[], mode: "replace" | "append") => {
    if (mode === "replace") {
      onChange(items);
      toast.success(`Đã thay thế và nạp thành công ${items.length} từ vựng từ JSON!`);
    } else {
      const existingKeys = new Set(
        vocabularyList.map(
          (v) => `${v.word.trim().toLowerCase()}::${(v.partOfSpeech || "").toLowerCase()}::${(v.cefrLevel || "").toLowerCase()}`
        )
      );
      const newItems = items.filter(
        (item) => !existingKeys.has(`${item.word.trim().toLowerCase()}::${(item.partOfSpeech || "").toLowerCase()}::${(item.cefrLevel || "").toLowerCase()}`)
      );
      const skippedCount = items.length - newItems.length;

      onChange([...vocabularyList, ...newItems]);
      if (skippedCount > 0) {
        toast.success(`Đã bổ sung ${newItems.length} từ mới (bỏ qua ${skippedCount} từ đã trùng word, từ loại và level)!`);
      } else {
        toast.success(`Đã bổ sung thêm ${newItems.length} từ vựng mới từ JSON!`);
      }
    }
  };

  return (
    <div className="space-y-6">
      <VocabulariesEditorHeader
        count={vocabularyList.length}
        audioCount={audioCount}
        totalExampleSentences={totalExampleSentences}
        isGeneratingBulkAudio={isGeneratingBulkAudio}
        bulkProgressText={bulkProgressText}
        hasCopiedExport={hasCopiedExport}
        onOpenJsonModal={() => setIsJsonModalOpen(true)}
        onExportJson={handleExportJson}
        onBulkGenerateAudio={handleBulkGenerateAudio}
        onAddWord={handleAddWord}
      />

      {vocabularyList.length === 0 ? (
        <AdminEmptyState
          icon={BookmarkCheck}
          title="Chưa có từ vựng mục tiêu nào"
          description="Bạn có thể dùng tính năng &ldquo;Nhập JSON&rdquo; để dán toàn bộ danh sách từ vựng cùng lúc từ AI, hoặc bấm &ldquo;Thêm từ mới&rdquo; để nhập thủ công."
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsJsonModalOpen(true)}
            className="h-10 px-4 rounded-xl gap-2 cursor-pointer text-sm font-semibold text-primary border-primary/30 hover:bg-primary/10 shadow-xs"
          >
            <FileJson className="size-4" />
            <span>Nhập nhanh bằng JSON</span>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleAddWord}
            className="h-10 px-4 rounded-xl gap-2 cursor-pointer text-sm font-semibold bg-primary text-primary-foreground shadow-xs"
          >
            <Plus className="size-4" />
            <span>Thêm từ đầu tiên</span>
          </Button>
        </AdminEmptyState>
      ) : (
        <div className="space-y-5">
          {vocabularyList.map((item, idx) => (
            <VocabularyCard
              key={item.id || idx}
              item={item}
              index={idx}
              canRemove={vocabularyList.length > 1}
              isPlaying={playingWordId === item.id}
              isPlayerOpen={activePlayerVocabId === item.id}
              isGeneratingAudio={generatingVocabId === item.id}
              onPlayAudio={() => handlePlayWord(item.id, item.word)}
              onTogglePlayer={() => handleTogglePlayer(item.id)}
              onGenerateAudio={() => handleGenerateSingleAudio(idx)}
              onRemoveAudio={() => handleRemoveAudio(idx)}
              onRemove={() => onChange(vocabularyList.filter((_, i) => i !== idx))}
              onFieldChange={(field, val) => handleFieldChange(idx, field, val)}
            />
          ))}
        </div>
      )}

      <VocabularyJsonImportModal
        isOpen={isJsonModalOpen}
        onOpenChange={setIsJsonModalOpen}
        currentCount={vocabularyList.length}
        onApply={handleApplyJsonImport}
      />
    </div>
  );
}
