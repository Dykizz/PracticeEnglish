"use client";

import { ReactNode, useState } from "react";
import { Columns2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BilingualParagraphViewer } from "@/components/practice/BilingualParagraphViewer";

export type OriginalViewMode = "bilingual" | "english" | "vietnamese";

interface BilingualArticleReaderProps {
  headerBadge?: ReactNode;
  metaInfo?: ReactNode;
  englishText: string;
  vietnameseText: string;
  guideText?: string;
  onSwitchToStudy: () => void;
  bilingualParagraphClassName?: string;
  bilingualVietnameseClassName?: string;
}

export function BilingualArticleReader({
  headerBadge,
  metaInfo,
  englishText,
  vietnameseText,
  guideText = "Đã nắm được ý chính của bài viết? Chuyển sang chế độ phân tích để học từ vựng và cấu trúc từng câu.",
  onSwitchToStudy,
  bilingualParagraphClassName = "text-sm sm:text-base space-y-2 p-5 rounded-2xl bg-muted/20 border border-border/50 hover:border-primary/30 transition-colors",
  bilingualVietnameseClassName = "text-sm sm:text-base border-l-0 pl-0 pt-3 border-t border-border/40 not-italic font-normal",
}: BilingualArticleReaderProps) {
  const [viewMode, setViewMode] = useState<OriginalViewMode>("bilingual");

  const englishParagraphs = englishText
    ? englishText.split(/\r?\n\s*\r?\n/).filter(Boolean)
    : [];
  const vietnameseParagraphs = vietnameseText
    ? vietnameseText.split(/\r?\n\s*\r?\n/).filter(Boolean)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-card border border-border/60 shadow-xs">
        <div className="text-sm md:text-base font-semibold uppercase tracking-wider text-muted-foreground">
          {headerBadge}
        </div>

        <div className="flex items-center gap-1.5 text-sm md:text-base">
          <span className="text-muted-foreground hidden sm:inline mr-1 text-sm">
            Hiển thị:
          </span>
          <Button
            variant={viewMode === "bilingual" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("bilingual")}
            className="text-sm md:text-base h-9 rounded-lg gap-1.5"
          >
            <Columns2 className="size-4" />
            <span>Song ngữ</span>
          </Button>
          <Button
            variant={viewMode === "english" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("english")}
            className="text-sm md:text-base h-9 rounded-lg"
          >
            Chỉ Tiếng Anh
          </Button>
          <Button
            variant={viewMode === "vietnamese" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("vietnamese")}
            className="text-sm md:text-base h-9 rounded-lg"
          >
            Chỉ Tiếng Việt
          </Button>
        </div>
      </div>

      <Card className="rounded-2xl border-border/70 shadow-xs p-6 md:p-10 bg-card">
        <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">
          {metaInfo && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-4 text-sm md:text-base text-muted-foreground">
              {metaInfo}
            </div>
          )}

          {viewMode === "bilingual" && (
            <BilingualParagraphViewer
              englishText={englishText}
              vietnameseText={vietnameseText}
              showTranslation={true}
              className="space-y-4"
              paragraphClassName={bilingualParagraphClassName}
              vietnameseClassName={bilingualVietnameseClassName}
            />
          )}

          {viewMode === "english" && (
            <div className="space-y-6" style={{ tabSize: 4 }}>
              {englishParagraphs.map((para, idx) => (
                <p
                  key={idx}
                  className="text-base md:text-lg font-medium text-foreground leading-loose tracking-tight whitespace-pre-wrap"
                >
                  {para}
                </p>
              ))}
            </div>
          )}

          {viewMode === "vietnamese" && (
            <div className="space-y-6" style={{ tabSize: 4 }}>
              {vietnameseParagraphs.map((para, idx) => (
                <p
                  key={idx}
                  className="text-base md:text-lg text-foreground leading-loose font-normal whitespace-pre-wrap"
                >
                  {para}
                </p>
              ))}
            </div>
          )}

          <div className="pt-6 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm md:text-base text-muted-foreground text-center sm:text-left leading-relaxed">
              {guideText}
            </p>
            <Button
              onClick={onSwitchToStudy}
              variant="outline"
              size="default"
              className="gap-2 rounded-xl shrink-0 font-medium text-sm md:text-base h-10 shadow-xs"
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
