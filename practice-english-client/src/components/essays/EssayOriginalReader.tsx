"use client";

import { BookOpen } from "lucide-react";
import { EssayDetailDto } from "@/types/essay";
import { BilingualArticleReader } from "@/components/practice/BilingualArticleReader";

interface EssayOriginalReaderProps {
  essay: EssayDetailDto;
  onSwitchToStudy: () => void;
}

export function EssayOriginalReader({
  essay,
  onSwitchToStudy,
}: EssayOriginalReaderProps) {
  return (
    <BilingualArticleReader
      headerBadge={
        <span className="flex items-center gap-1.5">
          <BookOpen className="size-4 text-primary" />
          <span>ĐỌC VĂN BẢN BÀI LUẬN HOÀN CHỈNH</span>
        </span>
      }
      metaInfo={
        <div className="flex items-center gap-2">
          <span className="font-semibold uppercase tracking-wider text-primary">
            Văn bản bài luận gốc
          </span>
          <span className="text-muted-foreground/60">•</span>
          <span className="font-medium text-foreground">
            {essay.totalSentences} câu • Trình bày theo đoạn văn tự nhiên
          </span>
        </div>
      }
      englishText={essay.fullEnglishEssay}
      vietnameseText={essay.fullVietnameseEssay}
      guideText="Đã nắm được ý chính của bài luận? Chuyển sang chế độ phân tích để học từ vựng và cấu trúc từng câu."
      onSwitchToStudy={onSwitchToStudy}
      bilingualParagraphClassName="space-y-1 group"
      bilingualVietnameseClassName="border-primary/40"
    />
  );
}
