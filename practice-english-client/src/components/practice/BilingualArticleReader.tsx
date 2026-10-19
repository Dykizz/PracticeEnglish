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
  bilingualParagraphClassName = "space-y-1.5 p-4 sm:p-5 rounded-2xl bg-muted/20 border border-border/50 hover:border-primary/30 transition-colors",
  bilingualVietnameseClassName = "border-l-2 border-primary/50 pl-3 not-italic font-normal",
}: BilingualArticleReaderProps) {
  const [viewMode, setViewMode] = useState<OriginalViewMode>("bilingual");

  const englishParagraphs = englishText
    ? englishText.split(/\r?\n\s*\r?\n/).filter(Boolean)
    : [];
  const vietnameseParagraphs = vietnameseText
    ? vietnameseText.split(/\r?\n\s*\r?\n/).filter(Boolean)
    : [];

  return (
    <div className="space-y-5">
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-2.5 sm:p-3 rounded-2xl bg-card border border-border/60 shadow-xs">
        <div className="text-xs sm:text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center">
          {headerBadge}
        </div>

        <div className="flex items-center gap-1.5 text-xs sm:text-sm">
          <span className="text-muted-foreground hidden sm:inline mr-1 text-xs">
            Hiển thị:
          </span>
          <Button
            variant={viewMode === "bilingual" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("bilingual")}
            className="text-xs sm:text-sm h-8 rounded-lg gap-1.5 font-medium cursor-pointer"
          >
            <Columns2 className="size-3.5 text-primary" />
            <span>Song ngữ</span>
          </Button>
          <Button
            variant={viewMode === "english" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("english")}
            className="text-xs sm:text-sm h-8 rounded-lg font-medium cursor-pointer"
          >
            Chỉ Tiếng Anh
          </Button>
          <Button
            variant={viewMode === "vietnamese" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("vietnamese")}
            className="text-xs sm:text-sm h-8 rounded-lg font-medium cursor-pointer"
          >
            Chỉ Tiếng Việt
          </Button>
        </div>
      </div>

      {/* Main Content Card */}
      <Card className="rounded-3xl border-border/70 shadow-xs p-5 sm:p-8 md:p-10 bg-card">
        <div className="max-w-4xl mx-auto space-y-6">
          {metaInfo && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3.5 text-xs sm:text-sm text-muted-foreground">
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
            <div className="space-y-5" style={{ tabSize: 4 }}>
              {englishParagraphs.map((para, idx) => (
                <p
                  key={idx}
                  className="text-[15px] sm:text-base font-normal text-foreground leading-relaxed whitespace-pre-wrap"
                >
                  {para}
                </p>
              ))}
            </div>
          )}

          {viewMode === "vietnamese" && (
            <div className="space-y-5" style={{ tabSize: 4 }}>
              {vietnameseParagraphs.map((para, idx) => (
                <p
                  key={idx}
                  className="text-[15px] sm:text-base text-foreground leading-relaxed font-normal whitespace-pre-wrap"
                >
                  {para}
                </p>
              ))}
            </div>
          )}

          <div className="pt-5 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-muted-foreground text-center sm:text-left leading-relaxed">
              {guideText}
            </p>
            <Button
              onClick={onSwitchToStudy}
              variant="outline"
              size="sm"
              className="gap-2 rounded-xl shrink-0 font-semibold text-xs sm:text-sm h-9 shadow-xs hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all cursor-pointer"
            >
              <Sparkles className="size-3.5" />
              <span>Phân tích từng câu</span>
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
