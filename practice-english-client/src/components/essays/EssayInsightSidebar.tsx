"use client";

import { EssaySentenceDto } from "@/types/essay";
import { SentenceInsightSidebar } from "@/components/practice/SentenceInsightSidebar";

interface EssayInsightSidebarProps {
  essayId: string;
  totalSentences: number;
  selectedSentence?: EssaySentenceDto;
  allVocabulariesCount: number;
}

export function EssayInsightSidebar({
  essayId,
  totalSentences,
  selectedSentence,
  allVocabulariesCount,
}: EssayInsightSidebarProps) {
  return (
    <SentenceInsightSidebar
      totalSentences={totalSentences}
      selectedSentence={selectedSentence}
      allVocabulariesCount={allVocabulariesCount}
      practiceHref={`/essays/${essayId}/practice?sentence=${selectedSentence?.orderIndex ?? 1}`}
      practiceActionLabel="Luyện dịch câu này ngay"
      vocabSectionTitle="TỪ VỰNG & COLLOCATION TRỌNG TÂM"
      vocabOverviewNote="Bấm vào câu bất kỳ để xem phân tích ngữ pháp & từ vựng, giúp bạn nắm chắc cấu trúc trước khi bước vào luyện dịch."
    />
  );
}
