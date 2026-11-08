"use client";

import React from "react";
import { Volume2, ChevronDown, ChevronUp } from "lucide-react";
import { VocabularyItem } from "@/types/vocabulary";
import { getCefrBadgeStyle, getPartOfSpeechLabel } from "@/lib/vocabulary-json-helpers";
import { SidebarVocabularyDetails } from "./SidebarVocabularyDetails";
import { cn } from "@/lib/utils";

interface SidebarVocabularyCardProps {
  item: VocabularyItem;
  isSelected: boolean;
  isExpanded: boolean;
  isAudioPlaying: boolean;
  cardRef?: (el: HTMLDivElement | null) => void;
  onSelect: () => void;
  onToggleExpand: () => void;
  onPlayAudio: (e: React.MouseEvent) => void;
}

export function SidebarVocabularyCard({
  item,
  isSelected,
  isExpanded,
  isAudioPlaying,
  cardRef,
  onSelect,
  onToggleExpand,
  onPlayAudio,
}: SidebarVocabularyCardProps) {
  return (
    <div
      ref={cardRef}
      onClick={onSelect}
      className={cn(
        "p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer text-left group",
        isSelected
          ? "border-primary bg-primary/5 shadow-md shadow-primary/10 ring-2 ring-primary/30"
          : "border-border/80 bg-card hover:border-primary/40 hover:bg-muted/30"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-heading font-bold text-base text-foreground tracking-tight group-hover:text-primary transition-colors">
              {item.word}
            </span>
            <span
              className={cn(
                "px-1.5 py-0.2 text-[10px] font-bold rounded-md border",
                getCefrBadgeStyle(item.cefrLevel)
              )}
            >
              {item.cefrLevel}
            </span>
            <span className="text-[11px] text-muted-foreground italic">
              ({getPartOfSpeechLabel(item.partOfSpeech)})
            </span>
          </div>
          <div className="text-xs text-muted-foreground font-mono tracking-wide mt-0.5">
            {item.phonetic}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onPlayAudio}
            title="Phát âm từ"
            className={cn(
              "size-7 rounded-lg flex items-center justify-center transition-all cursor-pointer",
              isAudioPlaying
                ? "bg-primary text-primary-foreground scale-110"
                : "bg-muted hover:bg-primary/15 hover:text-primary text-muted-foreground"
            )}
          >
            <Volume2
              className={cn("size-3.5", isAudioPlaying && "animate-pulse")}
            />
          </button>
        </div>
      </div>

      <div className="mt-1.5 text-xs font-semibold text-primary">
        {item.vietnameseMeaning}
      </div>

      <div className="text-xs text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">
        {item.englishDefinition}
      </div>

      <div className="mt-2 pt-1.5 border-t border-border/50 flex items-center justify-between text-[11px] text-muted-foreground font-medium">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleExpand();
          }}
          className="flex items-center gap-1 hover:text-foreground cursor-pointer"
        >
          <span>{isExpanded ? "Thu gọn" : "Xem ví dụ & mẹo nhớ"}</span>
          {isExpanded ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          className="text-primary hover:underline cursor-pointer"
        >
          Định vị trong bài →
        </button>
      </div>

      {isExpanded && <SidebarVocabularyDetails item={item} />}
    </div>
  );
}
