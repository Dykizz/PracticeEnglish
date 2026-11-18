"use client";

import { useMemo, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useIsClient } from "@/hooks/useIsClient";
import { useAuthStore } from "@/store/use-auth-store";
import { deckService } from "@/services/deck-service";
import { SRSStats } from "@/types/srs";
import {
  DeckSummaryDto,
  StudyStreakDto,
  CreateDeckDto,
  CreateVocabularyDto,
} from "@/types/deck";
import { adminDeckKeys } from "@/app/(admin)/admin/decks/hooks/useAdminDecks";

export const deckKeys = {
  all: ["decks"] as const,
  lists: () => [...deckKeys.all, "list"] as const,
  list: (params?: unknown) => [...deckKeys.lists(), params] as const,
  details: () => [...deckKeys.all, "detail"] as const,
  detail: (id: string) => [...deckKeys.details(), id] as const,
  streak: () => [...deckKeys.all, "streak-stats"] as const,
};

export const DEFAULT_STREAK_DTO: StudyStreakDto = {
  activityMap: {},
  currentStreak: 0,
  longestStreak: 0,
  totalReviews: 0,
  wordsLearnedCount: 0,
  activeDaysCount: 0,
  retentionRate: 100,
  dailyGoal: 20,
  todayReviews: 0,
};

export function useDecksDashboard() {
  const isClient = useIsClient();
  const queryClient = useQueryClient();
  const isAuthLoading = useAuthStore((state) => state.isLoading);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const {
    data: decksRes,
    isLoading: isDecksLoading,
    isError: isDecksError,
    refetch: refetchDecks,
  } = useQuery({
    queryKey: deckKeys.list({ pageSize: 50, isPublic: true }),
    queryFn: () => deckService.getDecks({ pageSize: 50, isPublic: true }),
    enabled: Boolean(isClient && !isAuthLoading),
    staleTime: 60 * 1000,
  });

  const {
    data: streakRes,
    isLoading: isStreakLoading,
    isError: isStreakError,
    refetch: refetchStreak,
  } = useQuery({
    queryKey: deckKeys.streak(),
    queryFn: () => deckService.getStudyStreakStats(),
    enabled: Boolean(isClient && !isAuthLoading && isAuthenticated),
    staleTime: 60 * 1000,
  });

  const isLoading = isAuthLoading || isDecksLoading || (isAuthenticated && isStreakLoading);
  const isError = isDecksError || (isAuthenticated && isStreakError);

  const decks: DeckSummaryDto[] = useMemo(() => decksRes?.items ?? [], [decksRes?.items]);

  const streakData: StudyStreakDto = useMemo(() => streakRes ?? DEFAULT_STREAK_DTO, [streakRes]);

  const stats: SRSStats = useMemo(() => {
    let totalCards = 0;
    let dueTodayCount = 0;
    let newCount = 0;
    let learningCount = 0;
    let masteredCount = 0;

    for (const d of decks) {
      if (d.counts) {
        totalCards += d.counts.total;
        dueTodayCount += d.counts.due;
        newCount += d.counts.newWords;
        learningCount += d.counts.learning;
        masteredCount += d.counts.mastered;
      }
    }

    // Tỷ lệ nhớ thực tế chuẩn SRS (Recall Retention Rate) được tính toán từ Backend qua tổng lượt ôn và số lần quên
    const retentionRate = streakData.retentionRate ?? 100;

    return {
      dueTodayCount,
      newCount,
      learningCount,
      masteredCount,
      totalCards,
      retentionRate,
      totalReviews: streakData.totalReviews ?? 0,
      streakDays: streakData.currentStreak ?? 0,
      dailyGoal: streakData.dailyGoal ?? 20,
      todayReviews: streakData.todayReviews ?? 0,
    };
  }, [decks, streakData]);

  const invalidateAll = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: deckKeys.lists() });
    queryClient.invalidateQueries({ queryKey: deckKeys.streak() });
    queryClient.invalidateQueries({ queryKey: adminDeckKeys.lists() });
  }, [queryClient]);

  const createDeckMutation = useMutation({
    mutationFn: (payload: CreateDeckDto) => deckService.createDeck(payload),
    onSuccess: () => {
      invalidateAll();
      toast.success("Tạo bộ từ vựng mới thành công!");
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Không thể tạo bộ thẻ mới.";
      toast.error(msg);
    },
  });

  const addSingleWordMutation = useMutation({
    mutationFn: ({ deckId, word }: { deckId: string; word: CreateVocabularyDto }) =>
      deckService.addSingleWordToDeck(deckId, word),
    onSuccess: (added, variables) => {
      invalidateAll();
      queryClient.invalidateQueries({ queryKey: deckKeys.detail(variables.deckId) });
      toast.success(`Đã thêm từ "${added.word}" vào bộ thẻ!`);
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Không thể thêm từ vựng.";
      toast.error(msg);
    },
  });

  const addBulkWordsMutation = useMutation({
    mutationFn: ({ deckId, words }: { deckId: string; words: CreateVocabularyDto[] }) =>
      deckService.addWordsToDeck(deckId, { words }),
    onSuccess: (added, variables) => {
      invalidateAll();
      queryClient.invalidateQueries({ queryKey: deckKeys.detail(variables.deckId) });
      const requestedCount = variables.words.length;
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

  const createNewDeck = useCallback(
    async (title: string, description: string, color?: string, category?: string) => {
      try {
        return await createDeckMutation.mutateAsync({
          title,
          description,
          color,
          category,
          isSystem: false,
        });
      } catch {
        return null;
      }
    },
    [createDeckMutation]
  );

  const addWordToDeck = useCallback(
    async (payload: CreateVocabularyDto, deckId?: string) => {
      if (!deckId) {
        toast.error("Vui lòng chọn bộ thẻ để thêm từ vựng.");
        return null;
      }
      try {
        return await addSingleWordMutation.mutateAsync({ deckId, word: payload });
      } catch {
        return null;
      }
    },
    [addSingleWordMutation]
  );

  const addBulkWords = useCallback(
    async (payloads: CreateVocabularyDto[], deckId?: string) => {
      if (!deckId) {
        toast.error("Vui lòng chọn bộ thẻ để thêm từ vựng.");
        return [];
      }
      try {
        return await addBulkWordsMutation.mutateAsync({ deckId, words: payloads });
      } catch {
        return [];
      }
    },
    [addBulkWordsMutation]
  );

  const updateDailyGoalMutation = useMutation({
    mutationFn: (goal: number) => deckService.updateDailyGoal(goal),
    onSuccess: (newGoal) => {
      queryClient.invalidateQueries({ queryKey: deckKeys.streak() });
      toast.success(`Đã cập nhật mục tiêu học ${newGoal} từ mỗi ngày!`);
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Cập nhật mục tiêu thất bại.";
      toast.error(msg);
    },
  });

  const refresh = useCallback(() => {
    refetchDecks();
    if (isAuthenticated) {
      refetchStreak();
    }
  }, [refetchDecks, refetchStreak, isAuthenticated]);

  return {
    isClient,
    isAuthenticated,
    isLoading,
    isError,
    stats,
    decks,
    streakData,
    refresh,
    createNewDeck,
    addWordToDeck,
    addBulkWords,
    updateDailyGoal: updateDailyGoalMutation.mutateAsync,
    isUpdatingGoal: updateDailyGoalMutation.isPending,
  };
}

