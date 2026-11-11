"use client";

import { Volume2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { VocabularyItem, CefrLevel, PartOfSpeech } from "@/types/vocabulary";
import {
  getCefrBadgeStyle,
  PART_OF_SPEECH_MAP,
  CEFR_LEVEL_MAP,
} from "@/lib/vocabulary-json-helpers";
import { cn } from "@/lib/utils";
import { VocabularyExamplesSection } from "./VocabularyExamplesSection";

const CEFR_SELECT_ITEMS = Object.fromEntries(
  (Object.entries(CEFR_LEVEL_MAP) as [CefrLevel, string][]).map(([lvl, label]) => [
    lvl,
    `${lvl} - ${label}`,
  ])
);

interface VocabularyCardProps {
  item: VocabularyItem;
  index: number;
  sentenceLabel?: string;
  canRemove: boolean;
  isPlaying: boolean;
  isPlayerOpen: boolean;
  isGeneratingAudio: boolean;
  onPlayAudio: () => void;
  onTogglePlayer: () => void;
  onGenerateAudio: () => void;
  onRemoveAudio: () => void;
  previewAudioUrl?: string | null;
  onRemove: () => void;
  onFieldChange: <K extends keyof VocabularyItem>(field: K, value: VocabularyItem[K]) => void;
}

export function VocabularyCard({
  item, index, sentenceLabel, canRemove, isPlaying, isPlayerOpen, isGeneratingAudio,
  onPlayAudio, onTogglePlayer, onGenerateAudio, onRemoveAudio, previewAudioUrl, onRemove, onFieldChange,
}: VocabularyCardProps) {
  return (
    <Card className="pt-0! rounded-3xl border border-border/80 bg-card/90 shadow-xs overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between py-4 px-5 sm:px-6 bg-muted/30 border-b border-border/60">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="size-7 rounded-lg bg-primary/10 text-primary font-bold text-sm flex items-center justify-center">
            #{index + 1}
          </span>
          <span className="font-heading font-bold text-base sm:text-lg text-foreground">
            {item.word || "Từ vựng chưa đặt tên"}
          </span>
          {sentenceLabel && (
            <Badge variant="secondary" className="text-xs font-semibold px-2.5 py-0.5 rounded-md">
              {sentenceLabel}
            </Badge>
          )}
          {item.cefrLevel && (
            <Badge variant="outline" className={cn("text-xs sm:text-sm font-bold px-3 py-0.5 border", getCefrBadgeStyle(item.cefrLevel))}>
              {item.cefrLevel}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onPlayAudio}
            className="h-9 px-3 rounded-xl text-sm gap-1.5 text-muted-foreground hover:text-primary cursor-pointer"
            title="Phát âm thử từ này"
          >
            <Volume2 className="size-4" />
            <span>{isPlaying ? "Đang đọc..." : "Phát âm"}</span>
          </Button>

          {canRemove && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onRemove}
              className="size-9 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
              title="Xóa từ này"
            >
              <Trash2 className="size-4" />
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="sm:col-span-1 space-y-1.5">
            <label className="text-sm sm:text-base font-semibold text-foreground/90 block">
              Từ vựng <span className="text-destructive">*</span>
            </label>
            <Input
              value={item.word}
              onChange={(e) => onFieldChange("word", e.target.value)}
              maxLength={100}
              required
              placeholder="e.g. serendipity"
              className="rounded-xl h-11 text-base md:text-base font-medium bg-background"
            />
          </div>

          <div className="sm:col-span-1 space-y-1.5">
            <label className="text-sm sm:text-base font-semibold text-foreground/90 block">
              Phiên âm
            </label>
            <Input
              value={item.phonetic || ""}
              onChange={(e) => onFieldChange("phonetic", e.target.value)}
              maxLength={100}
              placeholder="e.g. /ˌser.ənˈdɪp.ə.ti/"
              className="rounded-xl h-11 text-base md:text-base bg-background"
            />
          </div>

          <div className="sm:col-span-1 space-y-1.5">
            <label className="text-sm sm:text-base font-semibold text-foreground/90 block">
              Từ loại
            </label>
            <Select
              items={PART_OF_SPEECH_MAP}
              value={item.partOfSpeech}
              onValueChange={(val) =>
                val && onFieldChange("partOfSpeech", val as VocabularyItem["partOfSpeech"])
              }
            >
              <SelectTrigger className="w-full rounded-xl h-11 text-base md:text-base bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.entries(PART_OF_SPEECH_MAP) as [PartOfSpeech, string][]).map(([val, label]) => (
                  <SelectItem key={val} value={val} className="text-sm sm:text-base">
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="sm:col-span-1 space-y-1.5">
            <label className="text-sm sm:text-base font-semibold text-foreground/90 block">
              Cấp độ
            </label>
            <Select
              items={CEFR_SELECT_ITEMS}
              value={item.cefrLevel}
              onValueChange={(val) =>
                val && onFieldChange("cefrLevel", val as CefrLevel)
              }
            >
              <SelectTrigger className="w-full rounded-xl h-11 text-base md:text-base bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.entries(CEFR_LEVEL_MAP) as [CefrLevel, string][]).map(([lvl, label]) => (
                  <SelectItem key={lvl} value={lvl} className="text-sm sm:text-base">
                    {lvl} - {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm sm:text-base font-semibold text-foreground/90 block">
              Nghĩa Tiếng Việt cốt lõi <span className="text-destructive">*</span>
            </label>
            <Input
              value={item.vietnameseMeaning}
              onChange={(e) => onFieldChange("vietnameseMeaning", e.target.value)}
              maxLength={300}
              required
              placeholder="e.g. Duyên may bất ngờ, sự tình cờ may mắn"
              className="rounded-xl h-11 text-base md:text-base font-medium bg-background"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm sm:text-base font-semibold text-foreground/90 block">
              Định nghĩa Tiếng Anh
            </label>
            <Input
              value={item.englishDefinition || ""}
              onChange={(e) => onFieldChange("englishDefinition", e.target.value)}
              placeholder="e.g. Finding valuable things by chance..."
              className="rounded-xl h-11 text-base md:text-base font-medium bg-background"
            />
          </div>
        </div>

        <VocabularyExamplesSection
          item={item}
          isPlayerOpen={isPlayerOpen}
          isGeneratingAudio={isGeneratingAudio}
          onTogglePlayer={onTogglePlayer}
          onGenerateAudio={onGenerateAudio}
          onRemoveAudio={onRemoveAudio}
          previewAudioUrl={previewAudioUrl}
          onFieldChange={onFieldChange}
        />
      </CardContent>
    </Card>
  );
}
