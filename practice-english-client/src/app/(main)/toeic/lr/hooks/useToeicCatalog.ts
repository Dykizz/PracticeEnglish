"use client";

import { useState, useCallback, useMemo } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { toeicService } from "@/services/toeic-service";
import { useAuthStore } from "@/store/use-auth-store";
import { ToeicCatalogDto, ToeicExamSource } from "@/types/toeic-dto";
import { useDebounce } from "@/hooks/use-debounce";
import { useIsClient } from "@/hooks/useIsClient";
import { readGuestToeicLatestScores } from "../utils/toeic-session-utils";

export interface ToeicCatalogFilterState {
  searchQuery: string;
  source: "ALL" | ToeicExamSource;
  year: "ALL" | number;
}

const DEFAULT_PAGE_SIZE = 9;

export function useToeicCatalog() {
  const isClient = useIsClient();
  const userId = useAuthStore((state) => state.user?.id ?? null);
  const isAuthLoading = useAuthStore((state) => state.isLoading);
  const [filters, setFilters] = useState<ToeicCatalogFilterState>({
    searchQuery: "",
    source: "ALL",
    year: "ALL",
  });
  const [pageNumber, setPageNumber] = useState<number>(1);
  const debouncedSearch = useDebounce(filters.searchQuery.trim(), 300);

  const [selectedExam, setSelectedExam] = useState<ToeicCatalogDto | null>(null);
  const [isPreExamModalOpen, setIsPreExamModalOpen] = useState(false);

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: [
      "toeic",
      "catalog",
      userId,
      {
        pageNumber,
        pageSize: DEFAULT_PAGE_SIZE,
        searchTerm: debouncedSearch || undefined,
        source: filters.source !== "ALL" ? filters.source : undefined,
        year: filters.year !== "ALL" ? filters.year : undefined,
      },
    ],
    queryFn: () =>
      toeicService.getCatalog({
        pageNumber,
        pageSize: DEFAULT_PAGE_SIZE,
        searchTerm: debouncedSearch || undefined,
        source: filters.source !== "ALL" ? filters.source : undefined,
        year: filters.year !== "ALL" ? filters.year : undefined,
      }),
    enabled: !isAuthLoading,
    placeholderData: keepPreviousData,
  });

  const exams = data?.items ?? [];
  const totalItems = data?.totalItems ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / DEFAULT_PAGE_SIZE));

  const handleFilterChange = useCallback(
    (updated: Partial<ToeicCatalogFilterState>) => {
      setFilters((prev) => ({ ...prev, ...updated }));
      setPageNumber(1);
    },
    []
  );

  const handleOpenPreExam = (exam: ToeicCatalogDto) => {
    setSelectedExam(exam);
    setIsPreExamModalOpen(true);
  };

  const handleClosePreExam = () => {
    setIsPreExamModalOpen(false);
  };

  const handleResetFilters = () => {
    setFilters({
      searchQuery: "",
      source: "ALL",
      year: "ALL",
    });
    setPageNumber(1);
  };

  const guestLatestScores = useMemo(() => {
    if (!isClient || userId) return {};
    return readGuestToeicLatestScores();
  }, [isClient, userId]);

  return {
    filters,
    handleFilterChange,
    exams,
    guestLatestScores,
    pageNumber,
    setPageNumber,
    totalPages,
    totalItems,
    isPending,
    isError,
    refetch,
    selectedExam,
    isPreExamModalOpen,
    handleOpenPreExam,
    handleClosePreExam,
    handleResetFilters,
  };
}
