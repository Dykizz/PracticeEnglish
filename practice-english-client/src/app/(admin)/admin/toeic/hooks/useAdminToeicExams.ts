"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useDebounce } from "@/hooks/use-debounce";
import { toeicService } from "@/services/toeic-service";
import {
  ToeicCatalogDto,
  ToeicExamMode,
  ToeicExamSource,
} from "@/types/toeic-dto";
import {
  mapExamDetailToUpsertRequest,
  ToeicStatusFilter,
} from "../components/builder/toeic-builder-utils";

export function useAdminToeicExams() {
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 300);
  const [selectedSource, setSelectedSource] = useState<"all" | ToeicExamSource>("all");
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<ToeicStatusFilter>(
    ToeicStatusFilter.All
  );

  const queryParams = useMemo(
    () => ({
      pageNumber: 1,
      pageSize: 100,
      searchTerm: debouncedSearch.trim() || undefined,
      source: selectedSource !== "all" ? selectedSource : undefined,
      year: selectedYear !== "all" ? Number(selectedYear) : undefined,
      isPublished:
        selectedStatus === ToeicStatusFilter.All
          ? undefined
          : selectedStatus === ToeicStatusFilter.Published,
    }),
    [debouncedSearch, selectedSource, selectedYear, selectedStatus]
  );

  const {
    data,
    isPending: isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["admin-toeic-exams", queryParams],
    queryFn: () => toeicService.getCatalog(queryParams),
  });

  const exams = useMemo(() => data?.items ?? [], [data?.items]);

  const invalidateExams = () =>
    queryClient.invalidateQueries({ queryKey: ["admin-toeic-exams"] });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => toeicService.deleteExam(id),
    onSuccess: () => {
      toast.success("Đã xóa đề thi TOEIC.");
      invalidateExams();
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể xóa đề thi TOEIC.");
    },
  });

  const togglePublishMutation = useMutation({
    mutationFn: async (exam: ToeicCatalogDto) => {
      const detail = await toeicService.getExam(exam.id, {
        mode: ToeicExamMode.Practice,
        includeSolutions: true,
      });
      const nextPublished = !(exam.isPublished ?? true);
      const payload = mapExamDetailToUpsertRequest(detail, exam, {
        isPublished: nextPublished,
      });
      return toeicService.updateExam(exam.id, payload);
    },
    onSuccess: (_updated, exam) => {
      const wasPublished = exam.isPublished ?? true;
      toast.success(
        wasPublished
          ? `Đã chuyển "${exam.title}" về Bản nháp.`
          : `Đã xuất bản đề thi "${exam.title}".`
      );
      invalidateExams();
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể đổi trạng thái xuất bản.");
    },
  });

  const stats = useMemo(() => {
    const totalExams = exams.length;
    const publishedCount = exams.filter((e) => e.isPublished !== false).length;
    const draftCount = totalExams - publishedCount;
    const totalParticipants = exams.reduce((sum, e) => sum + (e.participantsCount ?? 0), 0);

    return {
      totalExams,
      publishedCount,
      draftCount,
      totalParticipants,
    };
  }, [exams]);

  const hasActiveFilters =
    Boolean(searchTerm.trim()) ||
    selectedSource !== "all" ||
    selectedYear !== "all" ||
    selectedStatus !== ToeicStatusFilter.All;

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedSource("all");
    setSelectedYear("all");
    setSelectedStatus(ToeicStatusFilter.All);
  };

  return {
    exams,
    stats,
    isLoading,
    isError,
    refetch,
    searchTerm,
    setSearchTerm,
    selectedSource,
    setSelectedSource,
    selectedYear,
    setSelectedYear,
    selectedStatus,
    setSelectedStatus,
    hasActiveFilters,
    resetFilters,
    deleteExam: deleteMutation.mutateAsync,
    togglePublish: togglePublishMutation.mutate,
    isDeleting: deleteMutation.isPending,
    isTogglingPublish: togglePublishMutation.isPending,
  };
}

