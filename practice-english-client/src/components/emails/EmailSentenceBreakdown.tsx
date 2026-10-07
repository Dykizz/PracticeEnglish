"use client";

import { EmailPracticeSentenceDto } from "@/types/email-practice";
import { VocabularyHint } from "@/types/practice";
import { SentenceBreakdown } from "@/components/practice/SentenceBreakdown";

interface EmailSentenceBreakdownProps {
  sentences: EmailPracticeSentenceDto[];
  selectedSentenceIndex: number;
  onSelectSentence: (index: number) => void;
  onSelectVocab?: (vocab: VocabularyHint) => void;
}

export function EmailSentenceBreakdown({
  sentences,
  selectedSentenceIndex,
  onSelectSentence,
  onSelectVocab,
}: EmailSentenceBreakdownProps) {
  return (
    <SentenceBreakdown
      title="Bấm vào câu bất kỳ để xem ngữ pháp & từ vựng công sở"
      sentences={sentences}
      selectedSentenceIndex={selectedSentenceIndex}
      onSelectSentence={onSelectSentence}
      onSelectVocab={onSelectVocab}
    />
  );
}
