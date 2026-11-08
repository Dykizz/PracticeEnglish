"use client";

import { Volume2, Eye, Pencil, Trash2, Plus, FileJson, BookA, Lightbulb, ArrowUp, ArrowDown, Sparkles, Loader2, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { VocabularyDto } from "@/types/context-article";
import { getCefrBadgeStyle, getPartOfSpeechLabel } from "@/lib/vocabulary-json-helpers";
import { speakWord } from "@/lib/speech";
import { cn } from "@/lib/utils";

export interface DetailTableProps {
  words: VocabularyDto[];
  onViewDetail: (word: VocabularyDto) => void;
  onEditWord: (word: VocabularyDto) => void;
  onRemoveWord: (word: VocabularyDto) => void;
  onOpenCreateWord: () => void;
  onOpenImportJson: () => void;
  startIndex?: number;
  totalCount?: number;
  isReordering?: boolean;
  onReorderWord?: (vocabId: string, direction: "up" | "down") => void;
  playingWordId?: string | null;
  generatingVocabIds?: Record<string, boolean>;
  onPlayExampleAudio?: (word: VocabularyDto) => void;
  onGenerateAudio?: (vocabId: string) => void;
}

export function DetailTable({
  words, onViewDetail, onEditWord, onRemoveWord, onOpenCreateWord, onOpenImportJson,
  startIndex = 0, totalCount = 0, isReordering = false, onReorderWord,
  playingWordId = null, generatingVocabIds = {}, onPlayExampleAudio, onGenerateAudio,
}: DetailTableProps) {
  if (words.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-border/80 bg-card/60 p-10 sm:p-14 text-center space-y-4">
        <div className="size-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
          <BookA className="size-7" />
        </div>
        <div className="space-y-1 max-w-md mx-auto">
          <h3 className="text-base font-bold text-foreground">Chưa có từ vựng nào trong bộ thẻ này</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Bạn có thể thêm từ vựng mới bằng biểu mẫu trực quan hoặc nhập hàng loạt từ JSON.
          </p>
        </div>
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onOpenImportJson} className="rounded-xl text-xs h-9 gap-1.5 cursor-pointer">
            <FileJson className="size-3.5 text-amber-500" />
            <span>Nhập danh sách JSON</span>
          </Button>
          <Button type="button" size="sm" onClick={onOpenCreateWord} className="rounded-xl text-xs h-9 gap-1.5 font-semibold bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer shadow-xs">
            <Plus className="size-4" />
            <span>Thêm từ vựng đầu tiên</span>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-2xs">
      <Table>
        <TableHeader className="bg-muted/40">
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-12 text-center text-xs font-bold">#</TableHead>
            <TableHead className="text-xs font-bold">Từ vựng & Phiên âm</TableHead>
            <TableHead className="text-xs font-bold w-20 text-center">Cấp độ</TableHead>
            <TableHead className="text-xs font-bold w-24">Từ loại</TableHead>
            <TableHead className="text-xs font-bold">Nghĩa tiếng Việt</TableHead>
            <TableHead className="text-xs font-bold hidden lg:table-cell w-32 text-center">Collocations</TableHead>
            <TableHead className="text-xs font-bold w-28 text-right pr-4">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {words.map((word, index) => (
            <TableRow key={word.id} className="hover:bg-muted/30 transition-colors group">
              <TableCell className="text-center text-xs text-muted-foreground font-mono">
                {startIndex + index + 1}
              </TableCell>

              <TableCell>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => speakWord(word.word)}
                    className="size-7 rounded-lg text-primary bg-primary/10 hover:bg-primary/20 shrink-0 cursor-pointer"
                    title="Phát âm từ vựng"
                  >
                    <Volume2 className="size-3.5" />
                  </Button>
                  <div>
                    <span className="font-bold text-sm text-foreground block group-hover:text-primary transition-colors">
                      {word.word}
                    </span>
                    {word.phonetic && (
                      <span className="text-[11px] text-muted-foreground font-mono">
                        {word.phonetic}
                      </span>
                    )}
                  </div>
                </div>
              </TableCell>

              <TableCell className="text-center">
                <Badge
                  variant="outline"
                  className={cn("text-[10px] px-2 py-0.5 border font-bold shadow-2xs", getCefrBadgeStyle(word.cefrLevel))}
                >
                  {word.cefrLevel}
                </Badge>
              </TableCell>

              <TableCell className="text-xs text-muted-foreground font-medium">
                {getPartOfSpeechLabel(word.partOfSpeech)}
              </TableCell>

              <TableCell>
                <div className="space-y-0.5 max-w-sm">
                  <p className="text-xs font-medium text-foreground line-clamp-1">
                    {word.vietnameseMeaning}
                  </p>
                  {word.example && (
                    <div className="flex items-center justify-between gap-1.5 pt-0.5">
                      <p className="text-[11px] text-muted-foreground italic line-clamp-1 flex-1">
                        &quot;{word.example}&quot;
                      </p>
                      {word.exampleAudioUrl || word.audioUrl ? (
                        <div className="flex items-center gap-0.5 shrink-0">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => onPlayExampleAudio?.(word)}
                            className={cn(
                              "size-6 rounded-md shrink-0 cursor-pointer",
                              playingWordId === word.id
                                ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 animate-pulse"
                                : "text-emerald-600 hover:text-emerald-700 hover:bg-emerald-500/15"
                            )}
                            title="Nghe audio câu ví dụ"
                          >
                            <Volume2 className="size-3" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={Boolean(generatingVocabIds?.[word.id])}
                            onClick={() => onGenerateAudio?.(word.id)}
                            className="size-6 rounded-md text-muted-foreground hover:text-amber-600 hover:bg-amber-500/10 cursor-pointer"
                            title="Sinh lại audio AI"
                          >
                            {generatingVocabIds?.[word.id] ? (
                              <Loader2 className="size-2.5 animate-spin text-amber-600" />
                            ) : (
                              <RotateCw className="size-2.5" />
                            )}
                          </Button>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          disabled={Boolean(generatingVocabIds?.[word.id])}
                          onClick={() => onGenerateAudio?.(word.id)}
                          className="h-5.5 px-1.5 text-[10px] rounded-md border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 gap-1 shrink-0 font-medium cursor-pointer"
                          title="Sinh audio bằng Kokoro AI"
                        >
                          {generatingVocabIds?.[word.id] ? (
                            <Loader2 className="size-2.5 animate-spin text-emerald-600" />
                          ) : (
                            <Sparkles className="size-2.5 text-amber-500" />
                          )}
                          <span>Sinh audio</span>
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </TableCell>

              <TableCell className="hidden lg:table-cell text-center">
                <div className="flex items-center justify-center gap-1.5">
                  {word.collocations && word.collocations.length > 0 ? (
                    <Badge
                      variant="outline"
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-muted/50 border-border/70 text-foreground"
                      title={`${word.collocations.length} collocations: ${word.collocations.join(", ")}`}
                    >
                      {word.collocations.length} cụm
                    </Badge>
                  ) : (
                    <span className="text-[11px] text-muted-foreground/40 font-mono">—</span>
                  )}

                  {word.mnemonic && (
                    <span
                      title={`Đã có mẹo nhớ: "${word.mnemonic}"`}
                      className="inline-flex items-center justify-center size-5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25 cursor-help"
                    >
                      <Lightbulb className="size-3" />
                    </span>
                  )}
                </div>
              </TableCell>

              <TableCell className="text-right pr-3">
                <div className="flex items-center justify-end gap-0.5">
                  {onReorderWord && (
                    <>
                      <Button type="button" variant="ghost" size="icon" disabled={isReordering || startIndex + index === 0} onClick={() => onReorderWord(word.id, "up")} className="size-6.5 rounded-md text-muted-foreground hover:text-foreground cursor-pointer disabled:opacity-20" title="Di chuyển lên trên">
                        <ArrowUp className="size-3" />
                      </Button>
                      <Button type="button" variant="ghost" size="icon" disabled={isReordering || startIndex + index === totalCount - 1} onClick={() => onReorderWord(word.id, "down")} className="size-6.5 rounded-md text-muted-foreground hover:text-foreground cursor-pointer disabled:opacity-20" title="Di chuyển xuống dưới">
                        <ArrowDown className="size-3" />
                      </Button>
                    </>
                  )}
                  <Button type="button" variant="ghost" size="icon" onClick={() => onViewDetail(word)} className="size-6.5 rounded-md text-muted-foreground hover:text-foreground cursor-pointer" title="Xem chi tiết">
                    <Eye className="size-3.5" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" onClick={() => onEditWord(word)} className="size-6.5 rounded-md text-muted-foreground hover:text-sky-600 cursor-pointer" title="Chỉnh sửa">
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" onClick={() => onRemoveWord(word)} className="size-6.5 rounded-md text-muted-foreground hover:text-destructive cursor-pointer" title="Gỡ khỏi bộ thẻ">
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
