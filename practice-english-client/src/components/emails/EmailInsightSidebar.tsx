"use client";

import { EmailPracticeSentenceDto } from "@/types/email-practice";
import { SentenceInsightSidebar } from "@/components/practice/SentenceInsightSidebar";

interface EmailInsightSidebarProps {
  emailId: string;
  totalSentences: number;
  selectedSentence?: EmailPracticeSentenceDto;
  allVocabulariesCount: number;
}

export function EmailInsightSidebar({
  emailId,
  totalSentences,
  selectedSentence,
  allVocabulariesCount,
}: EmailInsightSidebarProps) {
  return (
    <SentenceInsightSidebar
      totalSentences={totalSentences}
      selectedSentence={selectedSentence}
      allVocabulariesCount={allVocabulariesCount}
      practiceHref={`/emails/${emailId}/practice?sentence=${selectedSentence?.orderIndex ?? 1}`}
      practiceActionLabel="Luyện viết câu này ngay"
      vocabSectionTitle="TỪ VỰNG & COLLOCATION CÔNG SỞ"
      vocabOverviewNote="Bấm vào câu bất kỳ để xem cấu trúc ngữ pháp và từ vựng thương mại chuẩn mực trước khi bắt đầu luyện viết."
    />
  );
}
