"use client";

import { FullContentPreviewTab } from "@/components/admin/FullContentPreviewTab";

interface FullEmailViewerTabProps {
  englishText: string;
  vietnameseText: string;
}

export function FullEmailViewerTab({
  englishText,
  vietnameseText,
}: FullEmailViewerTabProps) {
  return (
    <FullContentPreviewTab
      englishText={englishText}
      vietnameseText={vietnameseText}
      description="Văn bản thư phản hồi hoàn chỉnh (phân chia theo đoạn văn tự nhiên)"
      paragraphClassName="whitespace-pre-line font-sans leading-relaxed"
    />
  );
}
