"use client";

import { useState, useMemo, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deckService } from "@/services/deck-service";
import { vocabularyService } from "@/services/vocabulary-service";
import {
  DeckWordDto,
  DeckContentStatsDto,
  UpdateDeckDto,
  CreateVocabularyDto,
  UpdateVocabularyDto,
} from "@/types/deck";
import { useIsClient } from "@/hooks/useIsClient";
import { useAuthStore } from "@/store/use-auth-store";
import { adminDeckKeys } from "../../hooks/useAdminDecks";
import { deckKeys } from "@/app/(main)/decks/hooks/useDecksDashboard";

const DEFAULT_STATS: DeckContentStatsDto = {
  total: 0, beginner: 0, intermediate: 0, advanced: 0, nouns: 0, verbs: 0, others: 0, exampleRate: 0,
};

export function useAdminDeckDetail(deckId: string) {
  const isClient = useIsClient();
  const queryClient = useQueryClient();
  const isAuthLoading = useAuthStore((state) => state.isLoading);
  const [isDeleted, setIsDeleted] = useState(false);

  const {
    data: deck,
    isLoading: isQueryLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: adminDeckKeys.detail(deckId),
    queryFn: () => deckService.getDeckDetail(deckId),
    enabled: Boolean(isClient && deckId && !isAuthLoading && !isDeleted),
    staleTime: 60 * 1000,
  });

  const deckWords: DeckWordDto[] = useMemo(() => deck?.words ?? [], [deck?.words]);
  const stats = deck?.stats ?? DEFAULT_STATS;

  const invalidateAll = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: adminDeckKeys.detail(deckId) });
    queryClient.invalidateQueries({ queryKey: adminDeckKeys.lists() });
    queryClient.invalidateQueries({ queryKey: deckKeys.lists() });
  }, [queryClient, deckId]);

  const addWordMutation = useMutation({
    mutationFn: (payload: CreateVocabularyDto) => deckService.addSingleWordToDeck(deckId, payload),
    onSuccess: (added) => { invalidateAll(); toast.success(`Đã thêm từ "${added.word}" vào bộ thẻ!`); },
    onError: (err: unknown) => { toast.error(err instanceof Error ? err.message : "Không thể thêm từ."); },
  });

  const addBulkWordsMutation = useMutation({
    mutationFn: (items: CreateVocabularyDto[]) => deckService.addWordsToDeck(deckId, { words: items }),
    onSuccess: (added, variables) => {
      invalidateAll();
      const requestedCount = variables.length;
      const addedCount = added.length;
      const skippedCount = requestedCount - addedCount;

      if (addedCount === 0) {
        toast.info("Tất cả từ vựng trong danh sách đều đã có trong bộ thẻ này.");
      } else if (skippedCount > 0) {
        toast.success(`Đã thêm ${addedCount} từ vựng (bỏ qua ${skippedCount} từ đã có sẵn)!`);
      } else {
        toast.success(`Đã thêm ${addedCount} từ vựng vào bộ thẻ!`);
      }
    },
    onError: (err: unknown) => { toast.error(err instanceof Error ? err.message : "Không thể thêm từ vựng."); },
  });

  const removeWordMutation = useMutation({
    mutationFn: (vocabId: string) => deckService.removeWordFromDeck(deckId, vocabId),
    onSuccess: () => {
      invalidateAll();
      toast.success("Đã gỡ từ vựng khỏi bộ thẻ!");
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Không thể xóa từ.";
      toast.error(msg);
    },
  });

  const updateWordMutation = useMutation({
    mutationFn: ({ vocabId, payload }: { vocabId: string; payload: UpdateVocabularyDto }) =>
      vocabularyService.updateVocabulary(vocabId, payload),
    onSuccess: (updated) => {
      invalidateAll();
      toast.success(`Đã cập nhật từ vựng "${updated.word}"!`);
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Không thể cập nhật từ.";
      toast.error(msg);
    },
  });

  const updateDeckMutation = useMutation({
    mutationFn: (updates: UpdateDeckDto) =>
      deckService.updateDeck(deckId, { ...updates, isSystem: true }),
    onSuccess: () => {
      invalidateAll();
      toast.success("Đã cập nhật thông tin bộ từ vựng!");
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Không thể cập nhật bộ thẻ.";
      toast.error(msg);
    },
  });

  const reorderWordsMutation = useMutation({
    mutationFn: (items: { vocabularyId: string; orderIndex: number }[]) =>
      deckService.reorderDeckWords(deckId, { items }),
    onSuccess: () => {
      invalidateAll();
      toast.success("Đã cập nhật thứ tự từ vựng!");
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Không thể sắp xếp thứ tự.";
      toast.error(msg);
    },
  });

  const deleteDeckMutation = useMutation({
    mutationFn: () => deckService.deleteDeck(deckId),
    onMutate: async () => {
      setIsDeleted(true);
      await queryClient.cancelQueries({ queryKey: adminDeckKeys.detail(deckId) });
      await queryClient.cancelQueries({ queryKey: deckKeys.detail(deckId) });
    },
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: adminDeckKeys.detail(deckId) });
      queryClient.removeQueries({ queryKey: deckKeys.detail(deckId) });
      queryClient.invalidateQueries({ queryKey: adminDeckKeys.lists() });
      queryClient.invalidateQueries({ queryKey: deckKeys.lists() });
      toast.success("Đã xóa bộ từ vựng thành công.");
    },
    onError: (err: unknown) => {
      setIsDeleted(false);
      const msg = err instanceof Error ? err.message : "Không thể xóa bộ thẻ.";
      toast.error(msg);
    },
  });

  const handleAddWord = useCallback(
    async (payload: CreateVocabularyDto) => {
      if (!deckId) return;
      await addWordMutation.mutateAsync(payload).catch(() => {});
    },
    [deckId, addWordMutation]
  );

  const handleAddBulkWords = useCallback(
    async (items: CreateVocabularyDto[]) => {
      if (!deckId || items.length === 0) return;
      await addBulkWordsMutation.mutateAsync(items).catch(() => {});
    },
    [deckId, addBulkWordsMutation]
  );

  const handleRemoveWord = useCallback(
    async (vocabId: string) => {
      if (!deckId) return;
      await removeWordMutation.mutateAsync(vocabId).catch(() => {});
    },
    [deckId, removeWordMutation]
  );

  const handleUpdateWord = useCallback(
    async (vocabId: string, payload: UpdateVocabularyDto) => {
      if (!deckId || !vocabId) return;
      await updateWordMutation.mutateAsync({ vocabId, payload }).catch(() => {});
    },
    [deckId, updateWordMutation]
  );

  const handleUpdateDeck = useCallback(
    async (updates: UpdateDeckDto) => {
      if (!deckId) return;
      await updateDeckMutation.mutateAsync(updates).catch(() => {});
    },
    [deckId, updateDeckMutation]
  );

  const handleReorderWord = useCallback(
    async (vocabId: string, direction: "up" | "down") => {
      if (!deckId) return;
      const idx = deckWords.findIndex((w) => w.id === vocabId);
      const targetIdx = direction === "up" ? idx - 1 : idx + 1;
      if (idx === -1 || targetIdx < 0 || targetIdx >= deckWords.length) return;
      const reordered = [...deckWords];
      const [moved] = reordered.splice(idx, 1);
      reordered.splice(targetIdx, 0, moved);
      const items = reordered.map((w, i) => ({ vocabularyId: w.id, orderIndex: i }));
      await reorderWordsMutation.mutateAsync(items).catch(() => {});
    },
    [deckId, deckWords, reorderWordsMutation]
  );

  const handleDeleteDeck = useCallback(async () => {
    setIsDeleted(true);
    try {
      await deleteDeckMutation.mutateAsync();
      return true;
    } catch {
      setIsDeleted(false);
      return false;
    }
  }, [deleteDeckMutation]);

  return {
    isClient,
    isLoading: (isQueryLoading || isAuthLoading) && !isDeleted,
    isDeleting: deleteDeckMutation.isPending || isDeleted,
    isError: isError && !isDeleted,
    deck: deck ?? null,
    deckWords,
    stats,
    isSavingWord: addWordMutation.isPending || updateWordMutation.isPending,
    isReordering: reorderWordsMutation.isPending,
    isRemovingWord: removeWordMutation.isPending,
    handleAddWord,
    handleAddBulkWords,
    handleRemoveWord,
    handleUpdateWord,
    handleUpdateDeck,
    handleDeleteDeck,
    handleReorderWord,
    refresh: refetch,
  };
}
