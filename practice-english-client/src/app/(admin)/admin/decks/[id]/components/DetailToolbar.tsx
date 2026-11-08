"use client";

import { Search, X, RotateCcw, Filter, LayoutGrid, Table, Plus, FileJson, Sparkles, Loader2, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CefrLevel, PartOfSpeech } from "@/types/context-article";
import { DeckViewMode } from "@/types/deck";
import { PART_OF_SPEECH_MAP, CEFR_LEVEL_MAP } from "@/lib/vocabulary-json-helpers";

const CEFR_ITEMS: Record<string, string> = {
  all: "Tất cả cấp độ",
  [CefrLevel.A1]: `A1 (${CEFR_LEVEL_MAP[CefrLevel.A1]})`, [CefrLevel.A2]: `A2 (${CEFR_LEVEL_MAP[CefrLevel.A2]})`,
  [CefrLevel.B1]: `B1 (${CEFR_LEVEL_MAP[CefrLevel.B1]})`, [CefrLevel.B2]: `B2 (${CEFR_LEVEL_MAP[CefrLevel.B2]})`,
  [CefrLevel.C1]: `C1 (${CEFR_LEVEL_MAP[CefrLevel.C1]})`, [CefrLevel.C2]: `C2 (${CEFR_LEVEL_MAP[CefrLevel.C2]})`,
};

const POS_ITEMS: Record<string, string> = {
  all: "Tất cả từ loại",
  [PartOfSpeech.Noun]: `${PART_OF_SPEECH_MAP[PartOfSpeech.Noun]} (Noun)`, [PartOfSpeech.Verb]: `${PART_OF_SPEECH_MAP[PartOfSpeech.Verb]} (Verb)`,
  [PartOfSpeech.Adjective]: `${PART_OF_SPEECH_MAP[PartOfSpeech.Adjective]} (Adj)`, [PartOfSpeech.Adverb]: `${PART_OF_SPEECH_MAP[PartOfSpeech.Adverb]} (Adv)`,
  [PartOfSpeech.Phrase]: `${PART_OF_SPEECH_MAP[PartOfSpeech.Phrase]} (Phrase)`, [PartOfSpeech.Idiom]: `${PART_OF_SPEECH_MAP[PartOfSpeech.Idiom]} (Idiom)`,
};

interface DetailToolbarProps {
  searchTerm: string;
  onSearchChange: (val: string) => void;
  selectedCefr: CefrLevel | "all";
  onCefrChange: (val: CefrLevel | "all") => void;
  selectedPartOfSpeech: PartOfSpeech | "all";
  onPartOfSpeechChange: (val: PartOfSpeech | "all") => void;
  viewMode: DeckViewMode;
  onViewModeChange: (mode: DeckViewMode) => void;
  onReset: () => void;
  totalCount: number;
  onOpenCreateWord?: () => void;
  onOpenImportJson?: () => void;
  audioCount?: number;
  totalExampleSentences?: number;
  isGeneratingBulkAudio?: boolean;
  onBulkGenerateAudio?: () => void;
  onCancelBulkAudio?: () => void;
  isCancellingBulkAudio?: boolean;
}

export function DetailToolbar({
  searchTerm, onSearchChange, selectedCefr, onCefrChange, selectedPartOfSpeech, onPartOfSpeechChange,
  viewMode, onViewModeChange, onReset, totalCount, onOpenCreateWord, onOpenImportJson,
  audioCount = 0, totalExampleSentences = 0, isGeneratingBulkAudio = false, onBulkGenerateAudio,
  onCancelBulkAudio, isCancellingBulkAudio = false,
}: DetailToolbarProps) {
  const isFiltered =
    searchTerm.trim().length > 0 ||
    selectedCefr !== "all" ||
    selectedPartOfSpeech !== "all";

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-card border border-border/80 shadow-2xs">
      <div className="flex flex-1 flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm từ, phiên âm, nghĩa tiếng Việt..."
            className="pl-9 pr-8 h-9 text-xs rounded-xl bg-muted/40 border-border/70 focus-visible:bg-background"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Xóa từ khóa"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        <div className="w-[150px]">
          <Select<string>
            items={CEFR_ITEMS}
            value={selectedCefr}
            onValueChange={(val) => onCefrChange((val as CefrLevel | "all") || "all")}
          >
            <SelectTrigger className="h-9 text-xs rounded-xl bg-muted/40 border-border/70">
              <div className="flex items-center gap-1.5 truncate">
                <Filter className="size-3.5 text-muted-foreground shrink-0" />
                <SelectValue placeholder="Cấp độ" />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              {Object.entries(CEFR_ITEMS).map(([val, label]) => (
                <SelectItem key={val} value={val}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="w-[160px]">
          <Select<string>
            items={POS_ITEMS}
            value={selectedPartOfSpeech}
            onValueChange={(val) => onPartOfSpeechChange((val as PartOfSpeech | "all") || "all")}
          >
            <SelectTrigger className="h-9 text-xs rounded-xl bg-muted/40 border-border/70">
              <SelectValue placeholder="Từ loại" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              {Object.entries(POS_ITEMS).map(([val, label]) => (
                <SelectItem key={val} value={val}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isFiltered && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="h-9 px-2.5 text-xs text-muted-foreground hover:text-foreground rounded-xl gap-1 cursor-pointer"
          >
            <RotateCcw className="size-3.5" />
            <span>Đặt lại</span>
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5 self-end sm:self-center">
        <Badge
          variant="secondary"
          className={cn(
            "text-xs font-semibold px-2.5 py-1 rounded-full border transition-colors hidden md:inline-flex items-center gap-1.5",
            isGeneratingBulkAudio
              ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30"
              : audioCount > 0 && audioCount === totalExampleSentences
              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20"
              : "bg-primary/10 text-primary border-primary/20"
          )}
        >
          {isGeneratingBulkAudio && <Loader2 className="size-3 animate-spin text-amber-600 dark:text-amber-400 shrink-0" />}
          <span>{totalCount} từ vựng</span>
          {totalExampleSentences > 0 && (
            <span>
              {" • "}
              {isGeneratingBulkAudio ? "Đang sinh " : ""}
              {audioCount}/{totalExampleSentences} audio ví dụ
            </span>
          )}
        </Badge>

        {totalExampleSentences > 0 && (
          isGeneratingBulkAudio ? (
            onCancelBulkAudio && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onCancelBulkAudio}
                disabled={isCancellingBulkAudio}
                className="rounded-xl h-8 text-xs gap-1.5 font-medium text-destructive hover:bg-destructive/10 border-destructive/30 cursor-pointer"
                title="Dừng tiến trình sinh audio ngầm"
              >
                {isCancellingBulkAudio ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Square className="size-3 fill-destructive" />
                )}
                <span>{isCancellingBulkAudio ? "Đang dừng..." : "Dừng sinh audio"}</span>
              </Button>
            )
          ) : onBulkGenerateAudio ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onBulkGenerateAudio}
              disabled={audioCount === totalExampleSentences}
              className="rounded-xl h-8 text-xs gap-1.5 font-medium text-emerald-700 dark:text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/10 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              title={
                audioCount === totalExampleSentences
                  ? "Tất cả câu ví dụ đều đã có audio"
                  : "Sinh giọng đọc Kokoro AI cho các câu ví dụ chưa có audio"
              }
            >
              <Sparkles className="size-3.5 text-amber-500" />
              <span>Sinh audio ví dụ</span>
            </Button>
          ) : null
        )}

        <div className="flex items-center p-0.5 rounded-xl bg-muted/50 border border-border/70">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onViewModeChange(DeckViewMode.Grid)}
            className={cn("size-7.5 rounded-lg cursor-pointer", viewMode === DeckViewMode.Grid ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground")}
            title="Xem dạng thẻ từ vựng trực quan"
          >
            <LayoutGrid className="size-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onViewModeChange(DeckViewMode.Table)}
            className={cn("size-7.5 rounded-lg cursor-pointer", viewMode === DeckViewMode.Table ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground")}
            title="Xem dạng bảng chi tiết"
          >
            <Table className="size-3.5" />
          </Button>
        </div>

        {onOpenImportJson && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenImportJson}
            className="rounded-xl h-8 text-xs gap-1.5 font-medium cursor-pointer"
          >
            <FileJson className="size-3.5 text-amber-500" />
            <span className="hidden sm:inline">Nhập JSON</span>
          </Button>
        )}

        {onOpenCreateWord && (
          <Button
            type="button"
            size="sm"
            onClick={onOpenCreateWord}
            className="rounded-xl h-8 text-xs gap-1.5 font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs cursor-pointer"
          >
            <Plus className="size-3.5" />
            <span>Thêm từ mới</span>
          </Button>
        )}
      </div>
    </div>
  );
}

