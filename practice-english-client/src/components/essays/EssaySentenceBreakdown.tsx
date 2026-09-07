"use client";

import { EssaySentenceDto, VocabularyHint } from "@/types/essay";
import { Card } from "@/components/ui/card";

interface EssaySentenceBreakdownProps {
  sentences: EssaySentenceDto[];
  selectedSentenceIndex: number;
  onSelectSentence: (index: number) => void;
  onSelectVocab?: (vocab: VocabularyHint) => void;
}

export function EssaySentenceBreakdown({
  sentences,
  selectedSentenceIndex,
  onSelectSentence,
  onSelectVocab,
}: EssaySentenceBreakdownProps) {
  return (
    <Card className="rounded-2xl border-border/70 shadow-xs p-5 sm:p-7 space-y-4 bg-card">
      {/* Tiêu đề danh sách câu */}
      <div className="flex items-center justify-between border-b border-border/50 pb-3">
        <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Bấm vào câu bất kỳ để xem ngữ pháp & từ vựng
        </span>
        <span className="text-xs sm:text-sm font-semibold text-primary">
          {sentences.length} câu
        </span>
      </div>

      {/* Danh sách các câu trong bài luận */}
      <div className="space-y-3">
        {sentences.map((sentence) => {
          const isSelected = selectedSentenceIndex === sentence.orderIndex;

          return (
            <div
              key={sentence.id}
              onClick={() => onSelectSentence(sentence.orderIndex)}
              className={`group relative rounded-xl p-4 transition-all duration-200 cursor-pointer border ${
                isSelected
                  ? "border-primary bg-primary/5 shadow-xs ring-1 ring-primary/20"
                  : "border-transparent hover:border-border/80 hover:bg-muted/30"
              }`}
            >
              <div className="flex items-start gap-3.5">
                {/* Số thứ tự câu */}
                <span
                  className={`inline-flex items-center justify-center size-6 rounded-full text-xs font-bold shrink-0 mt-0.5 transition-colors ${
                    isSelected
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground group-hover:bg-primary/20 group-hover:text-primary"
                  }`}
                >
                  {sentence.orderIndex}
                </span>

                <div className="flex-1 space-y-2">
                  {/* Câu tiếng Anh gốc */}
                  <p
                    className={`text-base sm:text-lg leading-relaxed transition-colors ${
                      isSelected
                        ? "font-semibold text-foreground"
                        : "font-medium text-foreground/90 group-hover:text-foreground"
                    }`}
                  >
                    {sentence.englishText}
                  </p>

                  {/* Khi câu được chọn: hiển thị thêm bản dịch tiếng Việt ngay dưới để đối chiếu tức thì */}
                  {isSelected && (
                    <p className="text-sm sm:text-base text-muted-foreground leading-relaxed pt-2 border-t border-primary/20 animate-in fade-in-50 duration-200">
                      {sentence.vietnameseText}
                    </p>
                  )}

                  {/* Thẻ từ vựng nổi bật dưới câu */}
                  {sentence.vocabularyHints && sentence.vocabularyHints.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1.5">
                      {sentence.vocabularyHints.map((v, i) => (
                        <button
                          key={i}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectSentence(sentence.orderIndex);
                            onSelectVocab?.(v);
                          }}
                          className="inline-flex items-center gap-1.5 text-xs sm:text-sm px-2.5 py-1 rounded-lg bg-secondary/80 hover:bg-secondary text-secondary-foreground transition-colors cursor-pointer border border-border/40"
                        >
                          <span className="font-semibold text-primary">{v.word}</span>
                          <span className="text-xs text-muted-foreground">({v.meaning})</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
