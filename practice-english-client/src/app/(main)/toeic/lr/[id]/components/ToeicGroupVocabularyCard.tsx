"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { Plus } from "lucide-react";
import { ToeicVocabularyItemDto } from "@/types/toeic-dto";
import { VocabularyItem } from "@/types/vocabulary";
import { SidebarVocabularyCard } from "@/components/articles/sidebar/SidebarVocabularyCard";
import { Button } from "@/components/ui/button";
import { speakWord, stopSpeech } from "@/lib/speech";

interface ToeicGroupVocabularyCardProps {
  vocabularies: ToeicVocabularyItemDto[];
  isPreviewMode?: boolean;
  onOpenAddCustomWord?: () => void;
}

function toVocabularyItem(v: ToeicVocabularyItemDto): VocabularyItem {
  return {
    id: v.id,
    word: v.word,
    phonetic: v.phonetic ?? null,
    partOfSpeech: v.partOfSpeech,
    cefrLevel: v.cefrLevel,
    vietnameseMeaning: v.vietnameseMeaning,
    englishDefinition: v.englishDefinition ?? null,
    example: v.exampleEn ?? null,
    exampleVi: v.exampleVi ?? null,
    collocations: v.collocations ?? [],
    mnemonic: v.mnemonic ?? null,
  };
}

export default function ToeicGroupVocabularyCard({
  vocabularies,
  isPreviewMode = false,
  onOpenAddCustomWord,
}: ToeicGroupVocabularyCardProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  const items = useMemo(
    () => vocabularies.map(toVocabularyItem),
    [vocabularies]
  );

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const handlePlayAudio = useCallback(
    (e: React.MouseEvent, item: VocabularyItem) => {
      e.stopPropagation();
      if (playingId === item.id) {
        stopSpeech();
        setPlayingId(null);
        return;
      }
      setPlayingId(item.id);
      speakWord(item.word).finally(() => {
        setPlayingId((prev) => (prev === item.id ? null : prev));
      });
    },
    [playingId]
  );

  if ((!items || items.length === 0) && (!onOpenAddCustomWord || isPreviewMode)) {
    return null;
  }

  return (
    <section className="space-y-2.5 pt-2 animate-in fade-in duration-200">
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground pb-1.5 border-b border-border/60">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-foreground/90">
            Từ vựng nên học
          </span>
          {items.length > 0 && (
            <span className="text-2xs font-mono">
              {items.length} từ
            </span>
          )}
        </div>

        {!isPreviewMode && onOpenAddCustomWord && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onOpenAddCustomWord}
            className="h-7 px-2 rounded-lg text-xs font-semibold text-primary hover:text-primary hover:bg-primary/10 gap-1 cursor-pointer"
          >
            <Plus className="size-3.5" />
            <span>Tự thêm từ</span>
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-muted-foreground py-1">
          Bôi đen từ tiếng Anh trên bài hoặc nhấn &ldquo;Tự thêm từ&rdquo; để lưu từ mới vào bộ thẻ cá nhân.
        </p>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => (
            <SidebarVocabularyCard
              key={item.id || item.word}
              item={item}
              isSelected={selectedId === item.id}
              isExpanded={expandedId === item.id}
              isAudioPlaying={playingId === item.id}
              hideSaveToDeck={isPreviewMode}
              onSelect={() => {
                setSelectedId(item.id);
                setExpandedId((prev) => (prev === item.id ? null : item.id));
              }}
              onToggleExpand={() => {
                setExpandedId((prev) => (prev === item.id ? null : item.id));
              }}
              onPlayAudio={(e) => handlePlayAudio(e, item)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
