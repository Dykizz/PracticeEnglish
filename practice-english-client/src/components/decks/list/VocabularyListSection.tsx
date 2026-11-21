"use client";

import { useState, useMemo } from "react";
import { Search, Plus, FileJson, BookOpen, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PaginationControl } from "@/components/common/PaginationControl";
import { DeckDetailDto, DeckSummaryDto, DeckWordDto, SrsState } from "@/types/deck";
import { VocabularyDto, CreateVocabularyDto, UpdateVocabularyDto } from "@/types/vocabulary";
import { VocabularyItemCard } from "./VocabularyItemCard";
import { WordModal } from "@/components/decks/dialogs/WordModal";
import { ImportJsonVocabModal } from "@/components/decks/dialogs/ImportJsonVocabModal";
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";

export enum WordListFilter {
  All = "all",
  Due = "due",
  New = "new",
  Learning = "learning",
  Mastered = "mastered",
}

interface VocabularyListSectionProps {
  deck: DeckDetailDto | DeckSummaryDto;
  items?: DeckWordDto[];
  activeFilter: WordListFilter;
  onFilterChange: (filter: WordListFilter) => void;
  onAddWord?: (payload: CreateVocabularyDto) => void;
  onAddBulkWords?: (items: CreateVocabularyDto[]) => void;
  onEditWord?: (vocabId: string, payload: UpdateVocabularyDto) => void;
  onDeleteWord?: (vocabId: string) => void;
  onExportJson?: () => void;
}

const PAGE_SIZE = 9;
const TABS = [
  { key: WordListFilter.All, label: "Tất cả", active: "data-active:text-primary after:bg-primary", badge: "bg-muted text-muted-foreground" },
  { key: WordListFilter.Due, label: "Cần ôn", active: "data-active:text-rose-500 after:bg-rose-500", badge: "bg-rose-500/15 text-rose-500" },
  { key: WordListFilter.Learning, label: "Đang học", active: "data-active:text-sky-500 after:bg-sky-500", badge: "bg-sky-500/15 text-sky-500" },
  { key: WordListFilter.Mastered, label: "Đã thuộc", active: "data-active:text-violet-500 after:bg-violet-500", badge: "bg-violet-500/15 text-violet-500" },
  { key: WordListFilter.New, label: "Từ mới", active: "data-active:text-emerald-500 after:bg-emerald-500", badge: "bg-emerald-500/15 text-emerald-500" },
];

export function VocabularyListSection({
  deck,
  items,
  activeFilter,
  onFilterChange,
  onAddWord,
  onAddBulkWords,
  onEditWord,
  onDeleteWord,
  onExportJson,
}: VocabularyListSectionProps) {
  const isSystemDeck = Boolean(deck.isSystem);
  const wordItems = useMemo(() => items ?? ("words" in deck ? deck.words : []), [items, deck]);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [editingVocab, setEditingVocab] = useState<VocabularyDto | null>(null);
  const [deletingVocab, setDeletingVocab] = useState<VocabularyDto | null>(null);

  const counts = useMemo(() => {
    let due = 0, newWords = 0, learning = 0, mastered = 0;
    wordItems.forEach((item) => {
      if (item.isDue) due++;
      else if (item.state === SrsState.New) newWords++;
      else if (item.state === SrsState.Mastered) mastered++;
      else learning++;
    });
    return { all: wordItems.length, due, new: newWords, learning, mastered };
  }, [wordItems]);

  const filteredItems = useMemo(() => {
    return wordItems.filter((item) => {
      if (activeFilter === WordListFilter.Due && !item.isDue) return false;
      if (activeFilter === WordListFilter.New && item.state !== SrsState.New) return false;
      if (activeFilter === WordListFilter.Mastered && item.state !== SrsState.Mastered) return false;
      if (activeFilter === WordListFilter.Learning && (item.isDue || item.state === SrsState.New || item.state === SrsState.Mastered)) return false;
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase();
      return item.word.toLowerCase().includes(term) || item.vietnameseMeaning.toLowerCase().includes(term);
    });
  }, [wordItems, activeFilter, searchTerm]);

  const totalPages = Math.ceil(filteredItems.length / PAGE_SIZE) || 1;
  const paginatedItems = useMemo(() => {
    return filteredItems.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  }, [filteredItems, page]);

  const handleFilterChange = (filter: WordListFilter) => { setPage(1); onFilterChange(filter); };
  const handleSearchChange = (val: string) => { setPage(1); setSearchTerm(val); };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold tracking-tight text-foreground font-heading">
            Danh sách từ vựng & Tiến trình học
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {isSystemDeck
              ? "Bộ từ vựng chuẩn hóa của hệ thống (Chỉ đọc, không cho phép chỉnh sửa)"
              : "Quản lý toàn bộ kho từ vựng cá nhân và theo dõi chu kỳ lặp lại từng từ"}
          </p>
        </div>

        {isSystemDeck ? (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted/60 text-muted-foreground text-xs font-semibold border border-border/70 select-none">
              <Lock className="size-3.5" />
              <span>Bộ thẻ hệ thống (Chỉ đọc)</span>
            </div>
            {onExportJson && (
              <Button size="sm" variant="outline" onClick={onExportJson} className="gap-1.5 text-xs h-9 font-semibold rounded-xl border-border/80 hover:bg-muted cursor-pointer">
                <FileJson className="size-3.5 text-primary" />
                <span>Xuất JSON</span>
              </Button>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
            {onExportJson && (
              <Button size="sm" variant="outline" onClick={onExportJson} className="gap-1.5 text-xs h-9 font-semibold rounded-xl border-border/80 hover:bg-muted cursor-pointer">
                <FileJson className="size-3.5 text-sky-500" />
                <span>Xuất JSON</span>
              </Button>
            )}
            {onAddBulkWords && (
              <Button size="sm" variant="outline" onClick={() => setIsImportOpen(true)} className="gap-1.5 text-xs h-9 font-semibold rounded-xl border-border/80 cursor-pointer">
                <FileJson className="size-3.5 text-primary" />
                <span>Nhập JSON</span>
              </Button>
            )}
            {onAddWord && (
              <Button size="sm" onClick={() => setIsCreateOpen(true)} className="gap-1.5 text-xs h-9 font-semibold rounded-xl shadow-xs cursor-pointer">
                <Plus className="size-3.5" />
                <span>Thêm từ mới</span>
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 border-b border-border/70 pb-3">
        <div className="w-full lg:w-auto overflow-x-auto [scrollbar-width:none] min-w-0">
          <Tabs value={activeFilter} onValueChange={(val) => handleFilterChange(val as WordListFilter)}>
            <TabsList variant="line" className="w-max gap-1 flex-nowrap">
              {TABS.map((tab) => (
                <TabsTrigger
                  key={tab.key}
                  value={tab.key}
                  className={cn("shrink-0 whitespace-nowrap text-xs sm:text-sm font-medium py-1.5 px-3 data-active:font-bold cursor-pointer", tab.active)}
                >
                  <span>{tab.label}</span>
                  <span className={cn("ml-1.5 rounded-md px-1.5 py-0.2 text-[10px] font-bold", tab.badge)}>
                    {counts[tab.key]}
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <div className="relative w-full lg:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Tìm theo từ, nghĩa..."
            className="pl-9 h-9 text-xs rounded-xl bg-card/60"
          />
        </div>
      </div>

      {paginatedItems.length > 0 ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginatedItems.map((item) => (
              <VocabularyItemCard
                key={item.id}
                item={item}
                onEdit={onEditWord ? () => setEditingVocab(item) : undefined}
                onDelete={onDeleteWord ? () => setDeletingVocab(item) : undefined}
                isSystemDeck={isSystemDeck}
              />
            ))}
          </div>

          <PaginationControl
            pageNumber={page}
            totalPages={totalPages}
            totalItems={filteredItems.length}
            itemName="từ vựng"
            onPageChange={setPage}
          />
        </div>
      ) : (
        <div className="p-8 text-center rounded-3xl border border-dashed border-border/80 bg-muted/20">
          <BookOpen className="size-8 text-muted-foreground mx-auto mb-2 opacity-50" />
          <p className="text-sm font-medium text-foreground">Không tìm thấy từ vựng nào trong mục này</p>
          <p className="text-xs text-muted-foreground mt-1">Thử chọn bộ lọc khác để kiểm tra tiến trình học</p>
        </div>
      )}

      {!isSystemDeck && (
        <>
          {onAddWord && (
            <WordModal
              key={`create-${deck.id}`}
              isOpen={isCreateOpen}
              onClose={() => setIsCreateOpen(false)}
              decks={[deck]}
              defaultDeckId={deck.id}
              isDeckFixed={true}
              onSave={(data) => {
                onAddWord(data);
                setIsCreateOpen(false);
              }}
            />
          )}

          {onAddBulkWords && (
            <ImportJsonVocabModal
              key={`import-${deck.id}`}
              isOpen={isImportOpen}
              onClose={() => setIsImportOpen(false)}
              decks={[deck]}
              defaultDeckId={deck.id}
              isDeckFixed={true}
              onSaveBulk={(items) => {
                onAddBulkWords(items);
                setIsImportOpen(false);
              }}
            />
          )}

          {onEditWord && (
            <WordModal
              key={`edit-${editingVocab?.id || "none"}`}
              isOpen={Boolean(editingVocab)}
              onClose={() => setEditingVocab(null)}
              vocabulary={editingVocab}
              onSave={(data) => {
                if (editingVocab) {
                  onEditWord(editingVocab.id, data);
                }
                setEditingVocab(null);
              }}
            />
          )}

          {onDeleteWord && (
            <DeleteConfirmDialog
              open={Boolean(deletingVocab)}
              onClose={() => setDeletingVocab(null)}
              onConfirm={() => {
                if (deletingVocab) {
                  onDeleteWord(deletingVocab.id);
                  setDeletingVocab(null);
                }
              }}
              itemTitle={deletingVocab?.word}
              itemTypeLabel="từ vựng"
              description={`Bạn có chắc muốn xóa từ "${deletingVocab?.word}" khỏi bộ thẻ này không? Tiến trình ôn tập của từ cũng sẽ bị xóa vĩnh viễn.`}
            />
          )}
        </>
      )}
    </div>
  );
}
