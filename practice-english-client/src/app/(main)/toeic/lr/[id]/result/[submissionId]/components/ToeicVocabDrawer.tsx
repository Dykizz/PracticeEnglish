"use client";

import { cn } from "@/lib/utils";

import { useState, useMemo } from "react";
import { ToeicVocabularyItemDto } from "@/types/toeic-dto";
import { CefrLevel, PartOfSpeech } from "@/types/vocabulary";
import { CreateVocabularyDto } from "@/types/deck";
import { SaveToDeckModal } from "@/components/decks/dialogs/SaveToDeckModal";
import { QuickAddWordToDeckModal } from "@/components/decks/dialogs/QuickAddWordToDeckModal";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BookMarked,
  Search,
  Sparkles,
  Check,
  Plus,
} from "lucide-react";

interface ToeicVocabDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  vocabularies: ToeicVocabularyItemDto[];
  onSavedIds: (vocabIds: string[]) => void;
  isVocabSaved: (vocabId: string) => boolean;
}

function toCreateVocabularyDto(vocab: ToeicVocabularyItemDto): CreateVocabularyDto {
  return {
    word: vocab.word,
    phonetic: vocab.phonetic || null,
    partOfSpeech: vocab.partOfSpeech || PartOfSpeech.Noun,
    cefrLevel: vocab.cefrLevel || CefrLevel.B1,
    vietnameseMeaning: vocab.vietnameseMeaning,
    englishDefinition: vocab.englishDefinition || null,
    example: vocab.exampleEn || null,
    exampleVi: vocab.exampleVi || null,
    collocations: vocab.collocations || [],
    mnemonic: vocab.mnemonic || null,
  };
}

export default function ToeicVocabDrawer({
  isOpen,
  onClose,
  vocabularies,
  onSavedIds,
  isVocabSaved,
}: ToeicVocabDrawerProps) {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [pendingSaveTarget, setPendingSaveTarget] = useState<{
    single?: ToeicVocabularyItemDto;
    bulk?: ToeicVocabularyItemDto[];
  } | null>(null);
  const [isCustomAddOpen, setIsCustomAddOpen] = useState(false);

  const uniqueVocabs = useMemo(() => {
    const map = new Map<string, ToeicVocabularyItemDto>();
    vocabularies.forEach((v) => {
      const key = v.word.toLowerCase();
      if (!map.has(key)) {
        map.set(key, v);
      }
    });
    return Array.from(map.values());
  }, [vocabularies]);

  const filteredVocabs = useMemo(() => {
    if (!searchQuery.trim()) return uniqueVocabs;
    const q = searchQuery.toLowerCase();
    return uniqueVocabs.filter(
      (v) =>
        v.word.toLowerCase().includes(q) ||
        v.vietnameseMeaning.toLowerCase().includes(q)
    );
  }, [uniqueVocabs, searchQuery]);

  const handleSaveSuccess = () => {
    if (!pendingSaveTarget) return;
    if (pendingSaveTarget.single) {
      onSavedIds([pendingSaveTarget.single.id]);
    } else if (pendingSaveTarget.bulk) {
      onSavedIds(pendingSaveTarget.bulk.map((v) => v.id));
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col rounded-3xl p-6 sm:p-7 select-none">
          <DialogHeader className="space-y-2 shrink-0">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <div className="size-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <BookMarked className="size-5" />
                </div>
                <div>
                  <DialogTitle className="text-lg sm:text-xl font-bold text-foreground">
                    Sổ từ vựng trọng tâm bài thi
                  </DialogTitle>
                  <DialogDescription className="text-xs text-muted-foreground">
                    Tổng hợp {uniqueVocabs.length} từ vựng then chốt xuất hiện trong bài thi này.
                  </DialogDescription>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsCustomAddOpen(true)}
                  className="rounded-xl text-xs font-semibold cursor-pointer gap-1"
                >
                  <Plus className="size-3.5" />
                  <span>Tự thêm từ</span>
                </Button>

                <Button
                  size="sm"
                  disabled={uniqueVocabs.length === 0}
                  onClick={() => setPendingSaveTarget({ bulk: uniqueVocabs })}
                  className="rounded-xl text-xs font-semibold shadow-xs bg-primary text-primary-foreground cursor-pointer"
                >
                  <Sparkles className="size-3.5 mr-1.5" />
                  <span>Lưu tất cả vào Deck</span>
                </Button>
              </div>
            </div>

            <div className="relative mt-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm từ vựng hoặc nghĩa tiếng Việt..."
                className="pl-9 h-9 text-xs rounded-xl bg-muted/40"
              />
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto py-3 space-y-2.5 pr-1">
            {filteredVocabs.length === 0 ? (
              <div className="py-10 text-center text-xs text-muted-foreground">
                Không tìm thấy từ vựng phù hợp.
              </div>
            ) : (
              filteredVocabs.map((vocab) => {
                const saved = isVocabSaved(vocab.id);

                return (
                  <div
                    key={vocab.id}
                    className="p-3.5 rounded-2xl border border-border/80 bg-muted/20 hover:bg-muted/40 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-foreground">
                          {vocab.word}
                        </span>
                        {vocab.partOfSpeech && (
                          <span className="text-2xs text-muted-foreground font-mono">
                            ({vocab.partOfSpeech})
                          </span>
                        )}
                        {vocab.phonetic && (
                          <span className="text-2xs text-primary font-mono">
                            {vocab.phonetic}
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-muted-foreground leading-snug">
                        {vocab.vietnameseMeaning}
                      </p>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setPendingSaveTarget({ single: vocab })}
                      className={cn(
                        "h-8 px-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer",
                        saved
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25"
                          : "text-muted-foreground hover:text-primary hover:bg-primary/10"
                      )}
                    >
                      {saved ? (
                        <>
                          <Check className="size-3.5 mr-1 text-emerald-500" />
                          <span>Đã lưu</span>
                        </>
                      ) : (
                        <>
                          <Plus className="size-3.5 mr-1" />
                          <span>Lưu</span>
                        </>
                      )}
                    </Button>
                  </div>
                );
              })
            )}
          </div>

          <DialogFooter className="pt-3 border-t border-border/60 shrink-0">
            <Button variant="outline" onClick={onClose} className="rounded-xl w-full sm:w-auto cursor-pointer">
              Đóng
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <SaveToDeckModal
        isOpen={Boolean(pendingSaveTarget)}
        onClose={() => setPendingSaveTarget(null)}
        vocabulary={
          pendingSaveTarget?.single
            ? toCreateVocabularyDto(pendingSaveTarget.single)
            : null
        }
        vocabularies={pendingSaveTarget?.bulk?.map(toCreateVocabularyDto)}
        onSuccess={handleSaveSuccess}
      />

      <QuickAddWordToDeckModal
        isOpen={isCustomAddOpen}
        onClose={() => setIsCustomAddOpen(false)}
      />
    </>
  );
}

