"use client";

import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { DateRange } from "react-day-picker";
import { toeicService } from "@/services/toeic-service";
import { useAuthStore } from "@/store/use-auth-store";
import {
  ToeicExamMode,
  ToeicPartAccuracyByModeDto,
  ToeicScoreTrendPointDto,
  ToeicSessionStateDto,
} from "@/types/toeic-dto";

export type PartAccuracyFilter = "all" | "full" | "practice";

export interface UseToeicOverviewOptions {
  historyDateRange?: DateRange;
  historyPage?: number;
  historyPageSize?: number;
}

export interface ToeicExamProgressSummary {
  attemptsCount: number;
  fullAttemptsCount: number;
  bestTotalScore: number;
  latestFullScore: number | null;
  latestFullDelta: number | null;
  bestListeningScore: number;
  bestReadingScore: number;
  avgAccuracy: number;
}

import { hasActiveSessionProgress } from "../../../utils/toeic-session-utils";

function buildUtcDateBounds(dateRange?: DateRange): {
  fromDate?: string;
  toDate?: string;
} {
  if (!dateRange?.from) {
    return {};
  }

  const start = new Date(
    dateRange.from.getFullYear(),
    dateRange.from.getMonth(),
    dateRange.from.getDate(),
    0,
    0,
    0,
    0
  );
  const endSource = dateRange.to ?? dateRange.from;
  const end = new Date(
    endSource.getFullYear(),
    endSource.getMonth(),
    endSource.getDate(),
    23,
    59,
    59,
    999
  );

  return {
    fromDate: start.toISOString(),
    toDate: end.toISOString(),
  };
}

export function useToeicOverview(
  idOrSlug: string,
  options: UseToeicOverviewOptions = {}
) {
  const { historyDateRange, historyPage = 1, historyPageSize = 10 } = options;
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAuthLoading = useAuthStore((s) => s.isLoading);
  const canFetchPrivate = !isAuthLoading && isAuthenticated;

  const { fromDate, toDate } = useMemo(
    () => buildUtcDateBounds(historyDateRange),
    [historyDateRange]
  );

  const examQuery = useQuery({
    queryKey: ["toeic", "exam", idOrSlug],
    queryFn: () => toeicService.getExam(idOrSlug, { mode: ToeicExamMode.Full }),
    enabled: Boolean(idOrSlug),
  });

  const exam = examQuery.data;

  const analyticsQuery = useQuery({
    queryKey: ["toeic", "analytics", idOrSlug],
    queryFn: () => toeicService.getExamAnalytics(idOrSlug),
    enabled: Boolean(idOrSlug) && canFetchPrivate,
    retry: false,
  });

  const historyQuery = useQuery({
    queryKey: [
      "toeic",
      "submissions",
      exam?.id,
      historyPage,
      historyPageSize,
      fromDate ?? null,
      toDate ?? null,
    ],
    queryFn: () =>
      toeicService.getSubmissionHistory({
        examId: exam!.id,
        pageNumber: historyPage,
        pageSize: historyPageSize,
        fromDate,
        toDate,
      }),
    enabled: Boolean(exam?.id) && canFetchPrivate,
    retry: false,
  });

  const fullSessionQuery = useQuery({
    queryKey: ["toeic", "session", idOrSlug, ToeicExamMode.Full],
    queryFn: () => toeicService.getSession(idOrSlug, ToeicExamMode.Full),
    enabled: Boolean(idOrSlug) && canFetchPrivate,
    retry: false,
  });

  const practiceSessionQuery = useQuery({
    queryKey: ["toeic", "session", idOrSlug, ToeicExamMode.Practice],
    queryFn: () => toeicService.getSession(idOrSlug, ToeicExamMode.Practice),
    enabled: Boolean(idOrSlug) && canFetchPrivate,
    retry: false,
  });

  const clearSessionMutation = useMutation({
    mutationFn: (mode: ToeicExamMode) => toeicService.clearSession(idOrSlug, mode),
    onSuccess: (_data, mode) => {
      queryClient.invalidateQueries({
        queryKey: ["toeic", "session", idOrSlug, mode],
      });
      queryClient.invalidateQueries({ queryKey: ["toeic", "catalog"] });
    },
  });

  const analytics = analyticsQuery.data;

  const progressSummary: ToeicExamProgressSummary = useMemo(
    () => ({
      attemptsCount: analytics?.attemptsCount ?? 0,
      fullAttemptsCount: analytics?.fullAttemptsCount ?? 0,
      bestTotalScore: analytics?.bestTotalScore ?? 0,
      latestFullScore: analytics?.latestFullScore ?? null,
      latestFullDelta: analytics?.latestFullDelta ?? null,
      bestListeningScore: analytics?.bestListeningScore ?? 0,
      bestReadingScore: analytics?.bestReadingScore ?? 0,
      avgAccuracy: analytics?.avgAccuracy ?? 0,
    }),
    [analytics]
  );

  const scoreTrendPoints: ToeicScoreTrendPointDto[] =
    analytics?.fullScoreTrend ?? [];

  const partAccuracyByMode: ToeicPartAccuracyByModeDto =
    analytics?.partAccuracy ?? {
      all: [],
      full: [],
      practice: [],
    };

  const historySubmissions = historyQuery.data?.items ?? [];
  const historyTotalItems = historyQuery.data?.totalItems ?? 0;
  const historyTotalPages = Math.max(
    1,
    Math.ceil(historyTotalItems / historyPageSize)
  );

  const activeSessions = useMemo(() => {
    const list: ToeicSessionStateDto[] = [];
    if (hasActiveSessionProgress(fullSessionQuery.data)) {
      list.push(fullSessionQuery.data!);
    }
    if (hasActiveSessionProgress(practiceSessionQuery.data)) {
      list.push(practiceSessionQuery.data!);
    }
    return list.sort(
      (a, b) => new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime()
    );
  }, [fullSessionQuery.data, practiceSessionQuery.data]);

  return {
    exam,
    isExamPending: examQuery.isPending,
    isExamError: examQuery.isError,
    refetchExam: examQuery.refetch,
    isAnalyticsPending: canFetchPrivate && analyticsQuery.isPending,
    isHistoryPending: canFetchPrivate && historyQuery.isPending,
    isHistoryError: historyQuery.isError,
    progressSummary,
    scoreTrendPoints,
    partAccuracyByMode,
    historySubmissions,
    historyTotalItems,
    historyTotalPages,
    activeSessions,
    clearSession: clearSessionMutation.mutate,
    isClearingSession: clearSessionMutation.isPending,
  };
}
