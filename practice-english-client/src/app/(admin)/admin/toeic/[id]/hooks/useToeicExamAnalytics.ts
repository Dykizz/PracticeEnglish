"use client";

import { useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { format, subDays } from "date-fns";
import { type DateRange } from "react-day-picker";
import { toeicService } from "@/services/toeic-service";
import { ToeicExamMode } from "@/types/toeic";
import {
  ToeicAnalyticsTimeRange,
  ToeicExamQuestionDto,
  ToeicQuestionStatDto,
} from "@/types/toeic-dto";

const SUBMISSIONS_PAGE_SIZE = 10;

export function useToeicExamAnalytics(id: string) {
  const [referenceToday] = useState<Date>(() => new Date());
  const [tzOffsetMinutes] = useState<number>(() => -new Date().getTimezoneOffset());

  const [timeRange, setTimeRange] = useState<ToeicAnalyticsTimeRange>(
    ToeicAnalyticsTimeRange.All
  );
  const [customRange, setCustomRange] = useState<DateRange | undefined>(() => ({
    from: subDays(referenceToday, 13),
    to: referenceToday,
  }));

  const [partFilter, setPartFilter] = useState<ToeicExamMode | undefined>(undefined);
  const [questionModeFilter, setQuestionModeFilter] =
    useState<ToeicExamMode | undefined>(undefined);
  const [submissionsPage, setSubmissionsPage] = useState(1);
  const [inspectingQuestion, setInspectingQuestion] =
    useState<ToeicQuestionStatDto | null>(null);

  const dateQueryParams = useMemo(() => {
    let fromDate: string | undefined;
    let toDate: string | undefined;

    if (timeRange === ToeicAnalyticsTimeRange.SevenDays) {
      fromDate = format(subDays(referenceToday, 6), "yyyy-MM-dd");
      toDate = format(referenceToday, "yyyy-MM-dd");
    } else if (timeRange === ToeicAnalyticsTimeRange.ThirtyDays) {
      fromDate = format(subDays(referenceToday, 29), "yyyy-MM-dd");
      toDate = format(referenceToday, "yyyy-MM-dd");
    } else if (timeRange === ToeicAnalyticsTimeRange.NinetyDays) {
      fromDate = format(subDays(referenceToday, 89), "yyyy-MM-dd");
      toDate = format(referenceToday, "yyyy-MM-dd");
    } else if (timeRange === ToeicAnalyticsTimeRange.Custom && customRange?.from) {
      fromDate = format(customRange.from, "yyyy-MM-dd");
      toDate = format(customRange.to ?? customRange.from, "yyyy-MM-dd");
    }

    return { fromDate, toDate, tzOffsetMinutes };
  }, [timeRange, customRange, referenceToday, tzOffsetMinutes]);

  const { data: exam, isLoading: isExamLoading } = useQuery({
    queryKey: ["admin-toeic-exam-overview-meta", id],
    queryFn: () =>
      toeicService.getExam(id, {
        mode: ToeicExamMode.Practice,
        includeSolutions: true,
      }),
    retry: 1,
  });

  const {
    data: overview,
    isLoading: isOverviewLoading,
    isError: isOverviewError,
    refetch: refetchOverview,
  } = useQuery({
    queryKey: [
      "admin-toeic-overview",
      id,
      dateQueryParams.fromDate ?? "all",
      dateQueryParams.toDate ?? "all",
      dateQueryParams.tzOffsetMinutes,
    ],
    queryFn: () => toeicService.getExamOverviewAnalytics(id, dateQueryParams),
    placeholderData: keepPreviousData,
  });

  const {
    data: questionAnalytics,
    isLoading: isQuestionsLoading,
    isFetching: isQuestionsFetching,
    isError: isQuestionsError,
    refetch: refetchQuestions,
  } = useQuery({
    queryKey: [
      "admin-toeic-questions",
      id,
      dateQueryParams.fromDate ?? "all",
      dateQueryParams.toDate ?? "all",
      dateQueryParams.tzOffsetMinutes,
      questionModeFilter,
    ],
    queryFn: () =>
      toeicService.getExamQuestionAnalytics(id, {
        ...dateQueryParams,
        mode: questionModeFilter,
      }),
    placeholderData: keepPreviousData,
  });

  const {
    data: submissionsPageData,
    isLoading: isSubmissionsLoading,
    isError: isSubmissionsError,
    refetch: refetchSubmissions,
  } = useQuery({
    queryKey: [
      "admin-toeic-submissions",
      id,
      dateQueryParams.fromDate ?? "all",
      dateQueryParams.toDate ?? "all",
      dateQueryParams.tzOffsetMinutes,
      submissionsPage,
    ],
    queryFn: () =>
      toeicService.getExamRecentSubmissions(id, {
        ...dateQueryParams,
        pageNumber: submissionsPage,
        pageSize: SUBMISSIONS_PAGE_SIZE,
      }),
    placeholderData: keepPreviousData,
  });

  const questionLookup = useMemo(() => {
    const map = new Map<number, ToeicExamQuestionDto>();
    exam?.groups.forEach((g) => {
      g.questions.forEach((q) => map.set(q.questionNumber, q));
    });
    return map;
  }, [exam]);

  const handleTimeRangeChange = (nextRange: ToeicAnalyticsTimeRange) => {
    setTimeRange(nextRange);
    setSubmissionsPage(1);
  };

  const handleCustomRangeSelect = (nextRange: DateRange | undefined) => {
    setCustomRange(nextRange);
    setSubmissionsPage(1);
  };

  const partStats = !overview
    ? []
    : partFilter === ToeicExamMode.Full
      ? overview.partAccuracyByMode.full
      : partFilter === ToeicExamMode.Practice
        ? overview.partAccuracyByMode.practice
        : overview.partAccuracyByMode.all;

  const inspectedRealQuestion = inspectingQuestion
    ? questionLookup.get(inspectingQuestion.questionNumber) ?? null
    : null;

  return {
    exam,
    isExamLoading,
    overview,
    isOverviewLoading,
    isOverviewError,
    refetchOverview,
    questionAnalytics,
    isQuestionsLoading,
    isQuestionsFetching,
    isQuestionsError,
    refetchQuestions,
    submissionsPageData,
    isSubmissionsLoading,
    isSubmissionsError,
    refetchSubmissions,
    timeRange,
    customRange,
    partFilter,
    setPartFilter,
    partStats,
    questionModeFilter,
    setQuestionModeFilter,
    submissionsPage,
    setSubmissionsPage,
    inspectingQuestion,
    setInspectingQuestion,
    inspectedRealQuestion,
    handleTimeRangeChange,
    handleCustomRangeSelect,
  };
}
