"use client";

import { useState, useMemo, useCallback } from "react";
import { BookOpen, Plus, FileJson, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminEmptyState } from "@/components/admin/AdminEmptyState";
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";
import { PaginationControl } from "@/components/common/PaginationControl";
import { DeckWordDto, DeckViewMode } from "@/types/deck";
import {
  VocabularyDto,
  CreateVocabularyPayload,
  CefrLevel,
  PartOfSpeech,
} from "@/types/context-article";
import { DetailToolbar } from "./DetailToolbar";
import { DetailTable } from "./DetailTable";
import { DeckWordCard } from "./DeckWordCard";
import { WordModal } from "@/components/decks/dialogs/WordModal";
import { ImportJsonVocabModal } from "@/components/decks/dialogs/ImportJsonVocabModal";
import { WordDetailDialog } from "./WordDetailDialog";

const PAGE_SIZE = 9;

interface WordListSectionProps {
  deckTitle: string;
  words: DeckWordDto[];
  isSavingWord?: boolean;
  isReordering?: boolean;
  onAddWord: (payload: CreateVocabularyPayload) => Promise<unknown>;
  onAddBulkWords: (payloads: CreateVocabularyPayload[]) => Promise<unknown>;
  onUpdateWord: (vocabId: string, payload: CreateVocabularyPayload) => Promise<unknown>;
  onRemoveWord: (vocabId: string) => Promise<unknown>;
  onReorderWord?: (vocabId: string, direction: "up" | "down") => void;
  playingWordId?: string | null;
  generatingVocabIds?: Record<string, boolean>;
  isGeneratingBulkAudio?: boolean;
  onCancelBulkAudio?: () => void;
  isCancellingBulkAudio?: boolean;
  totalExampleSentences?: number;
  audioCount?: number;
  onPlayExampleAudio?: (word: VocabularyDto) => void;
  onGenerateAudio?: (vocabId: string) => void;
  onBulkGenerateAudio?: () => void;
}

export function WordListSection({
  deckTitle,
  words,
  isSavingWord = false,
  isReordering = false,
  onAddWord,
  onAddBulkWords,
  onUpdateWord,
  onRemoveWord,
  onReorderWord,
  playingWordId = null,
  generatingVocabIds = {},
  isGeneratingBulkAudio = false,
  onCancelBulkAudio,
  isCancellingBulkAudio = false,
  totalExampleSentences = 0,
  audioCount = 0,
  onPlayExampleAudio,
  onGenerateAudio,
  onBulkGenerateAudio,
}: WordListSectionProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCefr, setSelectedCefr] = useState<CefrLevel | "all">("all");
  const [selectedPartOfSpeech, setSelectedPartOfSpeech] = useState<PartOfSpeech | "all">("all");
  const [viewMode, setViewMode] = useState<DeckViewMode>(DeckViewMode.Grid);
  const [page, setPage] = useState(1);

  const [isCreateWordOpen, setIsCreateWordOpen] = useState(false);
  const [isImportJsonOpen, setIsImportJsonOpen] = useState(false);
  const [editingWord, setEditingWord] = useState<VocabularyDto | null>(null);
  const [detailWord, setDetailWord] = useState<VocabularyDto | null>(null);
  const [removingWord, setRemovingWord] = useState<VocabularyDto | null>(null);

  const filteredWords = useMemo(() => {
    return words.filter((w) => {
      const matchSearch =
        !searchTerm.trim() ||
        w.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.vietnameseMeaning.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCefr = selectedCefr === "all" || w.cefrLevel === selectedCefr;
      const matchPos = selectedPartOfSpeech === "all" || w.partOfSpeech === selectedPartOfSpeech;
      return matchSearch && matchCefr && matchPos;
    });
  }, [words, searchTerm, selectedCefr, selectedPartOfSpeech]);

  const totalPages = Math.ceil(filteredWords.length / PAGE_SIZE) || 1;
  const startIndex = (page - 1) * PAGE_SIZE;
  const paginatedWords = useMemo(() => {
    return filteredWords.slice(startIndex, page * PAGE_SIZE);
  }, [filteredWords, startIndex, page]);

  const handleSearchChange = useCallback((val: string) => { setPage(1); setSearchTerm(val); }, []);
  const handleCefrChange = useCallback((val: CefrLevel | "all") => { setPage(1); setSelectedCefr(val); }, []);
  const handlePartOfSpeechChange = useCallback((val: PartOfSpeech | "all") => { setPage(1); setSelectedPartOfSpeech(val); }, []);
  const handleResetFilters = useCallback(() => { setSearchTerm(""); setSelectedCefr("all"); setSelectedPartOfSpeech("all"); setPage(1); }, []);

  const handleSaveWord = async (payload: CreateVocabularyPayload) => {
    if (editingWord) {
      await onUpdateWord(editingWord.id, payload);
    } else {
      const added = (await onAddWord(payload)) as { id?: string } | undefined;
      if (added?.id && payload.example?.trim()) {
        onGenerateAudio?.(added.id);
      }
    }
    setIsCreateWordOpen(false);
    setEditingWord(null);
  };

  const handleSaveBulk = async (items: CreateVocabularyPayload[]) => {
    await onAddBulkWords(items.map((i) => ({ ...i, collocations: i.collocations || [] })));
    setIsImportJsonOpen(false);
  };

  const handleConfirmRemove = async () => {
    if (removingWord) { await onRemoveWord(removingWord.id); setRemovingWord(null); }
  };

  return (
    <div className="space-y-4">
      <DetailToolbar
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        selectedCefr={selectedCefr}
        onCefrChange={handleCefrChange}
        selectedPartOfSpeech={selectedPartOfSpeech}
        onPartOfSpeechChange={handlePartOfSpeechChange}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onReset={handleResetFilters}
        totalCount={filteredWords.length}
        onOpenCreateWord={() => setIsCreateWordOpen(true)}
        onOpenImportJson={() => setIsImportJsonOpen(true)}
        audioCount={audioCount}
        totalExampleSentences={totalExampleSentences}
        isGeneratingBulkAudio={isGeneratingBulkAudio}
        onBulkGenerateAudio={onBulkGenerateAudio}
        onCancelBulkAudio={onCancelBulkAudio}
        isCancellingBulkAudio={isCancellingBulkAudio}
      />

      {filteredWords.length === 0 ? (
        <AdminEmptyState
          icon={BookOpen}
          title={
            searchTerm || selectedCefr !== "all" || selectedPartOfSpeech !== "all"
              ? "Không tìm thấy từ vựng nào"
              : "Bộ từ vựng này chưa có từ nào"
          }
          description={
            searchTerm || selectedCefr !== "all" || selectedPartOfSpeech !== "all"
              ? "Không có từ vựng nào khớp với bộ lọc hiện tại. Thử chọn tiêu chí khác hoặc xóa bộ lọc."
              : "Hãy thêm từ vựng mới hoặc nhập danh sách JSON để bắt đầu xây dựng nội dung cho bộ thẻ này."
          }
        >
          {searchTerm || selectedCefr !== "all" || selectedPartOfSpeech !== "all" ? (
            <Button type="button" variant="outline" size="sm" onClick={handleResetFilters} className="rounded-xl gap-1.5 cursor-pointer">
              <RotateCcw className="size-3.5" />
              <span>Xóa bộ lọc</span>
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button type="button" onClick={() => setIsCreateWordOpen(true)} className="rounded-xl gap-1.5 cursor-pointer shadow-xs">
                <Plus className="size-4" />
                <span>Thêm từ vựng</span>
              </Button>
              <Button type="button" variant="outline" onClick={() => setIsImportJsonOpen(true)} className="rounded-xl gap-1.5 cursor-pointer">
                <FileJson className="size-4" />
                <span>Nhập JSON</span>
              </Button>
            </div>
          )}
        </AdminEmptyState>
      ) : viewMode === DeckViewMode.Grid ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedWords.map((word, idx) => (
            <DeckWordCard
              key={`${word.id}-${idx}`}
              word={word}
              index={startIndex + idx}
              totalCount={words.length}
              isReordering={isReordering}
              onReorderWord={onReorderWord}
              onViewDetail={setDetailWord}
              onEditWord={setEditingWord}
              onRemoveWord={setRemovingWord}
              isPlayingAudio={playingWordId === word.id}
              isGeneratingAudio={Boolean(generatingVocabIds?.[word.id])}
              onPlayExampleAudio={onPlayExampleAudio}
              onGenerateAudio={onGenerateAudio}
            />
          ))}
        </div>
      ) : (
        <DetailTable
          words={paginatedWords}
          startIndex={startIndex}
          totalCount={words.length}
          isReordering={isReordering}
          onReorderWord={onReorderWord}
          onViewDetail={setDetailWord}
          onEditWord={setEditingWord}
          onRemoveWord={setRemovingWord}
          onOpenCreateWord={() => setIsCreateWordOpen(true)}
          onOpenImportJson={() => setIsImportJsonOpen(true)}
          playingWordId={playingWordId}
          generatingVocabIds={generatingVocabIds}
          onPlayExampleAudio={onPlayExampleAudio}
          onGenerateAudio={onGenerateAudio}
        />
      )}

      {filteredWords.length > 0 && (
        <PaginationControl
          pageNumber={page}
          totalPages={totalPages}
          totalItems={filteredWords.length}
          itemName="từ vựng"
          onPageChange={setPage}
        />
      )}

      <WordModal isOpen={isCreateWordOpen || Boolean(editingWord)} onClose={() => { setIsCreateWordOpen(false); setEditingWord(null); }} vocabulary={editingWord} onSave={handleSaveWord} isSaving={isSavingWord} />
      <ImportJsonVocabModal isOpen={isImportJsonOpen} onClose={() => setIsImportJsonOpen(false)} decks={[]} isDeckFixed={true} onSaveBulk={handleSaveBulk} />
      <WordDetailDialog vocabulary={detailWord} isOpen={Boolean(detailWord)} onClose={() => setDetailWord(null)} onEdit={(w) => { setDetailWord(null); setEditingWord(w); }} />
      <DeleteConfirmDialog open={Boolean(removingWord)} onClose={() => setRemovingWord(null)} onConfirm={handleConfirmRemove} itemTitle={removingWord?.word} itemTypeLabel="từ vựng" description={`Bạn có chắc chắn muốn gỡ từ "${removingWord?.word}" khỏi bộ thẻ "${deckTitle}" không?`} />
    </div>
  );
}

