"use client";

import { useState } from "react";
import { Columns2, Sparkles, Mail } from "lucide-react";
import { EmailPracticeDetailDto } from "@/types/email-practice";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type OriginalViewMode = "bilingual" | "english" | "vietnamese";

interface EmailOriginalReaderProps {
  email: EmailPracticeDetailDto;
  onSwitchToStudy: () => void;
}

export function EmailOriginalReader({
  email,
  onSwitchToStudy,
}: EmailOriginalReaderProps) {
  const [viewMode, setViewMode] = useState<OriginalViewMode>("bilingual");

  const englishParagraphs = email.fullEnglishResponse
    ? email.fullEnglishResponse.split(/\r?\n\s*\r?\n/).filter(Boolean)
    : [];
  const vietnameseParagraphs = email.fullVietnameseResponse
    ? email.fullVietnameseResponse.split(/\r?\n\s*\r?\n/).filter(Boolean)
    : [];

  return (
    <div className="space-y-6">
      {/* Thanh công cụ tùy chọn chế độ hiển thị */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-card border border-border/60 shadow-xs">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <Mail className="size-3.5 text-primary" />
          <span>BÀI PHẢN HỒI EMAIL HOÀN CHỈNH</span>
        </span>

        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-muted-foreground hidden sm:inline mr-1">
            Hiển thị:
          </span>
          <Button
            variant={viewMode === "bilingual" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("bilingual")}
            className="text-xs h-8 rounded-lg gap-1.5"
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

      {/* Khung hiển thị bức thư phản hồi email hoàn chỉnh */}
      <Card className="rounded-2xl border-border/70 shadow-xs p-6 md:p-10 bg-card">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="font-semibold uppercase tracking-wider text-primary">
                Văn bản thư phản hồi mẫu
              </span>
              <span className="text-muted-foreground/60">•</span>
              <span className="font-medium text-foreground">
                Re: {email.subject}
              </span>
            </div>
          </div>

          {/* 1. Chế độ đọc song ngữ liền mạch theo từng đoạn */}
          {viewMode === "bilingual" && (
            <div className="space-y-3.5 sm:space-y-4" style={{ tabSize: 4 }}>
              {englishParagraphs.map((enParagraph, pIdx) => {
                const viParagraph = vietnameseParagraphs[pIdx] || "";
                return (
                  <div key={pIdx} className="space-y-1 group">
                    <p
                      className="text-base sm:text-lg font-medium text-foreground leading-relaxed whitespace-pre-wrap"
                      style={{ tabSize: 4 }}
                    >
                      {enParagraph}
                    </p>
                    {viParagraph && (
                      <p
                        className="text-sm sm:text-base text-muted-foreground italic leading-relaxed pl-3.5 border-l-2 border-primary/35 whitespace-pre-wrap"
                        style={{ tabSize: 4 }}
                      >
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
            <div className="space-y-3 sm:space-y-3.5" style={{ tabSize: 4 }}>
              {englishParagraphs.map((para, idx) => (
                <p
                  key={idx}
                  className="text-base sm:text-lg font-medium text-foreground leading-relaxed whitespace-pre-wrap"
                >
                  {para}
                </p>
              ))}
            </div>
          )}

          {/* 3. Chế độ chỉ đọc tiếng Việt */}
          {viewMode === "vietnamese" && (
            <div className="space-y-3 sm:space-y-3.5" style={{ tabSize: 4 }}>
              {vietnameseParagraphs.map((para, idx) => (
                <p
                  key={idx}
                  className="text-base sm:text-lg text-foreground leading-relaxed font-normal whitespace-pre-wrap"
                >
                  {para}
                </p>
              ))}
            </div>
          )}

          {/* Nút gợi ý chuyển sang phân tích câu chi tiết */}
          <div className="pt-6 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground text-center sm:text-left">
              Đã hiểu cách phản hồi và giải quyết yêu cầu bức thư? Chuyển sang
              phân tích từng câu để học từ vựng và cấu trúc.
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
