"use client";

import { useState } from "react";
import { Volume2, Languages, Eye, BookOpen, Lightbulb, Link2 } from "lucide-react";
import { VocabularyItem } from "@/types/vocabulary";
import { ArticleDetailDto, ArticleParagraph } from "@/types/article";
import { getPartOfSpeechLabel } from "@/lib/vocabulary-json-helpers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface ArticlePreviewTabProps {
  article: Partial<ArticleDetailDto> & {
    paragraphs?: ArticleParagraph[];
  };
}

export function ArticlePreviewTab({ article }: ArticlePreviewTabProps) {
  const vocabList = article.vocabularies || [];
  const [selectedVocab, setSelectedVocab] = useState<VocabularyItem | null>(null);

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

        {article.promptHtml && (
          <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 text-sm sm:text-base text-foreground leading-relaxed">
            <div className="text-xs font-bold text-primary mb-1.5 uppercase tracking-wider">
              Đề bài / Bối cảnh:
            </div>
            <div
              dangerouslySetInnerHTML={{ __html: article.promptHtml }}
              className="space-y-1.5 [&_p]:leading-relaxed"
            />
          </div>
        )}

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
                {para.sentences?.map((sent, sIdx: number) => (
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

                    {sent.grammarHints && sent.grammarHints.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-2 pl-3.5">
                        {sent.grammarHints.map((g: { pattern: string; usage?: string }, gIdx: number) => (
                          <span
                            key={gIdx}
                            className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20 font-medium"
                          >
                            <Languages className="size-3 shrink-0" />
                            <strong className="font-semibold text-purple-800 dark:text-purple-200">{g.pattern}</strong>
                            {g.usage && <span className="opacity-80">({g.usage})</span>}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))
        )}
      </div>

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
                className="p-4.5 rounded-2xl border border-border/70 bg-card/60 hover:bg-muted/30 transition-all hover:border-border space-y-3 flex flex-col justify-between shadow-2xs group"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-heading font-bold text-base sm:text-lg text-foreground tracking-tight">
                        {v.word}
                      </h3>
                      {v.phonetic && (
                        <span className="text-xs text-muted-foreground font-mono">
                          {v.phonetic}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Badge variant="outline" className="text-xs font-semibold px-2 py-0.5">
                        {v.cefrLevel} • {getPartOfSpeechLabel(v.partOfSpeech)}
                      </Badge>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setSelectedVocab(v)}
                        className="size-7.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 cursor-pointer transition-colors"
                        title="Xem chi tiết toàn bộ từ vựng"
                      >
                        <Eye className="size-3.5" />
                      </Button>
                    </div>
                  </div>

                  <div className="text-sm sm:text-base font-bold text-primary leading-snug">
                    {v.vietnameseMeaning}
                  </div>

                  {(v.example || v.exampleVi) && (
                    <div className="p-2.5 rounded-xl bg-muted/50 border border-border/50 text-xs sm:text-sm space-y-1">
                      {v.example && (
                        <p className="font-medium text-foreground leading-relaxed">
                          &ldquo;{v.example}&rdquo;
                        </p>
                      )}
                      {v.exampleVi && (
                        <p className="text-xs text-muted-foreground italic leading-relaxed pl-2 border-l-2 border-primary/30">
                          {v.exampleVi}
                        </p>
                      )}
                    </div>
                  )}

                  {v.englishDefinition && (
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                      {v.englishDefinition}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-border/40 flex-wrap text-xs">
                  {v.mnemonic && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md truncate max-w-full">
                      <Lightbulb className="size-3 shrink-0" />
                      <span className="truncate">Mẹo: {v.mnemonic}</span>
                    </span>
                  )}
                  {v.collocations && v.collocations.length > 0 && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-700 dark:text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-md">
                      <Link2 className="size-3 shrink-0" />
                      <span>{v.collocations.length} cụm từ</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <VocabularyDetailModal
        vocab={selectedVocab}
        isOpen={Boolean(selectedVocab)}
        onClose={() => setSelectedVocab(null)}
      />
    </div>
  );
}

/**
 * Subcomponent nội bộ: Modal xem chi tiết từ vựng
 */
function VocabularyDetailModal({
  vocab,
  isOpen,
  onClose,
}: {
  vocab: VocabularyItem | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!vocab) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xl w-[95vw] max-h-[90vh] flex flex-col p-6 sm:p-7 rounded-3xl gap-4 overflow-y-auto">
        <DialogHeader className="gap-2 pb-3 border-b border-border/50 text-left">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <DialogTitle className="text-2xl font-heading font-bold text-foreground tracking-tight">
              {vocab.word}
            </DialogTitle>
            <div className="flex items-center gap-1.5">
              <Badge variant="secondary" className="font-semibold text-xs">
                {getPartOfSpeechLabel(vocab.partOfSpeech)}
              </Badge>
              <Badge variant="outline" className="font-semibold text-xs text-primary border-primary/30">
                {vocab.cefrLevel}
              </Badge>
            </div>
          </div>
          {vocab.phonetic && (
            <div className="text-sm text-muted-foreground font-mono">
              {vocab.phonetic}
            </div>
          )}
        </DialogHeader>

        <div className="space-y-4 text-sm">
          {/* Nghĩa tiếng Việt & Định nghĩa */}
          <div className="p-4 rounded-2xl bg-primary/5 border border-primary/15 space-y-1.5">
            <span className="text-xs uppercase font-bold text-primary tracking-wider">Nghĩa tiếng Việt</span>
            <div className="text-base sm:text-lg font-bold text-foreground">
              {vocab.vietnameseMeaning}
            </div>
            {vocab.englishDefinition && (
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed pt-1.5 border-t border-primary/10">
                {vocab.englishDefinition}
              </p>
            )}
          </div>

          {/* Ví dụ & dịch ví dụ */}
          {(vocab.example || vocab.exampleVi) && (
            <div className="p-4 rounded-2xl bg-muted/40 border border-border/60 space-y-2">
              <span className="text-xs uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1.5">
                <BookOpen className="size-3.5" />
                Câu ví dụ ngữ cảnh
              </span>
              {vocab.example && (
                <p className="font-medium text-foreground text-sm sm:text-base leading-relaxed">
                  &ldquo;{vocab.example}&rdquo;
                </p>
              )}
              {vocab.exampleVi && (
                <p className="text-xs sm:text-sm text-muted-foreground italic leading-relaxed pl-3 border-l-2 border-primary/40">
                  {vocab.exampleVi}
                </p>
              )}
            </div>
          )}

          {/* Cụm từ hay đi kèm (Collocations) */}
          {vocab.collocations && vocab.collocations.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1.5">
                <Link2 className="size-3.5 text-indigo-500" />
                Cụm từ hay đi kèm (Collocations)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {vocab.collocations.map((c, i) => (
                  <Badge key={i} variant="outline" className="px-2.5 py-1 text-xs font-medium bg-background">
                    {c}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Mẹo ghi nhớ nhanh (Mnemonic) */}
          {vocab.mnemonic && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-900 dark:text-amber-200 space-y-1">
              <span className="text-xs uppercase font-bold tracking-wider flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                <Lightbulb className="size-3.5" />
                Mẹo ghi nhớ nhanh
              </span>
              <p className="text-xs sm:text-sm leading-relaxed italic">
                {vocab.mnemonic}
              </p>
            </div>
          )}
        </div>

        <DialogFooter className="pt-2 border-t border-border/50">
          <Button type="button" variant="outline" onClick={onClose} className="rounded-xl h-9.5 px-4 font-semibold text-xs sm:text-sm cursor-pointer">
            Đóng
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
