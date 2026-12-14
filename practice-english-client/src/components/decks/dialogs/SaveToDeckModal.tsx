"use client";

import { useMemo } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "sonner";
import { Loader2, Bookmark, BookOpen } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  PersonalDeckPicker,
  rememberLastUsedPersonalDeck,
  usePersonalDeckSelection,
} from "@/components/decks/dialogs/PersonalDeckPicker";
import { deckService } from "@/services/deck-service";
import { deckKeys } from "@/app/(main)/decks/hooks/useDecksDashboard";
import { VocabularyItem } from "@/types/vocabulary";
import { CreateVocabularyDto } from "@/types/deck";
import { getPartOfSpeechLabel } from "@/lib/vocabulary-json-helpers";

interface SaveToDeckModalProps {
  isOpen: boolean;
  onClose: () => void;
  vocabulary?: VocabularyItem | CreateVocabularyDto | null;
  vocabularies?: (VocabularyItem | CreateVocabularyDto)[];
  onSuccess?: (targetDeckId: string) => void;
}

function toCreateVocabularyPayload(
  item: VocabularyItem | CreateVocabularyDto
): CreateVocabularyDto {
  return {
    word: item.word,
    phonetic: item.phonetic ?? null,
    partOfSpeech: item.partOfSpeech,
    cefrLevel: item.cefrLevel,
    vietnameseMeaning: item.vietnameseMeaning,
    englishDefinition: item.englishDefinition ?? null,
    example: item.example ?? null,
    exampleVi: item.exampleVi ?? null,
    collocations: item.collocations ?? [],
    mnemonic: item.mnemonic ?? null,
    exampleAudioUrl: item.exampleAudioUrl ?? null,
    audioUrl: item.audioUrl ?? null,
  };
}

export function SaveToDeckModal({
  isOpen,
  onClose,
  vocabulary = null,
  vocabularies,
  onSuccess,
}: SaveToDeckModalProps) {
  const queryClient = useQueryClient();
  const deckSelection = usePersonalDeckSelection(isOpen, "Từ vựng bài đọc");

  const itemsToSave = useMemo(() => {
    if (vocabularies && vocabularies.length > 0) return vocabularies;
    return vocabulary ? [vocabulary] : [];
  }, [vocabulary, vocabularies]);
  const isBulkMode = itemsToSave.length > 1;
  const primaryVocabulary = itemsToSave[0] ?? null;

  const addWordMutation = useMutation({
    mutationFn: async () => {
      if (itemsToSave.length === 0) throw new Error("Không có từ vựng để lưu.");

      const { targetDeckId, createdDeckId } =
        await deckSelection.resolveTargetDeckId("Bộ thẻ cá nhân lưu từ bài học");

      const payloadWords = itemsToSave.map(toCreateVocabularyPayload);
      try {
        if (payloadWords.length === 1) {
          const added = await deckService.addSingleWordToDeck(targetDeckId, payloadWords[0]);
          return { count: 1, word: added.word, targetDeckId };
        }

        const added = await deckService.addWordsToDeck(targetDeckId, { words: payloadWords });
        return { count: added.length, word: null, targetDeckId };
      } catch (err) {
        if (createdDeckId) {
          await deckService.deleteDeck(createdDeckId).catch(() => {});
        }
        throw err;
      }
    },
    onSuccess: ({ count, word, targetDeckId }) => {
      rememberLastUsedPersonalDeck(targetDeckId);
      queryClient.invalidateQueries({ queryKey: deckKeys.lists() });
      queryClient.invalidateQueries({ queryKey: deckKeys.detail(targetDeckId) });
      toast.success(
        count === 1 && word
          ? `Đã thêm từ "${word}" vào bộ thẻ SRS của bạn!`
          : `Đã thêm ${count} từ vựng vào bộ thẻ SRS của bạn!`,
        {
          action: {
            label: "Xem bộ thẻ",
            onClick: () => window.open(`/decks/${targetDeckId}`, "_blank"),
          },
        }
      );
      onSuccess?.(targetDeckId);
      onClose();
    },
    onError: (err: unknown) => {
      // Lỗi Axios đã được interceptor trong api-client.ts hiển thị toast tiếng Việt
      if (axios.isAxiosError(err)) return;
      const msg = err instanceof Error ? err.message : "Không thể thêm từ vào bộ thẻ.";
      toast.error(msg);
    },
  });

  if (itemsToSave.length === 0 || !primaryVocabulary) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md rounded-3xl p-6">
        <DialogHeader className="space-y-1.5">
          <div className="size-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Bookmark className="size-5 fill-amber-500" />
          </div>
          <DialogTitle className="text-lg font-bold font-heading">
            Lưu vào Bộ thẻ SRS
          </DialogTitle>
          <p className="text-xs text-muted-foreground">
            Từ vựng sẽ được sao chép độc lập vào bộ thẻ cá nhân để ôn tập theo chu kỳ ngắt quãng (SM-2).
          </p>
        </DialogHeader>

        <div className="p-3 rounded-2xl bg-muted/40 border border-border/80 space-y-1">
          {isBulkMode ? (
            <>
              <div className="font-heading font-bold text-sm text-foreground">
                {itemsToSave.length} từ vựng đã chọn
              </div>
              <div className="text-xs text-muted-foreground line-clamp-2">
                {itemsToSave.slice(0, 6).map((v) => v.word).join(", ")}
                {itemsToSave.length > 6 ? `, +${itemsToSave.length - 6} từ khác` : ""}
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <span className="font-heading font-bold text-base text-foreground">
                  {primaryVocabulary.word}
                </span>
                {primaryVocabulary.phonetic && (
                  <span className="text-xs text-muted-foreground font-mono">
                    {primaryVocabulary.phonetic}
                  </span>
                )}
                <span className="text-[11px] text-muted-foreground italic">
                  ({getPartOfSpeechLabel(primaryVocabulary.partOfSpeech)})
                </span>
              </div>
              <div className="text-xs text-primary font-medium">
                {primaryVocabulary.vietnameseMeaning}
              </div>
            </>
          )}
        </div>

        <div className="pt-1">
          <PersonalDeckPicker
            selection={deckSelection}
            disabled={addWordMutation.isPending}
            newDeckPlaceholder="Ví dụ: Từ vựng IELTS, Bài đọc hàng ngày..."
            emptyPrompt="Bạn chưa có bộ thẻ cá nhân nào. Nhập tên bên dưới để tạo nhanh và lưu từ vựng:"
          />
        </div>

        <DialogFooter className="pt-2 gap-2.5 sm:gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={addWordMutation.isPending}
            className="rounded-xl text-xs h-9 cursor-pointer"
          >
            Hủy
          </Button>
          {deckSelection.isAuthenticated && (
            <Button
              type="button"
              onClick={() => addWordMutation.mutate()}
              disabled={addWordMutation.isPending || !deckSelection.canSubmitDeck}
              className="rounded-xl text-xs h-9 font-semibold gap-1.5 cursor-pointer bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {addWordMutation.isPending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <BookOpen className="size-3.5" />
              )}
              <span>Lưu vào bộ thẻ</span>
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
