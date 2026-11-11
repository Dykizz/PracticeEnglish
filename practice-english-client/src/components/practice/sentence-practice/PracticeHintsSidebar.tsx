"use client";

import { useState } from "react";
import { Lightbulb, ChevronDown, ChevronUp, Volume2, BookmarkPlus } from "lucide-react";
import { GrammarHint } from "@/types/practice";
import { VocabularyDto } from "@/types/vocabulary";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SaveToDeckModal } from "@/components/decks/dialogs/SaveToDeckModal";
import { getPartOfSpeechLabel } from "@/lib/vocabulary-json-helpers";
import { speakWord, speakSentence } from "@/lib/speech";

interface PracticeHintsSidebarProps {
  vocabularies?: VocabularyDto[];
  grammarHints?: GrammarHint[];
  sentenceEnglishText?: string;
}

const normalizeSentence = (text?: string | null) =>
  (text || "").trim().replace(/\s+/g, " ").toLowerCase();

export function PracticeHintsSidebar({
  vocabularies = [],
  grammarHints = [],
  sentenceEnglishText,
}: PracticeHintsSidebarProps) {
  // Mặc định thu gọn để khuyến khích người học tự suy nghĩ trước khi xem gợi ý
  const [showHints, setShowHints] = useState(false);
  const [selectedVocabToSave, setSelectedVocabToSave] = useState<VocabularyDto | null>(null);

  const totalVocabsCount = vocabularies.length;
  const hasHints = totalVocabsCount > 0 || grammarHints.length > 0;
  const totalHintsCount = totalVocabsCount + grammarHints.length;

  const playExampleAudio = (exampleText: string, audioUrl?: string | null) => {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.play().catch(() => speakSentence(exampleText));
      return;
    }
    speakSentence(exampleText);
  };

  if (!hasHints) {
    return (
      <div className="rounded-2xl border border-dashed border-border/70 p-4 text-center text-xs text-muted-foreground bg-muted/10">
        Câu này không có gợi ý từ vựng đặc biệt. Hãy tự tin dịch theo cách của bạn!
      </div>
    );
  }

  return (
    <>
      <Card className="rounded-2xl border-border/70 shadow-xs overflow-hidden pt-0 transition-all">
        <CardHeader
          onClick={() => setShowHints((prev) => !prev)}
          className="bg-muted/30 border-b border-border/60 py-3 px-4 sm:px-5 flex flex-row items-center justify-between cursor-pointer hover:bg-muted/50 transition-colors select-none"
        >
          <div className="flex items-center gap-2">
            <Lightbulb className="size-4 text-amber-500" />
            <span className="text-sm font-bold text-foreground">
              Gợi ý hỗ trợ dịch
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="text-[11px] font-medium text-muted-foreground border-border/70"
            >
              {totalHintsCount} gợi ý
            </Badge>
            {showHints ? (
              <ChevronUp className="size-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="size-4 text-muted-foreground" />
            )}
          </div>
        </CardHeader>

        {showHints && (
          <CardContent className="p-4 sm:p-5 space-y-4 animate-in fade-in-50 duration-200">
            {/* Hiển thị danh sách từ vựng liên kết First-class Vocabulary */}
            {vocabularies.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Từ vựng trọng tâm ({vocabularies.length})
                </span>
                <div className="space-y-2.5">
                  {vocabularies.map((v) => (
                    <div
                      key={v.id}
                      className="group rounded-2xl border border-border/60 bg-card p-3.5 space-y-2 shadow-2xs hover:border-primary/40 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0 flex items-baseline gap-x-2 gap-y-0.5 flex-wrap pt-0.5">
                          <span className="font-bold text-sm text-primary">
                            {v.word}
                          </span>
                          {v.phonetic && (
                            <span className="font-mono text-xs text-muted-foreground">
                              {v.phonetic}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {v.partOfSpeech && (
                            <Badge
                              variant="secondary"
                              className="text-[11px] font-medium px-2 py-0.5"
                            >
                              {getPartOfSpeechLabel(v.partOfSpeech)}
                            </Badge>
                          )}
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => speakWord(v.word)}
                            className="size-7 p-0 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 cursor-pointer"
                            title="Nghe phát âm từ vựng"
                          >
                            <Volume2 className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedVocabToSave(v)}
                            className="size-7 p-0 rounded-lg text-muted-foreground hover:text-emerald-600 hover:bg-emerald-500/10 cursor-pointer"
                            title="Lưu vào bộ thẻ (Deck)"
                          >
                            <BookmarkPlus className="size-3.5" />
                          </Button>
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm text-foreground/85 leading-relaxed font-medium">
                        {v.vietnameseMeaning}
                      </p>

                      {v.example?.trim() &&
                        (!sentenceEnglishText ||
                          normalizeSentence(v.example) !== normalizeSentence(sentenceEnglishText)) && (
                          <div className="rounded-xl bg-muted/40 border border-border/50 px-2.5 py-2 space-y-1 text-xs">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-foreground/90 leading-relaxed italic">
                                &ldquo;{v.example}&rdquo;
                              </p>
                              <button
                                type="button"
                                onClick={() =>
                                  playExampleAudio(v.example!, v.audioUrl || v.exampleAudioUrl)
                                }
                                className="size-5 rounded-full flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors cursor-pointer shrink-0 mt-0.5"
                                title="Nghe câu ví dụ"
                              >
                                <Volume2 className="size-3" />
                              </button>
                            </div>
                            {v.exampleVi?.trim() && (
                              <p className="text-muted-foreground">{v.exampleVi}</p>
                            )}
                          </div>
                        )}
                    </div>
                  ))}
                </div>
              </div>
            )}


            {grammarHints.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-border/40">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Cấu trúc câu mẫu
                </span>
                <div className="space-y-2">
                  {grammarHints.map((g, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-border/60 bg-muted/20 p-3 space-y-1 text-xs sm:text-sm"
                    >
                      <div className="font-semibold text-foreground font-mono bg-background p-2 rounded-lg border border-border/40 text-xs sm:text-sm">
                        {g.pattern}
                      </div>
                      <p className="text-muted-foreground pt-0.5 leading-relaxed">
                        {g.usage}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        )}
      </Card>

      {/* Modal lưu từ vựng vào bộ thẻ */}
      {selectedVocabToSave && (
        <SaveToDeckModal
          isOpen={Boolean(selectedVocabToSave)}
          onClose={() => setSelectedVocabToSave(null)}
          vocabulary={selectedVocabToSave}
        />
      )}
    </>
  );
}
