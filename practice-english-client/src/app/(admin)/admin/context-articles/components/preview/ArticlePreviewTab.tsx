"use client";

import { Volume2 } from "lucide-react";
import { ContextArticle, ContextParagraph, ContextSentence } from "@/types/vocabulary";
import { Badge } from "@/components/ui/badge";

interface ArticlePreviewTabProps {
  article: Partial<ContextArticle> & {
    paragraphs?: ContextParagraph[];
  };
}

export function ArticlePreviewTab({ article }: ArticlePreviewTabProps) {
  const vocabList = article.vocabularies || [];
  return (
    <div className="space-y-6">
      <div className="p-6 rounded-3xl border border-border/80 bg-gradient-to-br from-card via-card/70 to-primary/5 shadow-xs space-y-4">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge
            variant="outline"
            className="bg-primary/10 text-primary border-primary/20 text-xs sm:text-sm font-bold"
          >
            {article.topicName || "Chủ đề chưa đặt"}
          </Badge>
          <Badge variant="secondary" className="text-xs sm:text-sm font-semibold">
            {article.level || "Intermediate"}
          </Badge>
          <span className="text-xs sm:text-sm text-muted-foreground font-medium">
            {article.readTimeMinutes ? `${article.readTimeMinutes} phút đọc` : "3 phút đọc"}
          </span>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-foreground tracking-tight">
            {article.titleEn || "Chưa có tiêu đề tiếng Anh"}
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground font-medium mt-1.5 italic">
            {article.titleVi || "Chưa có tiêu đề tiếng Việt"}
          </p>
        </div>

        {article.summary && (
          <div className="p-4 rounded-2xl bg-muted/40 border border-border/60 text-sm sm:text-base text-muted-foreground leading-relaxed">
            {article.summary}
          </div>
        )}
      </div>

      <div className="p-6 sm:p-8 rounded-3xl border border-border/80 bg-card shadow-xs space-y-8">
        <div className="flex items-center justify-between pb-3 border-b border-border/60">
          <h2 className="font-heading font-bold text-base sm:text-lg text-foreground">
            Mô phỏng Chế độ Đọc Song Ngữ Phụ Đề
          </h2>
          <span className="text-xs sm:text-sm text-muted-foreground font-medium">
            {article.paragraphs?.length || 0} đoạn văn
          </span>
        </div>

        {(!article.paragraphs || article.paragraphs.length === 0) ? (
          <div className="py-8 text-center text-sm text-muted-foreground italic">
            Chưa có đoạn văn nào để xem trước. Vui lòng chuyển sang Tab &ldquo;Đoạn văn & Câu song ngữ&rdquo; để thêm nội dung.
          </div>
        ) : (
          article.paragraphs.map((para, pIdx) => (
            <section key={para.id || pIdx} className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className="text-xs sm:text-sm font-bold uppercase tracking-wider text-primary border-primary/30"
                >
                  Đoạn {pIdx + 1}
                </Badge>
                <div className="flex-1 h-[1px] bg-border/60" />
              </div>

              <div className="space-y-2.5">
                {para.sentences?.map((sent: ContextSentence, sIdx: number) => (
                  <div
                    key={sent.id || sIdx}
                    className="py-3 px-4 rounded-xl hover:bg-muted/40 transition-colors border border-transparent hover:border-border/50 group"
                  >
                    <div className="text-base sm:text-lg font-medium text-foreground leading-relaxed flex items-start justify-between gap-3">
                      <span>
                        {sent.englishText || (
                          <span className="opacity-40 italic">Chưa nhập câu tiếng Anh</span>
                        )}
                      </span>
                      {sent.audioUrl && (
                        <span className="inline-flex items-center text-xs text-emerald-600 dark:text-emerald-400 font-semibold gap-1 shrink-0 pt-1" title="Có audio phát âm">
                          <Volume2 className="size-3.5" /> Có audio
                        </span>
                      )}
                    </div>

                    {sent.vietnameseText && (
                      <div className="mt-1.5 sm:mt-2 text-sm sm:text-base font-normal text-muted-foreground italic pl-3.5 border-l-2 border-primary/40 leading-relaxed">
                        {sent.vietnameseText}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))
        )}
      </div>

      {/* Danh sách từ vựng xem trước */}
      {vocabList.length > 0 && (
        <div className="p-6 rounded-3xl border border-border/80 bg-card shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-border/60">
            <h2 className="font-heading font-bold text-base sm:text-lg text-foreground">
              Từ vựng mục tiêu đã cấu hình ({vocabList.length} từ)
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {vocabList.map((v) => (
              <div
                key={v.id}
                className="p-4 rounded-2xl border border-border/70 bg-muted/20 space-y-2 hover:bg-muted/30 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-heading font-bold text-base sm:text-lg text-foreground">
                    {v.word}
                  </span>
                  <Badge variant="outline" className="text-xs font-semibold px-2 py-0.5">
                    {v.cefrLevel} • {v.partOfSpeech}
                  </Badge>
                </div>
                {v.phonetic && (
                  <div className="text-xs sm:text-sm text-muted-foreground font-mono">
                    {v.phonetic}
                  </div>
                )}
                <div className="text-sm sm:text-base font-bold text-primary leading-snug">
                  {v.vietnameseMeaning}
                </div>
                {v.englishDefinition && (
                  <div className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {v.englishDefinition}
                  </div>
                )}
                {v.mnemonic && (
                  <div className="text-xs sm:text-sm text-amber-700 dark:text-amber-400 italic pt-1 border-t border-border/40">
                    Mẹo nhớ: {v.mnemonic}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
