"use client";

import { useState, useMemo, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { ToeicOptionChoice } from "@/types/toeic";
import {
  ToeicExamGroupDto,
  ToeicExamQuestionDto,
} from "@/types/toeic-dto";
import { toeicService } from "@/services/toeic-service";
import { useAuthStore } from "@/store/use-auth-store";
import { ToeicReviewDto } from "@/types/toeic-dto";

export enum ReviewFilterType {
  All = "ALL",
  Incorrect = "INCORRECT",
  Unanswered = "UNANSWERED",
  Flagged = "FLAGGED",
}

interface UseToeicReviewProps {
  submissionId: string;
  initialFilter?: ReviewFilterType;
}

function readGuestReviewFromSession(submissionId: string): ToeicReviewDto | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(`guest_toeic_review:${submissionId}`);
    return raw ? (JSON.parse(raw) as ToeicReviewDto) : null;
  } catch {
    return null;
  }
}

export function useToeicReview({
  submissionId,
  initialFilter = ReviewFilterType.All,
}: UseToeicReviewProps) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAuthLoading = useAuthStore((s) => s.isLoading);

  const { data: review = null, isPending, isError, refetch } = useQuery({
    queryKey: ["toeic", "review", submissionId],
    queryFn: async () => {
      if (isAuthenticated) {
        return toeicService.getSubmissionReview(submissionId);
      }
      const guestReview = readGuestReviewFromSession(submissionId);
      if (!guestReview) {
        throw new Error("Không tìm thấy kết quả làm bài tạm thời.");
      }
      return guestReview;
    },
    enabled: Boolean(submissionId) && !isAuthLoading,
  });

  const submission = review?.submission ?? null;

  const [filter, setFilter] = useState<ReviewFilterType>(initialFilter);
  const [selectedQuestionNumber, setSelectedQuestionNumber] = useState<number | null>(null);

  const allQuestionsWithGroups = useMemo(() => {
    if (!review) return [];
    const items: { question: ToeicExamQuestionDto; group: ToeicExamGroupDto }[] = [];
    review.groups.forEach((group) => {
      group.questions.forEach((q) => {
        items.push({ question: q, group });
      });
    });
    return items.sort((a, b) => a.question.questionNumber - b.question.questionNumber);
  }, [review]);

  const answersMap = useMemo(() => {
    const map: Record<number, ToeicOptionChoice | null> = {};
    allQuestionsWithGroups.forEach(({ question }) => {
      map[question.questionNumber] = question.userChoice ?? null;
    });
    return map;
  }, [allQuestionsWithGroups]);

  const activeQuestionNumber =
    selectedQuestionNumber ?? (allQuestionsWithGroups[0]?.question.questionNumber ?? 1);

  const filteredQuestions = useMemo(() => {
    if (!submission) return [];
    return allQuestionsWithGroups.filter(({ question }) => {
      const qNum = question.questionNumber;
      const userChoice = answersMap[qNum] ?? null;
      const isCorrect = userChoice !== null && userChoice === question.correctChoice;
      const isUnanswered = userChoice === null || userChoice === undefined;

      if (filter === ReviewFilterType.Incorrect) {
        return !isCorrect && !isUnanswered;
      }
      if (filter === ReviewFilterType.Unanswered) {
        return isUnanswered;
      }
      if (filter === ReviewFilterType.Flagged) {
        return Boolean(question.isFlagged);
      }
      return true;
    });
  }, [allQuestionsWithGroups, submission, answersMap, filter]);

  const currentItem = useMemo(() => {
    return (
      allQuestionsWithGroups.find(
        (item) => item.question.questionNumber === activeQuestionNumber
      ) ?? allQuestionsWithGroups[0]
    );
  }, [allQuestionsWithGroups, activeQuestionNumber]);

  const jumpToQuestion = useCallback((qNum: number) => {
    setSelectedQuestionNumber(qNum);
    const qEl = document.getElementById(`question-card-${qNum}`);
    if (qEl) {
      qEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  return {
    review,
    submission,
    answersMap,
    isPending,
    isError,
    refetch,
    filter,
    setFilter,
    allQuestionsWithGroups,
    filteredQuestions,
    currentItem,
    activeQuestionNumber,
    setActiveQuestionNumber: setSelectedQuestionNumber,
    jumpToQuestion,
  };
}
