"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { VocabularyItem } from "@/types/vocabulary";
import {
  Search,
  Sparkles,
  Layers,
  PanelRightClose,
} from "lucide-react";
import { speakWord } from "@/lib/speech";
import { cn } from "@/lib/utils";
import { SidebarVocabularyCard } from "./SidebarVocabularyCard";

interface VocabularySidebarProps {
  vocabularyList: VocabularyItem[];
  activeVocabId: string | null;
  onSelectVocab: (id: string) => void;
  onCollapse?: () => void;
  className?: string;
}

export function VocabularySidebar({
  vocabularyList,
  activeVocabId,
  onSelectVocab,
  onCollapse,
  className,
}: VocabularySidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [playingWordId, setPlayingWordId] = useState<string | null>(null);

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

  const items = vocabularyList;
  const totalWords = items.length;

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase();
    return items.filter(
      (item) =>
        item.word.toLowerCase().includes(q) ||
        item.vietnameseMeaning.toLowerCase().includes(q)
    );
  }, [items, searchQuery]);

  return (
    <div className={cn("flex flex-col gap-3 pt-3", className)}>
      <div className="rounded-2xl border border-border/80 bg-card/60 backdrop-blur-sm p-3.5 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-xl bg-primary/15 text-primary flex items-center justify-center font-bold">
              <Layers className="size-4" />
            </div>
            <div>
              <h2 className="font-heading font-bold text-sm sm:text-base text-foreground leading-tight">
                Từ vựng mục tiêu
              </h2>
              <p className="text-[11px] text-muted-foreground font-medium">
                {totalWords} từ vựng trong bài
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-xl bg-primary/10 text-primary text-xs font-bold border border-primary/20">
              {totalWords} từ
            </span>
            {onCollapse && (
              <button
                type="button"
                onClick={onCollapse}
                aria-label="Thu gọn sổ từ vựng"
                title="Thu gọn cột từ vựng để mở rộng không gian đọc"
                className="hidden lg:flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors cursor-pointer"
              >
                <PanelRightClose className="size-4" />
              </button>
            )}
          </div>
        </div>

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
      </div>

      <div className="space-y-2.5 pb-6">
        {filteredItems.length === 0 ? (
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
    </div>
  );
}
