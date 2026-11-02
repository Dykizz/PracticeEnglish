"use client";

import { Trash2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ContextSentence } from "@/types/vocabulary";
import {
  SentenceAudioControls,
  SentenceAudioPlayerInline,
} from "@/components/common/SentenceAudioControls";

interface SentencePairItemProps {
  sentence: ContextSentence;
  index: number;
  canRemove: boolean;
  isPlayerOpen: boolean;
  isGeneratingAudio?: boolean;
  onTogglePlayer: () => void;
  onGenerateAudio?: () => void;
  onChange: (field: "englishText" | "vietnameseText", value: string) => void;
  onRemove: () => void;
}

export function SentencePairItem({
  sentence,
  index,
  canRemove,
  isPlayerOpen,
  isGeneratingAudio = false,
  onTogglePlayer,
  onGenerateAudio,
  onChange,
  onRemove,
}: SentencePairItemProps) {
  const englishText = sentence.englishText ?? "";
  const vietnameseText = sentence.vietnameseText ?? "";
  const hasAudio = Boolean(sentence.audioUrl);

  return (
    <div className="p-4 sm:p-5 rounded-2xl border border-border/70 bg-card space-y-3.5 shadow-2xs transition-all hover:border-border group">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="size-6 rounded-md bg-muted flex items-center justify-center text-xs sm:text-sm text-foreground font-mono font-bold">
            {index + 1}
          </span>
          <span className="text-sm font-semibold text-foreground/80">
            Cặp câu song ngữ 
          </span>
          {hasAudio && (
            <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 text-xs font-semibold gap-1">
              <CheckCircle2 className="size-3" /> Đã có audio
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          {/* Cụm nút điều khiển audio: Sinh audio / Nghe thử */}
          <SentenceAudioControls
            audioUrl={sentence.audioUrl}
            isGenerating={isGeneratingAudio}
            isPlayerOpen={isPlayerOpen}
            onTogglePlayer={onTogglePlayer}
            onGenerateAudio={onGenerateAudio}
          />

          {/* Nút xóa câu (duy nhất 1 nút thùng rác, xóa câu đồng thời xóa audio) */}
          {canRemove && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onRemove}
              className="size-8.5 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer opacity-70 group-hover:opacity-100 transition-colors"
              title="Xóa cặp câu này"
            >
              <Trash2 className="size-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Thanh AudioPlayer inline kèm sóng âm (Waveform), mở khi Admin bấm 'Nghe thử' */}
      <SentenceAudioPlayerInline
        audioUrl={sentence.audioUrl}
        isOpen={isPlayerOpen}
        onClose={onTogglePlayer}
      />

      {/* Câu tiếng Anh */}
      <div className="space-y-1.5">
        <Textarea
          rows={2}
          value={englishText}
          onChange={(e) => onChange("englishText", e.target.value)}
          placeholder="Nhập câu tiếng Anh..."
          className="text-sm! md:text-base! font-medium rounded-xl leading-relaxed bg-background/50 min-h-[64px] p-3 resize-y"
        />
      </div>

      {/* Câu dịch tiếng Việt */}
      <div className="space-y-1.5">
        <Textarea
          rows={2}
          value={vietnameseText}
          onChange={(e) => onChange("vietnameseText", e.target.value)}
          placeholder="Nhập dòng phụ đề tiếng Việt..."
          className="text-sm! md:text-base! font-medium rounded-xl leading-relaxed bg-background/50 min-h-[64px] p-3 resize-y"
        />
      </div>
    </div>
  );
}
