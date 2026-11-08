"use client";

import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useIsClient } from "@/hooks/useIsClient";
import { deckService } from "@/services/deck-service";
import { vocabularyService } from "@/services/vocabulary-service";
import {
  DeckDetailDto,
  UpdateDeckDto,
} from "@/types/deck";
import {
  CreateVocabularyDto,
  UpdateVocabularyDto,
} from "@/types/context-article";
import { useAuthStore } from "@/store/use-auth-store";
import { deckKeys } from "../../hooks/useDecksDashboard";
import { adminDeckKeys } from "@/app/(admin)/admin/decks/hooks/useAdminDecks";

export function useDeckDetail(deckId: string) {
  const isClient = useIsClient();
  const queryClient = useQueryClient();
  const isAuthLoading = useAuthStore((state) => state.isLoading);
  const [isDeleted, setIsDeleted] = useState(false);

  const {
    data: detail,
    isLoading: isQueryLoading,
    isError,
    refetch,
  } = useQuery<DeckDetailDto>({
    queryKey: deckKeys.detail(deckId),
    queryFn: () => deckService.getDeckDetail(deckId),
    enabled: Boolean(isClient && deckId && !isAuthLoading && !isDeleted),
    staleTime: 60 * 1000,
  });

  const invalidateThisDeck = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: deckKeys.detail(deckId) });
    queryClient.invalidateQueries({ queryKey: deckKeys.lists() });
    queryClient.invalidateQueries({ queryKey: adminDeckKeys.lists() });
  }, [queryClient, deckId]);

  const addWordMutation = useMutation({
    mutationFn: (word: CreateVocabularyDto) =>
      deckService.addSingleWordToDeck(deckId, word),
    onSuccess: (added) => {
      invalidateThisDeck();
      toast.success(`Đã thêm từ "${added.word}" vào bộ thẻ!`);
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Không thể thêm từ vựng.";
      toast.error(msg);
    },
  });

  const addBulkWordsMutation = useMutation({
    mutationFn: (words: CreateVocabularyDto[]) =>
      deckService.addWordsToDeck(deckId, { words }),
    onSuccess: (added, variables) => {
      invalidateThisDeck();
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
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Không thể thêm từ vựng.";
      toast.error(msg);
    },
  });

  const removeWordMutation = useMutation({
    mutationFn: (vocabId: string) =>
      deckService.removeWordFromDeck(deckId, vocabId),
    onSuccess: () => {
      invalidateThisDeck();
      toast.success("Đã xóa từ vựng khỏi bộ thẻ.");
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Không thể xóa từ vựng.";
      toast.error(msg);
    },
  });

  const updateWordMutation = useMutation({
    mutationFn: ({ vocabId, payload }: { vocabId: string; payload: UpdateVocabularyDto }) =>
      vocabularyService.updateVocabulary(vocabId, payload),
    onSuccess: (updated) => {
      invalidateThisDeck();
      toast.success(`Đã cập nhật từ vựng "${updated.word}"!`);
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Không thể cập nhật từ.";
      toast.error(msg);
    },
  });

  const updateDeckMutation = useMutation({
    mutationFn: (payload: UpdateDeckDto) =>
      deckService.updateDeck(deckId, payload),
    onSuccess: () => {
      invalidateThisDeck();
      toast.success("Cập nhật bộ từ vựng thành công!");
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Không thể cập nhật bộ thẻ.";
      toast.error(msg);
    },
  });

  const deleteDeckMutation = useMutation({
    mutationFn: () => deckService.deleteDeck(deckId),
    onMutate: async () => {
      setIsDeleted(true);
      await queryClient.cancelQueries({ queryKey: deckKeys.detail(deckId) });
      await queryClient.cancelQueries({ queryKey: adminDeckKeys.detail(deckId) });
    },
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: deckKeys.detail(deckId) });
      queryClient.removeQueries({ queryKey: adminDeckKeys.detail(deckId) });
      queryClient.invalidateQueries({ queryKey: deckKeys.lists() });
      queryClient.invalidateQueries({ queryKey: adminDeckKeys.lists() });
      toast.success("Đã xóa bộ từ vựng thành công.");
    },
    onError: (err: unknown) => {
      setIsDeleted(false);
      const msg = err instanceof Error ? err.message : "Không thể xóa bộ thẻ.";
      toast.error(msg);
    },
  });

  const addWord = useCallback(
    async (payload: CreateVocabularyDto) => {
      try {
        return await addWordMutation.mutateAsync(payload);
      } catch {
        return null;
      }
    },
    [addWordMutation]
  );

  const addBulkWords = useCallback(
    async (words: CreateVocabularyDto[]) => {
      try {
        return await addBulkWordsMutation.mutateAsync(words);
      } catch {
        return [];
      }
    },
    [addBulkWordsMutation]
  );

  const editWord = useCallback(
    async (vocabId: string, payload: UpdateVocabularyDto) => {
      try {
        await updateWordMutation.mutateAsync({ vocabId, payload });
        return true;
      } catch {
        return false;
      }
    },
    [updateWordMutation]
  );

  const removeWord = useCallback(
    async (vocabId: string) => {
      try {
        await removeWordMutation.mutateAsync(vocabId);
        return true;
      } catch {
        return false;
      }
    },
    [removeWordMutation]
  );

  const updateDeck = useCallback(
    async (title: string, description: string, color?: string, category?: string) => {
      try {
        return await updateDeckMutation.mutateAsync({ title, description, color, category });
      } catch {
        return null;
      }
    },
    [updateDeckMutation]
  );

  const deleteDeck = useCallback(async () => {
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
    deck: detail ?? null,
    refresh: refetch,
    addWord,
    addBulkWords,
    editWord,
    removeWord,
    updateDeck,
    deleteDeck,
  };
}

