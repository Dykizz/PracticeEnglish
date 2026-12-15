"use client";

import { useState } from "react";
import { Sparkles, PenTool } from "lucide-react";
import { SentenceMatchingMask } from "./SentenceMatchingMask";
import { TranslationInput } from "./TranslationInput";
import { EvaluationResultCard } from "./EvaluationResultCard";
import { PracticeHintsSidebar } from "./PracticeHintsSidebar";
import { GrammarHint, SentenceEvaluationResult } from "@/types/practice";
import { VocabularyDto } from "@/types/vocabulary";
import { Badge } from "@/components/ui/badge";
import { ReportContentButton } from "@/components/common/ReportContentButton";
import { cn } from "@/lib/utils";

interface SentencePracticeWorkspaceProps {
  currentSentence: {
    id: string;
    vietnameseText: string;
    englishText?: string;
    vocabularies?: VocabularyDto[];
    grammarHints?: GrammarHint[];
  };
  totalSentences: number;
  currentIndex: number;
  inputText: string;
  onInputChange: (value: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  evaluationResult: SentenceEvaluationResult | null;
  onRetry: () => void;
  onNext: () => void;
}

export function SentencePracticeWorkspace({
  currentSentence,
  totalSentences,
  currentIndex,
  inputText,
  onInputChange,
  onSubmit,
  isSubmitting,
  evaluationResult,
  onRetry,
  onNext,
}: SentencePracticeWorkspaceProps) {
  const [subMode, setSubMode] = useState<"guided" | "free">("guided");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Khung bài tập chính - Hợp nhất toàn bộ Prompt & Khung gõ vào 1 Card thống nhất */}
      <div className="lg:col-span-7 xl:col-span-8">
        <div className="rounded-2xl border border-border/80 bg-card shadow-xs overflow-hidden transition-all">
          {/* Header thống nhất của Bài tập: Chỉ số câu + Nhãn đề bài + Bộ chuyển chế độ */}
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 px-3.5 sm:px-5 py-2.5 sm:py-3 border-b border-border/60 bg-muted/25">
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="text-[11px] font-bold text-primary border-primary/25 bg-primary/10 px-2 py-0.5 shrink-0"
              >
                Câu {currentIndex}/{totalSentences}
              </Badge>
              <ReportContentButton
                contextLabel={`Luyện dịch câu ${currentIndex}/${totalSentences}: "${currentSentence.vietnameseText.slice(0, 70)}"`}
                showLabel
                className="h-7 px-2 text-[11px]"
              />
            </div>

            {/* Sub-mode switcher đặt gọn gàng ngay góc trên bên phải của card bài tập */}
            {currentSentence.englishText && !evaluationResult && (
              <div className="inline-flex rounded-xl bg-muted/70 p-0.5 border border-border/60 text-xs">
                <button
                  type="button"
                  onClick={() => setSubMode("guided")}
                  className={cn(
                    "flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap",
                    subMode === "guided"
                      ? "bg-background text-foreground font-semibold shadow-2xs border border-border/40"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Sparkles className="size-3 text-primary shrink-0" />
                  <span className="sm:hidden">Gõ gợi ý</span>
                  <span className="hidden sm:inline">Gõ gợi ý (So khớp)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSubMode("free")}
                  className={cn(
                    "flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap",
                    subMode === "free"
                      ? "bg-background text-foreground font-semibold shadow-2xs border border-border/40"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <PenTool className="size-3 text-primary shrink-0" />
                  <span className="sm:hidden">Tự viết (AI)</span>
                  <span className="hidden sm:inline">Tự viết dịch (AI chấm)</span>
                </button>
              </div>
            )}
          </div>

          {/* Phần 1: Nội dung câu tiếng Việt */}
          <div className="p-3.5 sm:p-5 bg-card">
            <p className="text-sm sm:text-lg font-medium text-foreground leading-relaxed">
              {currentSentence.vietnameseText}
            </p>
          </div>

          {/* Phần 2: Vùng luyện tập (Gõ so khớp trực tiếp HOẶC Textarea tự viết HOẶC Kết quả chấm) */}
          <div className="border-t border-border/60">
            {!evaluationResult ? (
              subMode === "guided" && currentSentence.englishText ? (
                <SentenceMatchingMask
                  key={currentSentence.id}
                  targetSentence={currentSentence.englishText}
                  value={inputText}
                  onChange={onInputChange}
                  onNext={onNext}
                  isLastSentence={currentIndex >= totalSentences}
                />
              ) : (
                <TranslationInput
                  value={inputText}
                  onChange={onInputChange}
                  onSubmit={onSubmit}
                  isSubmitting={isSubmitting}
                />
              )
            ) : (
              <div className="p-4 sm:p-5">
                <EvaluationResultCard
                  result={evaluationResult}
                  onRetry={onRetry}
                  onNext={onNext}
                  isLastSentence={currentIndex >= totalSentences}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-20">
        <PracticeHintsSidebar
          vocabularies={currentSentence.vocabularies}
          grammarHints={currentSentence.grammarHints}
          sentenceEnglishText={currentSentence.englishText}
        />
      </div>
    </div>
  );
}

