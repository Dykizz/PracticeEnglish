"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ALL_TOEIC_PARTS,
  ToeicExamMode,
  ToeicPartNumber,
  ToeicOptionChoice,
} from "@/types/toeic";
import {
  SaveToeicSessionRequest,
  SubmitToeicExamRequest,
  ToeicExamDetailDto,
  ToeicExamGroupDto,
  ToeicExamQuestionDto,
  ToeicSessionStateDto,
} from "@/types/toeic-dto";
import { toeicService } from "@/services/toeic-service";
import {
  clearLocalToeicSessionDraft,
  resolveRestoredToeicSession,
  saveGuestToeicLatestResult,
  writeLocalToeicSessionDraft,
} from "@/app/(main)/toeic/lr/utils/toeic-session-utils";
import { wrongAnswerKeys } from "@/app/(main)/toeic/wrong-answers/hooks/useToeicWrongAnswers";
import { useAuthStore } from "@/store/use-auth-store";
import { useDebounce } from "@/hooks/use-debounce";
import { toast } from "sonner";

interface UseToeicExamDataProps {
  examId: string;
  initialMode?: ToeicExamMode;
  initialParts?: ToeicPartNumber[];
}

export function useToeicExamData({
  examId,
  initialMode = ToeicExamMode.Full,
  initialParts = ALL_TOEIC_PARTS,
}: UseToeicExamDataProps) {
  const user = useAuthStore((state) => state.user);
  const isAuthLoading = useAuthStore((state) => state.isLoading);
  const lastInteractiveLoginAt = useAuthStore(
    (state) => state.lastInteractiveLoginAt
  );
  const [mountTimestamp] = useState(() => Date.now());
  const partsKey = initialParts.join(",");

  const examQuery = useQuery({
    queryKey: ["toeic", "exam", examId, initialMode, partsKey],
    queryFn: () =>
      toeicService.getExam(examId, {
        mode: initialMode,
        parts: initialParts,
        includeSolutions: initialMode !== ToeicExamMode.Full,
      }),
    enabled: Boolean(examId),
  });

  // Nếu người dùng mới đăng nhập ngay trên trang làm bài (từ tư cách khách),
  // không tải đè session cũ để tránh unmount mất đáp án hiện tại và modal đang mở.
  const loggedInDuringThisPage =
    lastInteractiveLoginAt !== null && lastInteractiveLoginAt >= mountTimestamp;
  const shouldRestoreSession =
    Boolean(user) && !isAuthLoading && !loggedInDuringThisPage;

  const sessionQuery = useQuery({
    queryKey: ["toeic", "session", examId, initialMode],
    queryFn: () => toeicService.getSession(examId, initialMode),
    enabled: Boolean(examId) && shouldRestoreSession,
    staleTime: 0,
    retry: false,
  });

  const resolvedExamId = examQuery.data?.id;
  const initialSession = useMemo(() => {
    if (!shouldRestoreSession || !resolvedExamId) return null;
    return resolveRestoredToeicSession(
      user!.id,
      resolvedExamId,
      initialMode,
      sessionQuery.data ?? null
    );
  }, [shouldRestoreSession, user, resolvedExamId, initialMode, sessionQuery.data]);

  return {
    exam: examQuery.data ?? null,
    initialSession,
    isPending:
      examQuery.isPending ||
      isAuthLoading ||
      (shouldRestoreSession && sessionQuery.isPending),
    isError: examQuery.isError,
    refetch: examQuery.refetch,
  };
}

interface UseToeicExamSessionProps {
  exam: ToeicExamDetailDto;
  initialSession: ToeicSessionStateDto | null;
  initialMode?: ToeicExamMode;
  initialParts?: ToeicPartNumber[];
  initialDurationMinutes?: number;
  isTimerPaused?: boolean;
}

export function useToeicExamSession({
  exam,
  initialSession,
  initialMode = ToeicExamMode.Full,
  initialParts = ALL_TOEIC_PARTS,
  initialDurationMinutes = 120,
  isTimerPaused = false,
}: UseToeicExamSessionProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);

  const allExamQuestions = useMemo(() => {
    const questions: { question: ToeicExamQuestionDto; group: ToeicExamGroupDto }[] = [];
    exam.groups.forEach((group) => {
      group.questions.forEach((q) => {
        questions.push({ question: q, group });
      });
    });
    return questions.sort((a, b) => a.question.questionNumber - b.question.questionNumber);
  }, [exam]);

  const activeQuestions = useMemo(() => {
    if (!initialParts || initialParts.length === 0) return allExamQuestions;
    return allExamQuestions.filter((item) =>
      initialParts.includes(item.question.partNumber)
    );
  }, [allExamQuestions, initialParts]);

  const activeGroups = useMemo(() => {
    const groupMap = new Map<
      string,
      {
        group: ToeicExamGroupDto;
        questions: ToeicExamQuestionDto[];
        firstQuestionNumber: number;
        partNumber: ToeicPartNumber;
      }
    >();
    activeQuestions.forEach(({ question, group }) => {
      const existing = groupMap.get(group.id);
      if (existing) {
        existing.questions.push(question);
      } else {
        groupMap.set(group.id, {
          group,
          questions: [question],
          firstQuestionNumber: question.questionNumber,
          partNumber: question.partNumber,
        });
      }
    });
    return Array.from(groupMap.values());
  }, [activeQuestions]);

  const isPracticeMode = initialMode === ToeicExamMode.Practice;

  const [currentQuestionNumber, setCurrentQuestionNumber] = useState<number>(() => {
    const savedNumber = initialSession?.currentQuestionNumber;
    if (
      savedNumber !== undefined &&
      activeQuestions.some((item) => item.question.questionNumber === savedNumber)
    ) {
      return savedNumber;
    }
    return activeQuestions[0]?.question.questionNumber ?? 1;
  });

  const [answers, setAnswers] = useState<Record<number, ToeicOptionChoice | null>>(() => {
    if (!initialSession?.answers) return {};
    const validNumbers = new Set(activeQuestions.map((item) => item.question.questionNumber));
    const restored: Record<number, ToeicOptionChoice | null> = {};
    Object.entries(initialSession.answers).forEach(([k, v]) => {
      const qNum = Number(k);
      if (validNumbers.has(qNum)) {
        restored[qNum] = v as ToeicOptionChoice | null;
      }
    });
    return restored;
  });

  const [flags, setFlags] = useState<Record<number, boolean>>(() => {
    if (!initialSession?.flags) return {};
    const validNumbers = new Set(activeQuestions.map((item) => item.question.questionNumber));
    return initialSession.flags.reduce<Record<number, boolean>>((acc, qNum) => {
      if (validNumbers.has(qNum)) {
        acc[qNum] = true;
      }
      return acc;
    }, {});
  });

  const [remainingTime, setRemainingTime] = useState<number>(() => {
    if (
      typeof initialSession?.remainingTimeSeconds === "number" &&
      initialSession.remainingTimeSeconds > 0
    ) {
      return initialSession.remainingTimeSeconds;
    }
    return initialDurationMinutes > 0 ? initialDurationMinutes * 60 : 0;
  });

  const [elapsedTime, setElapsedTime] = useState<number>(() => {
    if (
      typeof initialSession?.elapsedTimeSeconds === "number" &&
      initialSession.elapsedTimeSeconds > 0
    ) {
      return initialSession.elapsedTimeSeconds;
    }
    return 0;
  });

  const [partTimeSpentSeconds, setPartTimeSpentSeconds] = useState<Record<number, number>>(() => {
    if (!initialSession?.partTimeSpentSeconds) return {};
    const restored: Record<number, number> = {};
    Object.entries(initialSession.partTimeSpentSeconds).forEach(([part, sec]) => {
      const partNum = Number(part);
      if (Number.isFinite(partNum) && typeof sec === "number" && sec > 0) {
        restored[partNum] = sec;
      }
    });
    return restored;
  });
  const currentPartRef = useRef<number | null>(null);

  const hasTimeLimit = initialDurationMinutes > 0;

  const [isPracticeTimeUp, setIsPracticeTimeUp] = useState<boolean>(() => {
    if (!isPracticeMode || !hasTimeLimit) return false;
    return (
      typeof initialSession?.remainingTimeSeconds === "number" &&
      initialSession.remainingTimeSeconds <= 0
    );
  });

  const hasNotifiedTimeUpRef = useRef<boolean>(isPracticeTimeUp);
  const [isFullTestTimeUp, setIsFullTestTimeUp] = useState<boolean>(false);
  const [isSubmitDialogOpen, setIsSubmitDialogOpen] = useState<boolean>(false);
  const hasSubmittedRef = useRef<boolean>(false);

  const hasNotifiedRestoreRef = useRef<boolean>(false);
  useEffect(() => {
    if (initialSession && !hasNotifiedRestoreRef.current) {
      hasNotifiedRestoreRef.current = true;
      toast.info("Đã tự động khôi phục tiến độ làm bài gần nhất của bạn!", {
        id: `toeic-restore-${exam.id}`,
      });
    }
  }, [initialSession, exam.id]);

  const submitMutation = useMutation({
    mutationFn: (payload: SubmitToeicExamRequest) =>
      toeicService.submitExam(exam.id, payload),
    onSuccess: (review) => {
      hasSubmittedRef.current = true;
      if (user) {
        clearLocalToeicSessionDraft(user.id, exam.id, initialMode);
        queryClient.invalidateQueries({ queryKey: ["toeic", "session"] });
        queryClient.invalidateQueries({ queryKey: ["toeic", "catalog"] });
        queryClient.invalidateQueries({ queryKey: wrongAnswerKeys.all });
      } else {
        queryClient.setQueryData(["toeic", "review", review.submission.id], review);
        saveGuestToeicLatestResult(exam.id, review);
      }
      toast.success(isPracticeMode ? "Hoàn thành buổi luyện tập!" : "Nộp bài thi thành công!");
      router.push(`/toeic/lr/${exam.slug || exam.id}/result/${review.submission.id}`);
    },
    onError: () => {
      hasSubmittedRef.current = false;
      toast.error("Không thể nộp bài thi. Vui lòng thử lại!");
    },
  });

  const abandonMutation = useMutation({
    mutationFn: async () => {
      if (!user) return;
      await toeicService.clearSession(exam.id, initialMode);
    },
    onSuccess: () => {
      if (user) {
        clearLocalToeicSessionDraft(user.id, exam.id, initialMode);
      }
      queryClient.invalidateQueries({ queryKey: ["toeic", "session"] });
      queryClient.invalidateQueries({ queryKey: ["toeic", "catalog"] });
      queryClient.invalidateQueries({ queryKey: wrongAnswerKeys.all });
      toast.success("Đã hủy phiên làm bài!");
      router.push("/toeic/lr");
    },
    onError: () => {
      hasSubmittedRef.current = false;
      toast.error("Không thể hủy phiên làm bài. Vui lòng thử lại!");
    },
  });

  const handleAbandonSession = useCallback(() => {
    if (hasSubmittedRef.current || abandonMutation.isPending) return;
    hasSubmittedRef.current = true;
    abandonMutation.mutate();
  }, [abandonMutation]);

  const handleSubmitExamDirect = useCallback(() => {
    if (hasSubmittedRef.current || submitMutation.isPending) return;
    hasSubmittedRef.current = true;

    const totalDurationSeconds = initialDurationMinutes > 0 ? initialDurationMinutes * 60 : 0;
    const durationSpentSeconds = isPracticeMode
      ? elapsedTime
      : Math.max(0, totalDurationSeconds - remainingTime);
    const flagNumbers = Object.entries(flags)
      .filter(([, isFlagged]) => isFlagged)
      .map(([qNum]) => Number(qNum));

    submitMutation.mutate({
      mode: initialMode,
      selectedParts: initialParts,
      durationSpentSeconds,
      answers,
      flags: flagNumbers,
      partTimeSpentSeconds,
    });
  }, [
    submitMutation,
    initialDurationMinutes,
    isPracticeMode,
    elapsedTime,
    remainingTime,
    initialMode,
    initialParts,
    answers,
    flags,
    partTimeSpentSeconds,
  ]);

  useEffect(() => {
    if (isTimerPaused) return;

    const incrementActivePartTime = () => {
      const activePart = currentPartRef.current;
      if (!activePart) return;
      setPartTimeSpentSeconds((prev) => ({
        ...prev,
        [activePart]: (prev[activePart] ?? 0) + 1,
      }));
    };

    if (isPracticeMode) {
      if (hasTimeLimit) {
        const timer = setInterval(() => {
          setElapsedTime((prev) => prev + 1);
          incrementActivePartTime();
          setRemainingTime((prev) => {
            if (prev <= 1) {
              setIsPracticeTimeUp(true);
              if (!hasNotifiedTimeUpRef.current) {
                hasNotifiedTimeUpRef.current = true;
                toast.warning(
                  "Đã hết thời gian luyện tập theo mục tiêu! Bạn vẫn có thể tiếp tục làm bài.",
                  {
                    id: `practice-time-up-${exam.id}`,
                    duration: 6000,
                  }
                );
              }
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
        return () => clearInterval(timer);
      }

      const timer = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
        incrementActivePartTime();
      }, 1000);
      return () => clearInterval(timer);
    }

    if (initialDurationMinutes <= 0) return;

    const timer = setInterval(() => {
      incrementActivePartTime();
      setRemainingTime((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsFullTestTimeUp(true);
          setIsSubmitDialogOpen(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [
    isTimerPaused,
    isPracticeMode,
    hasTimeLimit,
    initialDurationMinutes,
    exam.id,
  ]);

  const latestSessionRef = useRef<SaveToeicSessionRequest | null>(null);
  const lastLocalSavedSignatureRef = useRef<string | null>(null);
  const lastDbSavedSignatureRef = useRef<string | null>(null);
  const hasInitializedSignaturesRef = useRef<boolean>(false);
  const isRestoredFromLocal = Boolean(initialSession?.id?.startsWith("local-"));

  useEffect(() => {
    const flagNumbers = Object.entries(flags)
      .filter(([, isFlagged]) => isFlagged)
      .map(([qNum]) => Number(qNum));

    const snapshot: SaveToeicSessionRequest = {
      mode: initialMode,
      selectedParts: initialParts,
      remainingTimeSeconds: remainingTime,
      elapsedTimeSeconds: elapsedTime,
      totalDurationSeconds: initialDurationMinutes > 0 ? initialDurationMinutes * 60 : 0,
      currentQuestionNumber,
      answers,
      flags: flagNumbers,
      partTimeSpentSeconds,
    };

    latestSessionRef.current = snapshot;

    // Khởi tạo mốc so sánh ở lần render đầu tiên để không lưu thừa khi vừa mở đề
    if (!hasInitializedSignaturesRef.current) {
      hasInitializedSignaturesRef.current = true;
      const initialSignature = JSON.stringify(snapshot);
      lastLocalSavedSignatureRef.current = initialSignature;
      lastDbSavedSignatureRef.current = isRestoredFromLocal ? null : initialSignature;
    }
  }, [
    initialMode,
    initialParts,
    initialDurationMinutes,
    remainingTime,
    elapsedTime,
    currentQuestionNumber,
    answers,
    flags,
    partTimeSpentSeconds,
    isRestoredFromLocal,
  ]);

  const flushLocalDraft = useCallback(() => {
    if (!user || hasSubmittedRef.current) return;
    const payload = latestSessionRef.current;
    if (!payload) return;
    const signature = JSON.stringify(payload);
    if (signature === lastLocalSavedSignatureRef.current) return;

    writeLocalToeicSessionDraft(user.id, exam.id, payload);
    lastLocalSavedSignatureRef.current = signature;
  }, [user, exam.id]);

  const flushDbSession = useCallback(
    (useKeepalive = false) => {
      if (!user || hasSubmittedRef.current) return;
      const payload = latestSessionRef.current;
      if (!payload) return;
      const signature = JSON.stringify(payload);
      if (signature === lastDbSavedSignatureRef.current) return;

      if (useKeepalive) {
        lastDbSavedSignatureRef.current = signature;
        toeicService.saveSessionKeepalive(exam.id, payload);
        return;
      }

      toeicService
        .saveSession(exam.id, payload)
        .then(() => {
          lastDbSavedSignatureRef.current = signature;
        })
        .catch(() => {
          // Bỏ qua lỗi lưu ngầm; chu kỳ tiếp theo sẽ thử lại vì signature chưa được cập nhật
        });
    },
    [user, exam.id]
  );

  const userActionsPayload = useMemo(
    () => ({
      answers,
      flags,
      currentQuestionNumber,
    }),
    [answers, flags, currentQuestionNumber]
  );

  const debouncedUserActions = useDebounce(userActionsPayload, 5000);

  // Debounce 5 giây sau thao tác của người dùng để lưu nháp xuống localStorage
  useEffect(() => {
    flushLocalDraft();
  }, [debouncedUserActions, flushLocalDraft]);

  // Định kỳ mỗi 1 phút đồng bộ lên DB nếu có thay đổi (tạm dừng khi pause hoặc ẩn tab)
  useEffect(() => {
    const timer = setInterval(() => {
      if (isTimerPaused || document.visibilityState === "hidden") return;
      flushDbSession(false);
    }, 60_000);
    return () => clearInterval(timer);
  }, [flushDbSession, isTimerPaused]);

  useEffect(() => {
    const flushBeforeLeaving = () => {
      flushLocalDraft();
      flushDbSession(true);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        flushBeforeLeaving();
      }
    };

    window.addEventListener("beforeunload", flushBeforeLeaving);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("beforeunload", flushBeforeLeaving);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      // Lưu nháp và đồng bộ keepalive khi người dùng điều hướng sang route khác trong SPA
      flushBeforeLeaving();
    };
  }, [flushLocalDraft, flushDbSession]);

  const handleSelectAnswer = useCallback(
    (questionNum: number, choice: ToeicOptionChoice) => {
      if (isFullTestTimeUp) return;

      if (isPracticeMode) {
        const item = activeQuestions.find(
          (q) => q.question.questionNumber === questionNum
        );
        if (item) {
          const isClusteredGroup = item.group.questions.length > 1;
          const currentAnswer = answers[questionNum];
          const hasAnswered = currentAnswer !== null && currentAnswer !== undefined;

          if (!isClusteredGroup && hasAnswered) {
            return;
          }

          if (isClusteredGroup) {
            const isGroupAllAnswered = item.group.questions.every(
              (q) => answers[q.questionNumber] !== null && answers[q.questionNumber] !== undefined
            );
            if (isGroupAllAnswered) {
              return;
            }
          }
        }
      }

      setAnswers((prev) => {
        const next = { ...prev };
        if (next[questionNum] === choice) {
          next[questionNum] = null;
        } else {
          next[questionNum] = choice;
        }
        return next;
      });
    },
    [isFullTestTimeUp, isPracticeMode, activeQuestions, answers]
  );

  const handleToggleFlag = useCallback(
    (questionNum: number) => {
      if (isFullTestTimeUp) return;
      setFlags((prev) => ({
        ...prev,
        [questionNum]: !prev[questionNum],
      }));
    },
    [isFullTestTimeUp]
  );

  const jumpToQuestion = useCallback((qNum: number) => {
    setCurrentQuestionNumber(qNum);
  }, []);

  const rawIndex = useMemo(() => {
    return activeQuestions.findIndex(
      (item) => item.question.questionNumber === currentQuestionNumber
    );
  }, [activeQuestions, currentQuestionNumber]);

  const currentIndex = rawIndex >= 0 ? rawIndex : 0;
  const currentItem = activeQuestions[currentIndex];
  const resolvedQuestionNumber =
    currentItem?.question.questionNumber ?? currentQuestionNumber;

  const currentGroupIndex = useMemo(() => {
    if (!currentItem) return 0;
    const idx = activeGroups.findIndex((g) => g.group.id === currentItem.group.id);
    return idx >= 0 ? idx : 0;
  }, [activeGroups, currentItem]);

  const prevGroupItem =
    currentGroupIndex > 0 ? activeGroups[currentGroupIndex - 1] : null;
  const nextGroupItem =
    currentGroupIndex < activeGroups.length - 1
      ? activeGroups[currentGroupIndex + 1]
      : null;
  const hasPrevGroup = prevGroupItem !== null;
  const hasNextGroup = nextGroupItem !== null;

  useEffect(() => {
    currentPartRef.current = currentItem?.group.partNumber ?? null;
  }, [currentItem]);

  const nextGroup = useCallback(() => {
    if (nextGroupItem) {
      setCurrentQuestionNumber(nextGroupItem.firstQuestionNumber);
    }
  }, [nextGroupItem]);

  const prevGroup = useCallback(() => {
    if (prevGroupItem) {
      setCurrentQuestionNumber(prevGroupItem.firstQuestionNumber);
    }
  }, [prevGroupItem]);

  const answeredCount = useMemo(() => {
    return activeQuestions.filter((item) => {
      const val = answers[item.question.questionNumber];
      return val !== null && val !== undefined;
    }).length;
  }, [activeQuestions, answers]);

  const flaggedCount = useMemo(() => {
    return activeQuestions.filter((item) => Boolean(flags[item.question.questionNumber])).length;
  }, [activeQuestions, flags]);

  const unansweredCount = useMemo(() => {
    return Math.max(0, activeQuestions.length - answeredCount);
  }, [activeQuestions.length, answeredCount]);

  return {
    exam,
    activeQuestions,
    currentItem,
    currentQuestionNumber: resolvedQuestionNumber,
    currentIndex,
    nextGroupItem,
    hasPrevGroup,
    hasNextGroup,
    answers,
    flags,
    remainingTime,
    elapsedTime,
    hasTimeLimit,
    isPracticeTimeUp,
    isFullTestTimeUp,
    isPracticeMode,
    isSubmitting: submitMutation.isPending,
    isAbandoning: abandonMutation.isPending,
    isSubmitDialogOpen,
    setIsSubmitDialogOpen,
    handleSelectAnswer,
    handleToggleFlag,
    jumpToQuestion,
    nextGroup,
    prevGroup,
    handleSubmitExamDirect,
    handleAbandonSession,
    answeredCount,
    flaggedCount,
    unansweredCount,
    totalQuestions: activeQuestions.length,
  };
}
