"use client";

import { EssaySentenceDto } from "@/types/essay";
import { VocabularyHint } from "@/types/practice";
import { SentenceBreakdown } from "@/components/practice/SentenceBreakdown";

interface EssaySentenceBreakdownProps {
  sentences: EssaySentenceDto[];
  selectedSentenceIndex: number;
  onSelectSentence: (index: number) => void;
  onSelectVocab?: (vocab: VocabularyHint) => void;
}

export function EssaySentenceBreakdown({
  sentences,
  selectedSentenceIndex,
  onSelectSentence,
  onSelectVocab,
}: EssaySentenceBreakdownProps) {
  return (
    <SentenceBreakdown
      title="Bấm vào câu bất kỳ để xem ngữ pháp & từ vựng"
      sentences={sentences}
      selectedSentenceIndex={selectedSentenceIndex}
      onSelectSentence={onSelectSentence}
      onSelectVocab={onSelectVocab}
    />
  );
}
