"use client";

import { useState } from "react";
import { Columns2, Sparkles } from "lucide-react";
import { EssayDetailDto } from "@/types/essay";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type OriginalViewMode = "bilingual" | "english" | "vietnamese";

interface EssayOriginalReaderProps {
  essay: EssayDetailDto;
  onSwitchToStudy: () => void;
}

export function EssayOriginalReader({
  essay,
  onSwitchToStudy,
}: EssayOriginalReaderProps) {
  // Chế độ hiển thị văn bản: song ngữ, chỉ tiếng Anh hoặc chỉ tiếng Việt
  const [viewMode, setViewMode] = useState<OriginalViewMode>("bilingual");

  // Phân chia bài viết thành các đoạn văn dựa trên 2 dấu xuống dòng (\n\n)
  const englishParagraphs = essay.fullEnglishEssay
    ? essay.fullEnglishEssay.split(/\n\s*\n/).filter(Boolean)
    : [];
  const vietnameseParagraphs = essay.fullVietnameseEssay
    ? essay.fullVietnameseEssay.split(/\n\s*\n/).filter(Boolean)
    : [];

  return (
    <div className="space-y-6">
      {/* Thanh công cụ tùy chọn chế độ hiển thị */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-card border border-border/60 shadow-xs">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Đọc văn bản bài luận hoàn chỉnh
        </span>

        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-muted-foreground hidden sm:inline mr-1">
            Hiển thị:
          </span>
          <Button
            variant={viewMode === "bilingual" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("bilingual")}
            className="text-xs h-8 rounded-lg gap-1"
          >
            <Columns2 className="size-3.5" />
            <span>Song ngữ</span>
          </Button>
          <Button
            variant={viewMode === "english" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("english")}
            className="text-xs h-8 rounded-lg"
          >
            Chỉ Tiếng Anh
          </Button>
          <Button
            variant={viewMode === "vietnamese" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("vietnamese")}
            className="text-xs h-8 rounded-lg"
          >
            Chỉ Tiếng Việt
          </Button>
        </div>
      </div>

      {/* Khung hiển thị nội dung bài luận */}
      <Card className="rounded-2xl border-border/70 shadow-xs p-6 md:p-10 bg-card">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Thông tin đầu mục */}
          <div className="flex items-center justify-between border-b border-border/60 pb-4 text-xs text-muted-foreground">
            <span className="font-semibold uppercase tracking-wider text-primary">
              Văn bản bài luận gốc
            </span>
            <span>
              {essay.totalSentences} câu • Trình bày theo đoạn văn tự nhiên
            </span>
          </div>

          {/* 1. Chế độ đọc song ngữ theo từng đoạn */}
          {viewMode === "bilingual" && (
            <div className="space-y-8">
              {englishParagraphs.map((enParagraph, pIdx) => {
                const viParagraph = vietnameseParagraphs[pIdx] || "";
                return (
                  <div
                    key={pIdx}
                    className="space-y-3 p-5 rounded-2xl bg-muted/20 border border-border/50 hover:border-primary/30 transition-colors"
                  >
                    {/* Đoạn văn tiếng Anh */}
                    <p className="text-base sm:text-lg font-medium text-foreground leading-loose">
                      {enParagraph}
                    </p>
                    {/* Đoạn văn tiếng Việt */}
                    {viParagraph && (
                      <p className="text-base text-muted-foreground leading-relaxed pt-3 border-t border-border/40 font-normal">
                        {viParagraph}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* 2. Chế độ chỉ đọc tiếng Anh */}
          {viewMode === "english" && (
            <div className="space-y-6">
              {englishParagraphs.map((enParagraph, pIdx) => (
                <p
                  key={pIdx}
                  className="text-lg sm:text-xl font-medium text-foreground leading-loose tracking-tight"
                >
                  {enParagraph}
                </p>
              ))}
            </div>
          )}

          {/* 3. Chế độ chỉ đọc tiếng Việt */}
          {viewMode === "vietnamese" && (
            <div className="space-y-6">
              {vietnameseParagraphs.map((viParagraph, pIdx) => (
                <p
                  key={pIdx}
                  className="text-base sm:text-lg text-foreground leading-loose font-normal"
                >
                  {viParagraph}
                </p>
              ))}
            </div>
          )}

          {/* Nút gợi ý chuyển sang phân tích câu chi tiết */}
          <div className="pt-6 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground text-center sm:text-left">
              Đã nắm được ý chính của bài luận? Chuyển sang chế độ phân tích để
              học từ vựng và cấu trúc từng câu.
            </p>
            <Button
              onClick={onSwitchToStudy}
              variant="outline"
              size="sm"
              className="gap-2 rounded-xl shrink-0 font-medium"
            >
              <Sparkles className="size-4 text-primary" />
              <span>Phân tích từng câu</span>
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
