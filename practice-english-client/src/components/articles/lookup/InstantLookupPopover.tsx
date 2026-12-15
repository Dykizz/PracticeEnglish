"use client";

import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { speakWord } from "@/lib/speech";
import { cn } from "@/lib/utils";
import { useIsClient } from "@/hooks/useIsClient";
import { useWordLookup } from "@/hooks/useDictionary";
import { usePopoverPosition } from "../hooks/usePopoverPosition";
import { InstantLookupContent } from "./InstantLookupContent";

interface InstantLookupPopoverProps {
  word: string;
  rect: DOMRect | null;
  isAlreadyInList: boolean;
  onSaveToDeck?: (word: string) => void;
  onClose: () => void;
}

export function InstantLookupPopover({
  word,
  rect,
  isAlreadyInList,
  onSaveToDeck,
  onClose,
}: InstantLookupPopoverProps) {
  const isClient = useIsClient();
  const [selectedMeaningIndex, setSelectedMeaningIndex] = useState(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  const popoverStyle = usePopoverPosition(rect, popoverRef, onClose);
  const { data, isLoading } = useWordLookup(word);

  const handlePlayAudio = () => {
    setIsPlayingAudio(true);
    speakWord(word).finally(() => setIsPlayingAudio(false));
  };

  if (!isClient) return null;

  return createPortal(
    <div
      ref={popoverRef}
      style={popoverStyle}
      className={cn(
        "rounded-2xl border border-border/90 bg-card/95 backdrop-blur-md shadow-2xl p-4 text-card-foreground text-left",
        "animate-in fade-in-0 zoom-in-95 duration-150 select-none cursor-default max-h-[90vh] overflow-y-auto"
      )}
      onClick={(e) => e.stopPropagation()}
    >
      <InstantLookupContent
        key={word}
        word={word}
        data={data ?? null}
        isLoading={isLoading}
        isPlayingAudio={isPlayingAudio}
        selectedMeaningIndex={selectedMeaningIndex}
        onSelectMeaningIndex={setSelectedMeaningIndex}
        isAlreadyInList={isAlreadyInList}
        onPlayAudio={handlePlayAudio}
        onSaveToDeck={onSaveToDeck}
        onClose={onClose}
      />
    </div>,
    document.body
  );
}
