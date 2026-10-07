"use client";

import { Mail } from "lucide-react";
import { EmailPracticeDetailDto } from "@/types/email-practice";
import { BilingualArticleReader } from "@/components/practice/BilingualArticleReader";

interface EmailOriginalReaderProps {
  email: EmailPracticeDetailDto;
  onSwitchToStudy: () => void;
}

export function EmailOriginalReader({
  email,
  onSwitchToStudy,
}: EmailOriginalReaderProps) {
  return (
    <BilingualArticleReader
      headerBadge={
        <span className="flex items-center gap-1.5">
          <Mail className="size-4 text-primary" />
          <span>BÀI PHẢN HỒI EMAIL HOÀN CHỈNH</span>
        </span>
      }
      metaInfo={
        <div className="flex items-center gap-2">
          <span className="font-semibold uppercase tracking-wider text-primary">
            Văn bản thư phản hồi mẫu
          </span>
          <span className="text-muted-foreground/60">•</span>
          <span className="font-medium text-foreground">
            Re: {email.subject}
          </span>
        </div>
      }
      englishText={email.fullEnglishResponse}
      vietnameseText={email.fullVietnameseResponse}
      guideText="Đã hiểu cách phản hồi và giải quyết yêu cầu bức thư? Chuyển sang phân tích từng câu để học từ vựng và cấu trúc."
      onSwitchToStudy={onSwitchToStudy}
      bilingualParagraphClassName="space-y-1 group"
      bilingualVietnameseClassName="border-primary/40"
    />
  );
}
