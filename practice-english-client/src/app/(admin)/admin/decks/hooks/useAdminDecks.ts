"use client";

import { useState, useMemo, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deckService } from "@/services/deck-service";
import {
  DeckSummaryDto,
  CreateDeckPayload,
  UpdateDeckPayload,
  DeckViewMode,
} from "@/types/deck";
import { deckKeys } from "@/app/(main)/decks/hooks/useDecksDashboard";

export const adminDeckKeys = {
  all: ["admin", "decks"] as const,
  lists: () => [...adminDeckKeys.all, "list"] as const,
  list: (params?: unknown) => [...adminDeckKeys.lists(), params] as const,
  details: () => [...adminDeckKeys.all, "detail"] as const,
  detail: (id: string) => [...adminDeckKeys.details(), id] as const,
};

export function useAdminDecks() {
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [viewMode, setViewMode] = useState<DeckViewMode>(DeckViewMode.Grid);

  const {
    data: pagedData,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: adminDeckKeys.list({ isSystem: true, pageSize: 100 }),
    queryFn: () => deckService.getDecks({ isSystem: true, pageSize: 100 }),
    staleTime: 60 * 1000,
  });

  const rawDecks: DeckSummaryDto[] = useMemo(() => {
    return pagedData?.items ?? [];
  }, [pagedData]);

  const filteredDecks = useMemo(() => {
    let list = [...rawDecks];

    if (searchTerm.trim()) {
      const term = searchTerm.trim().toLowerCase();
      list = list.filter(
        (d) =>
          d.title.toLowerCase().includes(term) ||
          d.description.toLowerCase().includes(term) ||
          (d.category && d.category.toLowerCase().includes(term))
      );
    }

    if (selectedCategory !== "all") {
      list = list.filter((d) => d.category === selectedCategory);
    }

    return list;
  }, [rawDecks, searchTerm, selectedCategory]);

  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    rawDecks.forEach((d) => {
      if (d.category?.trim()) set.add(d.category.trim());
    });
    return Array.from(set);
  }, [rawDecks]);

  const stats = useMemo(() => {
    const totalDecks = rawDecks.length;
    let totalWords = 0;
    let totalLearners = 0;
    const categoriesSet = new Set<string>();

    rawDecks.forEach((d) => {
      totalWords += d.counts?.total || 0;
      totalLearners += d.learnerCount || 0;
      if (d.category) categoriesSet.add(d.category);
    });

    return {
      totalDecks,
      totalWords,
      totalLearners,
      categoriesCount: categoriesSet.size,
    };
  }, [rawDecks]);

  const createMutation = useMutation({
    mutationFn: (data: CreateDeckPayload) =>
      deckService.createDeck({ ...data, isSystem: true, isPublic: data.isPublic ?? true }),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: adminDeckKeys.lists() });
      queryClient.invalidateQueries({ queryKey: deckKeys.lists() });
      toast.success(`Đã tạo bộ từ vựng hệ thống "${created.title}" thành công!`);
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Không thể tạo bộ thẻ.";
      toast.error(msg);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ deckId, updates }: { deckId: string; updates: UpdateDeckPayload }) =>
      deckService.updateDeck(deckId, { ...updates, isSystem: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminDeckKeys.lists() });
      queryClient.invalidateQueries({ queryKey: deckKeys.lists() });
      toast.success("Đã cập nhật thông tin bộ từ vựng thành công!");
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Không thể cập nhật bộ thẻ.";
      toast.error(msg);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (deckId: string) => deckService.deleteDeck(deckId),
    onSuccess: (_, deletedId) => {
      queryClient.removeQueries({ queryKey: adminDeckKeys.detail(deletedId) });
      queryClient.removeQueries({ queryKey: deckKeys.detail(deletedId) });
      queryClient.invalidateQueries({ queryKey: adminDeckKeys.lists() });
      queryClient.invalidateQueries({ queryKey: deckKeys.lists() });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Không thể xóa bộ thẻ.";
      toast.error(msg);
    },
  });

  const togglePublicMutation = useMutation({
    mutationFn: (id: string) => deckService.togglePublic(id),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: adminDeckKeys.lists() });
      queryClient.invalidateQueries({ queryKey: deckKeys.lists() });
      toast.success(res.message || "Đã cập nhật trạng thái công khai bộ từ vựng!");
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Không thể thay đổi trạng thái.";
      toast.error(msg);
    },
  });

  const handleCreateDeck = useCallback(
    async (data: CreateDeckPayload) => {
      try {
        return await createMutation.mutateAsync(data);
      } catch {
        return null;
      }
    },
    [createMutation]
  );

  const handleUpdateDeck = useCallback(
    async (deckId: string, updates: UpdateDeckPayload) => {
      try {
        return await updateMutation.mutateAsync({ deckId, updates });
      } catch {
        return null;
      }
    },
    [updateMutation]
  );

  const handleDeleteDeck = useCallback(
    async (deckId: string, deckTitle?: string) => {
      try {
        await deleteMutation.mutateAsync(deckId);
        toast.success(`Đã xóa bộ từ vựng "${deckTitle || ""}" khỏi hệ thống.`);
        return true;
      } catch {
        return false;
      }
    },
    [deleteMutation]
  );

  const handleTogglePublic = useCallback(
    (deckId: string) => {
      togglePublicMutation.mutate(deckId);
    },
    [togglePublicMutation]
  );

  return {
    decks: filteredDecks,
    rawDecks,
    searchTerm,
    setSearchTerm,
    selectedCategory,
    setSelectedCategory,
    availableCategories,
    viewMode,
    setViewMode,
    stats,
    isLoading,
    isError,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isTogglingPublic: togglePublicMutation.isPending,
    handleCreateDeck,
    handleUpdateDeck,
    handleDeleteDeck,
    handleTogglePublic,
    refresh: refetch,
  };
}
