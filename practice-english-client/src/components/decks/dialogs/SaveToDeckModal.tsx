"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "sonner";
import { Loader2, Bookmark, FolderPlus, BookOpen } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/use-auth-store";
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
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAuthLoading = useAuthStore((state) => state.isLoading);

  const [selectedDeckId, setSelectedDeckId] = useState<string>("");
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [newDeckTitle, setNewDeckTitle] = useState("Từ vựng bài đọc");

  const { data: decksRes, isLoading: isDecksLoading } = useQuery({
    queryKey: deckKeys.list({ isSystem: false, pageSize: 100 }),
    queryFn: () => deckService.getDecks({ isSystem: false, pageSize: 100 }),
    enabled: Boolean(isOpen && isAuthenticated && !isAuthLoading),
    staleTime: 60 * 1000,
  });

  const personalDecks = useMemo(
    () => decksRes?.items.filter((d) => !d.isSystem) ?? [],
    [decksRes]
  );

  const defaultDeckId = useMemo(() => {
    if (personalDecks.length === 0) return "";
    const saved = typeof window !== "undefined" ? localStorage.getItem("last_used_personal_deck_id") : null;
    if (saved && personalDecks.some((d) => d.id === saved)) return saved;
    return personalDecks[0]?.id || "";
  }, [personalDecks]);

  const activeDeckId =
    selectedDeckId && personalDecks.some((d) => d.id === selectedDeckId)
      ? selectedDeckId
      : defaultDeckId;
  const isCreateMode = !isDecksLoading && (isCreatingNew || personalDecks.length === 0);
  const selectedDeck = useMemo(
    () => personalDecks.find((d) => d.id === activeDeckId),
    [personalDecks, activeDeckId]
  );

  const itemsToSave = useMemo(() => {
    if (vocabularies && vocabularies.length > 0) return vocabularies;
    return vocabulary ? [vocabulary] : [];
  }, [vocabulary, vocabularies]);
  const isBulkMode = itemsToSave.length > 1;
  const primaryVocabulary = itemsToSave[0] ?? null;

  const addWordMutation = useMutation({
    mutationFn: async () => {
      if (itemsToSave.length === 0) throw new Error("Không có từ vựng để lưu.");

      let targetDeckId = activeDeckId;
      let createdDeckId: string | null = null;
      if (isCreateMode) {
        if (newDeckTitle.trim().length < 2) {
          throw new Error("Tên bộ thẻ mới phải có ít nhất 2 ký tự.");
        }
        const newDeck = await deckService.createDeck({
          title: newDeckTitle.trim(),
          description: "Bộ thẻ cá nhân lưu từ bài học",
          isSystem: false,
        });
        targetDeckId = newDeck.id;
        createdDeckId = newDeck.id;
      }

      if (!targetDeckId) throw new Error("Vui lòng chọn hoặc tạo một bộ thẻ.");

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
      if (typeof window !== "undefined" && targetDeckId) {
        localStorage.setItem("last_used_personal_deck_id", targetDeckId);
      }
      queryClient.invalidateQueries({ queryKey: deckKeys.lists() });
      if (targetDeckId) {
        queryClient.invalidateQueries({ queryKey: deckKeys.detail(targetDeckId) });
      }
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

        {!isAuthenticated && !isAuthLoading ? (
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-300">
            Vui lòng sử dụng nút <strong>Đăng nhập Google</strong> ở thanh trên cùng để lưu từ vựng vào bộ thẻ cá nhân.
          </div>
        ) : (
          <div className="space-y-3 pt-1">
            {isDecksLoading ? (
              <div className="flex items-center gap-2 py-3 text-xs text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin" />
                <span>Đang tải danh sách bộ thẻ cá nhân...</span>
              </div>
            ) : !isCreateMode ? (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-foreground">
                    Chọn bộ thẻ cá nhân:
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsCreatingNew(true)}
                    className="text-[11px] text-primary hover:underline flex items-center gap-1 cursor-pointer font-medium"
                  >
                    <FolderPlus className="size-3" />
                    Tạo bộ thẻ mới
                  </button>
                </div>
                <Select
                  value={activeDeckId}
                  onValueChange={(val) => val && setSelectedDeckId(val)}
                  disabled={addWordMutation.isPending}
                >
                  <SelectTrigger className="w-full rounded-xl text-xs h-9">
                    <SelectValue placeholder="Chọn bộ thẻ...">
                      {() =>
                        selectedDeck
                          ? `${selectedDeck.title} (${selectedDeck.counts?.total ?? 0} từ)`
                          : "Chọn bộ thẻ..."
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {personalDecks.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.title} ({d.counts?.total ?? 0} từ)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div className="space-y-1.5">
                {personalDecks.length === 0 && (
                  <p className="text-[11px] text-muted-foreground">
                    Bạn chưa có bộ thẻ cá nhân nào. Nhập tên bên dưới để tạo nhanh và lưu từ vựng:
                  </p>
                )}
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-foreground">
                    Tên bộ thẻ mới:
                  </label>
                  {personalDecks.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setIsCreatingNew(false)}
                      className="text-[11px] text-primary hover:underline cursor-pointer font-medium"
                    >
                      Chọn bộ thẻ có sẵn
                    </button>
                  )}
                </div>
                <Input
                  value={newDeckTitle}
                  onChange={(e) => setNewDeckTitle(e.target.value)}
                  maxLength={200}
                  placeholder="Ví dụ: Từ vựng IELTS, Bài đọc hàng ngày..."
                  className="rounded-xl text-xs h-9"
                  disabled={addWordMutation.isPending}
                />
              </div>
            )}
          </div>
        )}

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
          {isAuthenticated && (
            <Button
              type="button"
              onClick={() => addWordMutation.mutate()}
              disabled={
                addWordMutation.isPending ||
                isDecksLoading ||
                (!isCreateMode && !activeDeckId) ||
                (isCreateMode && newDeckTitle.trim().length < 2)
              }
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
