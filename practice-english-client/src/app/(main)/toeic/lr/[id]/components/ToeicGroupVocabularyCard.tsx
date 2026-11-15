"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { ToeicVocabularyItemDto } from "@/types/toeic-dto";
import { VocabularyItem } from "@/types/vocabulary";
import { SidebarVocabularyCard } from "@/components/articles/sidebar/SidebarVocabularyCard";
import { speakWord, stopSpeech } from "@/lib/speech";

interface ToeicGroupVocabularyCardProps {
  vocabularies: ToeicVocabularyItemDto[];
  isPreviewMode?: boolean;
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

  if (!items || items.length === 0) return null;

  return (
    <section className="space-y-2.5 pt-2 animate-in fade-in duration-200">
      <div className="flex items-center justify-between text-xs text-muted-foreground pb-1.5 border-b border-border/60">
        <span className="font-semibold text-foreground/90">
          Từ vựng nên học
        </span>
        <span className="text-2xs font-mono">
          {items.length} từ
        </span>
      </div>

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
    </section>
  );
}
