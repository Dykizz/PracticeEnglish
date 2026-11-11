"use client";

import { Wand2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { ArticleParagraph, ArticleSentenceDto } from "@/types/article";
import { GrammarHint } from "@/types/practice";
import { VocabularyDto } from "@/types/vocabulary";
import { alignBilingualSentences, splitIntoSentences } from "@/lib/sentence-splitter";
import { countWords } from "@/lib/utils";
import { SentencePairItem } from "./SentencePairItem";
import { ParagraphRawTextareas } from "./ParagraphRawTextareas";
import { toast } from "sonner";

interface ParagraphCardProps {
  paragraph: ArticleParagraph;
  index: number;
  sentenceOffset?: number;
  canRemove: boolean;
  onRemove: () => void;
  onUpdate: (updated: ArticleParagraph) => void;
  activePlayerSentenceId: string | null;
  onTogglePlayer: (sentenceId: string) => void;
  generatingSentenceId?: string | null;
  onGenerateSentenceAudio?: (pIndex: number, sIndex: number) => void;
  previewAudioMap?: Record<string, string>;
}

export function ParagraphCard({
  paragraph,
  index,
  sentenceOffset = 0,
  canRemove,
  onRemove,
  onUpdate,
  activePlayerSentenceId,
  onTogglePlayer,
  generatingSentenceId,
  onGenerateSentenceAudio,
  previewAudioMap,
}: ParagraphCardProps) {
  const enSentencesCount = splitIntoSentences(paragraph.englishText).length;
  const viSentencesCount = splitIntoSentences(paragraph.vietnameseText).length;
  const isAligned =
    enSentencesCount > 0 &&
    viSentencesCount > 0 &&
    enSentencesCount === viSentencesCount;

  const handleParagraphTextChange = (field: "englishText" | "vietnameseText", value: string) => {
    const updated = { ...paragraph, [field]: value };
    const hasOnlyEmptySentence =
      !updated.sentences ||
      updated.sentences.length === 0 ||
      (updated.sentences.length === 1 &&
        !(updated.sentences[0].englishText || "").trim() &&
        !(updated.sentences[0].vietnameseText || "").trim());

    if (hasOnlyEmptySentence && value.trim()) {
      const otherVal = updated[field === "englishText" ? "vietnameseText" : "englishText"] || "";
      const existingIds = (updated.sentences || []).map((s) => s.id);
      const enToSplit = field === "englishText" ? value : otherVal;
      const viToSplit = field === "vietnameseText" ? value : otherVal;
      const autoSplit = alignBilingualSentences(enToSplit, viToSplit, index + 1, existingIds);
      if (autoSplit.length > 0) updated.sentences = autoSplit;
    }
    onUpdate(updated);
  };

  const handleAutoSplit = () => {
    const enText = paragraph.englishText || "";
    const viText = paragraph.vietnameseText || "";
    if (!enText.trim() && !viText.trim()) {
      toast.warning("Vui lòng nhập văn bản tiếng Anh hoặc tiếng Việt trước khi phân tách");
      return;
    }
    const existingIds = (paragraph.sentences || []).map((s) => s.id);
    const aligned = alignBilingualSentences(enText, viText, index + 1, existingIds);
    if (aligned.length === 0) {
      toast.warning("Không tìm thấy câu nào để phân tách");
      return;
    }
    onUpdate({ ...paragraph, sentences: aligned });
    toast.success(`Đã tự động phân tách thành ${aligned.length} cặp câu song ngữ`);
  };

  const handleAddSentence = () => {
    const newSentId = `s-${Date.now().toString(36)}-${(paragraph.sentences?.length || 0) + 1}`;
    const newSentence: ArticleSentenceDto = {
      id: newSentId,
      paragraphIndex: paragraph.paragraphIndex || index + 1,
      orderIndex: paragraph.sentences?.length || 0,
      englishText: "",
      vietnameseText: "",
    };
    onUpdate({ ...paragraph, sentences: [...(paragraph.sentences || []), newSentence] });
  };

  const handleRemoveSentence = (sIndex: number) => {
    onUpdate({
      ...paragraph,
      sentences: (paragraph.sentences || []).filter((_, idx) => idx !== sIndex),
    });
  };

  const handleSentenceChange = (
    sIndex: number,
    field: "englishText" | "vietnameseText",
    value: string
  ) => {
    const updatedSentences = [...(paragraph.sentences || [])];
    const target = updatedSentences[sIndex];
    if (field === "englishText") {
      updatedSentences[sIndex] = { ...target, englishText: value };
    } else {
      updatedSentences[sIndex] = { ...target, vietnameseText: value };
    }
    onUpdate({ ...paragraph, sentences: updatedSentences });
  };

  const handleSentenceGrammarChange = (sIndex: number, hints: GrammarHint[]) => {
    const updatedSentences = [...(paragraph.sentences || [])];
    updatedSentences[sIndex] = { ...updatedSentences[sIndex], grammarHints: hints };
    onUpdate({ ...paragraph, sentences: updatedSentences });
  };

  const handleSentenceVocabulariesChange = (sIndex: number, vocabularies: VocabularyDto[]) => {
    const updatedSentences = [...(paragraph.sentences || [])];
    updatedSentences[sIndex] = { ...updatedSentences[sIndex], vocabularies };
    onUpdate({ ...paragraph, sentences: updatedSentences });
  };

  return (
    <Card className="pt-0! rounded-3xl border border-border/80 bg-card/90 shadow-xs overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between py-3.5 px-5 sm:px-6 bg-muted/30 border-b border-border/60">
        <div className="flex items-center gap-2.5 flex-wrap">
          <Badge className="font-bold text-xs sm:text-sm px-3 py-0.5 rounded-lg">Đoạn {index + 1}</Badge>
          <span className="text-xs sm:text-sm text-muted-foreground font-medium">{countWords(paragraph.englishText)} từ</span>
          <span className="text-muted-foreground/40">•</span>
          <span className="text-xs sm:text-sm text-muted-foreground font-medium">{paragraph.sentences?.length || 0} câu đối chiếu</span>
          {paragraph.sentences && paragraph.sentences.length > 0 && (
            <Badge
              variant="outline"
              className={isAligned ? "border-emerald-500/40 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 text-xs" : "border-amber-500/40 text-amber-600 dark:text-amber-400 bg-amber-500/10 text-xs"}
            >
              {isAligned ? `Khớp 1:1 (${enSentencesCount} câu)` : `Lệch: En (${enSentencesCount}) - Vi (${viSentencesCount})`}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <Button type="button" variant="ghost" size="sm" onClick={handleAutoSplit} className="h-8 px-2.5 rounded-lg text-xs font-semibold text-primary hover:bg-primary/10 cursor-pointer gap-1">
            <Wand2 className="size-3.5" />
            <span className="hidden sm:inline">Tự động phân tách câu</span>
          </Button>
          {canRemove && (
            <Button type="button" variant="ghost" size="icon" onClick={onRemove} className="size-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer">
              <Trash2 className="size-4" />
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-5 sm:p-6 space-y-6">
        <ParagraphRawTextareas
          englishText={paragraph.englishText}
          vietnameseText={paragraph.vietnameseText}
          enSentencesCount={enSentencesCount}
          viSentencesCount={viSentencesCount}
          onParagraphTextChange={handleParagraphTextChange}
          onAutoSplit={handleAutoSplit}
        />

        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h4 className="text-sm sm:text-base font-semibold text-foreground/90">
              Chi tiết từng cặp câu đối chiếu ({paragraph.sentences?.length || 0})
            </h4>
            <Button type="button" variant="ghost" size="sm" onClick={handleAddSentence} className="h-9 px-3 rounded-xl text-sm font-semibold text-primary hover:bg-primary/10 cursor-pointer">
              <Plus className="size-4 mr-1" />
              <span>Thêm câu</span>
            </Button>
          </div>

          <div className="space-y-3">
            {paragraph.sentences?.map((sent, sIdx) => (
              <SentencePairItem
                key={sent.id || sIdx}
                sentence={sent}
                index={sIdx}
                globalNumber={sentenceOffset + sIdx + 1}
                canRemove={(paragraph.sentences?.length || 0) > 1}
                isPlayerOpen={activePlayerSentenceId === sent.id}
                isGeneratingAudio={generatingSentenceId === sent.id}
                onTogglePlayer={() => onTogglePlayer(sent.id)}
                onGenerateAudio={
                  onGenerateSentenceAudio
                    ? () => onGenerateSentenceAudio(index, sIdx)
                    : undefined
                }
                previewAudioUrl={previewAudioMap?.[sent.id]}
                onChange={(field, val) => handleSentenceChange(sIdx, field, val)}
                onVocabulariesChange={(vocabs) => handleSentenceVocabulariesChange(sIdx, vocabs)}
                onGrammarChange={(hints) => handleSentenceGrammarChange(sIdx, hints)}
                onRemove={() => handleRemoveSentence(sIdx)}
              />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
