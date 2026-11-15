"use client";

import { useCallback, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { toeicService } from "@/services/toeic-service";
import { useAuthStore } from "@/store/use-auth-store";
import { ToeicPartNumber } from "@/types/toeic";
import {
  SaveToeicDictationSentenceRequest,
  ToeicDictationProgressDto,
  ToeicExamGroupDto,
  ToeicExamMode,
  ToeicTranscriptSentenceDto,
} from "@/types/toeic-dto";
import { LISTENING_PART_ORDER } from "../../constants";
import { extractDictationTargetText } from "../utils/dictation-diff";
import { useDictationAudioPlayer } from "./useDictationAudioPlayer";

function parseInitialPart(rawPart: string | null): ToeicPartNumber {
  const num = Number(rawPart);
  return LISTENING_PART_ORDER.includes(num as ToeicPartNumber)
    ? (num as ToeicPartNumber)
    : ToeicPartNumber.Part1;
}

/**
 * Điều phối dữ liệu đề nghe chép TOEIC, đồng bộ tiến trình server (khi đã đăng nhập),
 * điều hướng câu/đoạn/Part và kết hợp bộ phát audio theo từng đoạn câu.
 */
export function useToeicDictationSession(idOrSlug: string) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);

  const { data: exam, isPending, isError, refetch } = useQuery({
    queryKey: ["toeic", "dictation", idOrSlug],
    queryFn: () =>
      toeicService.getExam(idOrSlug, {
        mode: ToeicExamMode.Practice,
        parts: LISTENING_PART_ORDER,
        includeSolutions: true,
      }),
    enabled: Boolean(idOrSlug),
  });

  const dictationProgressQueryKey = useMemo(
    () => ["toeic", "dictation-progress", idOrSlug] as const,
    [idOrSlug]
  );

  const { data: serverProgress } = useQuery({
    queryKey: dictationProgressQueryKey,
    queryFn: () => toeicService.getDictationProgress(idOrSlug),
    enabled: Boolean(idOrSlug) && Boolean(user),
    retry: false,
  });

  const saveProgressMutation = useMutation({
    mutationFn: (payload: SaveToeicDictationSentenceRequest) =>
      toeicService.saveDictationSentenceProgress(idOrSlug, payload),
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: dictationProgressQueryKey });
      const previous = queryClient.getQueryData<ToeicDictationProgressDto | null>(
        dictationProgressQueryKey
      );

      queryClient.setQueryData<ToeicDictationProgressDto | null>(
        dictationProgressQueryKey,
        (old) => {
          const existingIds = old?.completedSentenceIds ?? [];
          const nextIds = existingIds.includes(payload.sentenceId)
            ? existingIds
            : [...existingIds, payload.sentenceId];
          return {
            examId: old?.examId ?? exam?.id ?? "",
            completedSentenceIds: nextIds,
            completedCount: nextIds.length,
            lastPartNumber: payload.partNumber,
            lastSentenceId: payload.sentenceId,
            lastPracticedAt: new Date().toISOString(),
          };
        }
      );

      return { previous };
    },
    onError: (_error, _payload, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(dictationProgressQueryKey, context.previous);
      }
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(dictationProgressQueryKey, updated);
      queryClient.invalidateQueries({ queryKey: ["toeic", "catalog"] });
    },
  });

  const listeningGroups = useMemo(() => {
    if (!exam) return [];
    return exam.groups
      .filter((g) => LISTENING_PART_ORDER.includes(g.partNumber))
      .map((g) => ({
        ...g,
        transcriptSentences: (g.transcriptSentences ?? []).filter(
          (s) => extractDictationTargetText(s.englishText).length > 0
        ),
      }))
      .filter((g) => g.transcriptSentences.length > 0);
  }, [exam]);

  const availableParts = useMemo(
    () =>
      LISTENING_PART_ORDER.filter((part) =>
        listeningGroups.some((g) => g.partNumber === part)
      ),
    [listeningGroups]
  );

  const hasExplicitPart = searchParams.has("part");
  const requestedPart = parseInitialPart(searchParams.get("part"));
  const preferredPart = hasExplicitPart
    ? requestedPart
    : (serverProgress?.lastPartNumber ?? requestedPart);
  const activePart = availableParts.includes(preferredPart)
    ? preferredPart
    : (availableParts[0] ?? ToeicPartNumber.Part1);

  const partGroups = useMemo(
    () => listeningGroups.filter((g) => g.partNumber === activePart),
    [listeningGroups, activePart]
  );

  const [selectedGroupCode, setSelectedGroupCode] = useState<string | null>(
    null
  );
  const [selectedSentenceId, setSelectedSentenceId] = useState<string | null>(
    null
  );

  const completedSet = useMemo(() => {
    if (!user || !serverProgress?.completedSentenceIds?.length) {
      return new Set<string>();
    }
    return new Set(serverProgress.completedSentenceIds);
  }, [user, serverProgress]);

  const defaultResumeTarget = useMemo(() => {
    if (partGroups.length === 0) return null;

    const flattened = partGroups.flatMap((group) =>
      (group.transcriptSentences ?? []).map((sentence) => ({
        groupCode: group.groupCode ?? null,
        sentenceId: sentence.id,
      }))
    );
    if (flattened.length === 0) return null;

    const lastIdx = serverProgress?.lastSentenceId
      ? flattened.findIndex(
          (item) => item.sentenceId === serverProgress.lastSentenceId
        )
      : -1;

    if (lastIdx >= 0) {
      const nextFromLast = flattened
        .slice(lastIdx)
        .find((item) => !completedSet.has(item.sentenceId));
      if (nextFromLast) return nextFromLast;
    }

    return (
      flattened.find((item) => !completedSet.has(item.sentenceId)) ??
      (lastIdx >= 0 ? flattened[lastIdx] : flattened[0])
    );
  }, [partGroups, completedSet, serverProgress]);

  const activeGroup: ToeicExamGroupDto | null = useMemo(() => {
    if (partGroups.length === 0) return null;
    const targetGroupCode =
      selectedGroupCode ?? defaultResumeTarget?.groupCode ?? null;
    return (
      partGroups.find((g) => g.groupCode === targetGroupCode) ?? partGroups[0]
    );
  }, [partGroups, selectedGroupCode, defaultResumeTarget]);

  const activeSentences = useMemo(
    () => activeGroup?.transcriptSentences ?? [],
    [activeGroup]
  );

  const activeSentenceIndex = useMemo(() => {
    if (activeSentences.length === 0) return 0;
    const targetSentenceId =
      selectedSentenceId ?? defaultResumeTarget?.sentenceId ?? null;
    const found = activeSentences.findIndex((s) => s.id === targetSentenceId);
    return found >= 0 ? found : 0;
  }, [activeSentences, selectedSentenceId, defaultResumeTarget]);

  const activeSentence: ToeicTranscriptSentenceDto | null =
    activeSentences[activeSentenceIndex] ?? null;

  const [userInput, setUserInput] = useState("");
  const [showAnswer, setShowAnswer] = useState(false);

  const audioPlayer = useDictationAudioPlayer({
    audioUrl: activeGroup?.audioUrl,
    activeSentence,
  });
  const { stopAudio, resetSegmentProgress } = audioPlayer;

  const resetInteractionForSentence = useCallback(() => {
    stopAudio();
    resetSegmentProgress();
    setShowAnswer(false);
    setUserInput("");
  }, [resetSegmentProgress, stopAudio]);

  const selectPart = useCallback(
    (part: ToeicPartNumber) => {
      stopAudio();
      resetSegmentProgress();
      setSelectedGroupCode(null);
      setSelectedSentenceId(null);
      setUserInput("");
      setShowAnswer(false);
      router.replace(`/toeic/dictation/${encodeURIComponent(idOrSlug)}?part=${part}`, {
        scroll: false,
      });
    },
    [idOrSlug, resetSegmentProgress, router, stopAudio]
  );

  const selectGroup = useCallback(
    (group: ToeicExamGroupDto) => {
      setSelectedGroupCode(group.groupCode ?? null);
      const firstSentence = group.transcriptSentences?.[0] ?? null;
      setSelectedSentenceId(firstSentence?.id ?? null);
      resetInteractionForSentence();
    },
    [resetInteractionForSentence]
  );

  const selectSentence = useCallback(
    (sentence: ToeicTranscriptSentenceDto) => {
      setSelectedSentenceId(sentence.id);
      resetInteractionForSentence();
    },
    [resetInteractionForSentence]
  );

  const goToRelativeSentence = useCallback(
    (delta: -1 | 1) => {
      if (!activeGroup) return;
      const nextIdx = activeSentenceIndex + delta;
      if (nextIdx >= 0 && nextIdx < activeSentences.length) {
        selectSentence(activeSentences[nextIdx]);
        return;
      }

      const currentGroupIdx = partGroups.findIndex(
        (g) => g.groupCode === activeGroup.groupCode
      );
      const nextGroup = partGroups[currentGroupIdx + delta];
      if (!nextGroup) return;

      const targetSentences = nextGroup.transcriptSentences ?? [];
      const targetSentence =
        delta > 0
          ? targetSentences[0]
          : targetSentences[targetSentences.length - 1];
      setSelectedGroupCode(nextGroup.groupCode ?? null);
      setSelectedSentenceId(targetSentence?.id ?? null);
      resetInteractionForSentence();
    },
    [
      activeGroup,
      activeSentenceIndex,
      activeSentences,
      partGroups,
      resetInteractionForSentence,
      selectSentence,
    ]
  );

  const clearProgressMutation = useMutation({
    mutationFn: () => toeicService.clearDictationProgress(idOrSlug),
    onSuccess: () => {
      queryClient.setQueryData<ToeicDictationProgressDto>(
        dictationProgressQueryKey,
        {
          examId: exam?.id ?? "",
          completedSentenceIds: [],
          completedCount: 0,
          lastPartNumber: null,
          lastSentenceId: null,
          lastPracticedAt: null,
        }
      );
      queryClient.invalidateQueries({ queryKey: ["toeic", "catalog"] });
      toast.success("Đã xóa tiến trình nghe chép.");
    },
    onError: () => {
      toast.error("Không thể xóa tiến trình nghe chép. Vui lòng thử lại.");
    },
  });

  const markSentenceComplete = useCallback(() => {
    if (!activeSentence || !user) return;
    if (completedSet.has(activeSentence.id)) return;

    // Giữ nguyên câu hiện tại trên màn hình sau khi hoàn thành để không tự nhảy sang câu khác
    if (activeGroup?.groupCode) {
      setSelectedGroupCode(activeGroup.groupCode);
    }
    setSelectedSentenceId(activeSentence.id);
    saveProgressMutation.mutate({
      sentenceId: activeSentence.id,
      partNumber: activePart,
    });
  }, [
    activeGroup,
    activeSentence,
    activePart,
    completedSet,
    saveProgressMutation,
    user,
  ]);

  const clearProgress = useCallback(async () => {
    if (!user) return;
    stopAudio();
    resetSegmentProgress();
    await clearProgressMutation.mutateAsync();
    setSelectedGroupCode(null);
    setSelectedSentenceId(null);
    setUserInput("");
    setShowAnswer(false);
  }, [clearProgressMutation, resetSegmentProgress, stopAudio, user]);

  return {
    exam,
    isPending,
    isError,
    refetch,
    isLoggedIn: Boolean(user),
    lastPracticedAt: serverProgress?.lastPracticedAt ?? null,
    availableParts,
    activePart,
    listeningGroups,
    partGroups,
    activeGroup,
    activeSentences,
    activeSentence,
    activeSentenceIndex,
    completedSet,
    userInput,
    setUserInput,
    showAnswer,
    setShowAnswer,
    ...audioPlayer,
    selectPart,
    selectGroup,
    selectSentence,
    goToRelativeSentence,
    markSentenceComplete,
    clearProgress,
    isClearingProgress: clearProgressMutation.isPending,
  };
}
