"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { VocabularyItem } from "@/types/vocabulary";
import { Search, Sparkles, Plus, BookmarkPlus } from "lucide-react";
import { speakWord } from "@/lib/speech";
import { Button } from "@/components/ui/button";
import { SaveToDeckModal } from "@/components/decks/dialogs/SaveToDeckModal";
import { cn } from "@/lib/utils";
import { SidebarVocabularyCard } from "./SidebarVocabularyCard";

interface VocabularySidebarProps {
  vocabularyList: VocabularyItem[];
  activeVocabId: string | null;
  onSelectVocab: (id: string) => void;
  onOpenAddCustomWord?: () => void;
  className?: string;
}

export function VocabularySidebar({
  vocabularyList,
  activeVocabId,
  onSelectVocab,
  onOpenAddCustomWord,
  className,
}: VocabularySidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [playingWordId, setPlayingWordId] = useState<string | null>(null);
  const [isBulkSaveOpen, setIsBulkSaveOpen] = useState(false);

  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Tự động cuộn đến thẻ từ vựng tương ứng khi người dùng chọn từ trong bài đọc
  useEffect(() => {
    if (activeVocabId && cardRefs.current[activeVocabId]) {
      cardRefs.current[activeVocabId]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [activeVocabId]);

  const handlePlayWord = (e: React.MouseEvent, word: string, id: string) => {
    e.stopPropagation();
    setPlayingWordId(id);
    speakWord(word).finally(() => {
      setPlayingWordId(null);
    });
  };

  const totalWords = vocabularyList.length;

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return vocabularyList;
    const q = searchQuery.toLowerCase();
    return vocabularyList.filter(
      (item) =>
        item.word.toLowerCase().includes(q) ||
        item.vietnameseMeaning.toLowerCase().includes(q)
    );
  }, [vocabularyList, searchQuery]);

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="space-y-2.5 pb-2 border-b border-border/60">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-medium text-muted-foreground">
            {totalWords} từ vựng trong bài
          </span>

          <div className="flex items-center gap-1.5">
            {onOpenAddCustomWord && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onOpenAddCustomWord}
                className="h-8 px-2.5 rounded-xl text-xs font-semibold gap-1 cursor-pointer"
              >
                <Plus className="size-3.5" />
                <span>Tự thêm từ</span>
              </Button>
            )}

            {totalWords > 0 && (
              <Button
                type="button"
                size="sm"
                onClick={() => setIsBulkSaveOpen(true)}
                className="h-8 px-2.5 rounded-xl text-xs font-semibold gap-1 cursor-pointer"
              >
                <BookmarkPlus className="size-3.5" />
                <span>Lưu tất cả</span>
              </Button>
            )}
          </div>
        </div>

        {totalWords > 0 && (
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm nhanh từ vựng hoặc nghĩa..."
              className="w-full pl-8.5 pr-3 py-1.5 rounded-xl border border-border/80 bg-background/80 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
            />
          </div>
        )}
      </div>

      <div className="space-y-2.5 pb-6">
        {totalWords === 0 ? (
          <div className="p-6 text-center rounded-2xl border border-dashed border-border/80 bg-muted/20 text-muted-foreground space-y-2">
            <p className="text-xs leading-relaxed">
              Bài viết này chưa có từ vựng mục tiêu soạn sẵn. Bạn có thể nhấp vào từ trên bài hoặc bấm &ldquo;Tự thêm từ&rdquo; để lưu vào bộ thẻ cá nhân.
            </p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="p-8 text-center rounded-2xl border border-dashed border-border/80 bg-card/40 text-muted-foreground">
            <Sparkles className="size-6 mx-auto mb-2 opacity-50" />
            <p className="text-xs">Không tìm thấy từ vựng phù hợp</p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const isCardExpanded =
              expandedCardId !== null
                ? expandedCardId === item.id
                : activeVocabId === item.id;

            return (
              <SidebarVocabularyCard
                key={item.id}
                item={item}
                isSelected={activeVocabId === item.id}
                isExpanded={isCardExpanded}
                isAudioPlaying={playingWordId === item.id}
                cardRef={(el) => {
                  cardRefs.current[item.id] = el;
                }}
                onSelect={() => onSelectVocab(item.id)}
                onToggleExpand={() =>
                  setExpandedCardId(isCardExpanded ? "" : item.id)
                }
                onPlayAudio={(e) => handlePlayWord(e, item.word, item.id)}
              />
            );
          })
        )}
      </div>

      <SaveToDeckModal
        isOpen={isBulkSaveOpen}
        onClose={() => setIsBulkSaveOpen(false)}
        vocabularies={vocabularyList}
      />
    </div>
  );
}
