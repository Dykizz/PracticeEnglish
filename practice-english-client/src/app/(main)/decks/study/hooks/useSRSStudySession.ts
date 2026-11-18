"use client";

import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useIsClient } from "@/hooks/useIsClient";
import { useAuthStore } from "@/store/use-auth-store";
import { deckService } from "@/services/deck-service";
import { SessionSummaryResult } from "@/types/srs";
import {
  SrsRating,
  SrsState,
  StudyQueueFilter,
  StudyMode,
  StudyCardDto,
  RecordStudyRatingDto,
  DeckDetailDto,
} from "@/types/deck";
import { VocabularyDto } from "@/types/vocabulary";
import { speakWord, stopSpeech } from "@/lib/speech";
import { deckKeys } from "../../hooks/useDecksDashboard";

export const STUDY_MODE_LABELS: Record<StudyMode, string> = {
  [StudyMode.Flashcard]: "Flashcard",
  [StudyMode.Quiz]: "Trắc nghiệm",
  [StudyMode.Typing]: "Gõ chính tả",
  [StudyMode.Listening]: "Luyện nghe",
  [StudyMode.Random]: "Ngẫu nhiên",
};

const INITIAL_SUMMARY: SessionSummaryResult = {
  cardsReviewed: 0, againCount: 0, hardCount: 0, goodCount: 0, easyCount: 0, durationSeconds: 0, xpEarned: 0,
};

export const STUDY_QUEUE_QUERY_KEY = (deckId?: string, filter?: string) =>
  ["study-queue", deckId ?? "daily-due", filter ?? "standard"] as const;

export function useSRSStudySession(deckId?: string, studyFilter?: string) {
  const isClient = useIsClient();
  const queryClient = useQueryClient();
  const isAuthLoading = useAuthStore((state) => state.isLoading);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const startTimeRef = useRef<number | null>(null);
  const hasSpokenFirstRef = useRef<boolean>(false);
  const isRatingRef = useRef<boolean>(false);

  const queueFilter: StudyQueueFilter =
    Object.values(StudyQueueFilter).includes(studyFilter as StudyQueueFilter)
      ? (studyFilter as StudyQueueFilter)
      : StudyQueueFilter.Standard;

  const isDailyDueMode = !deckId;

  const {
    data: authInitialCards = [],
    isLoading: isQueueLoading,
    isError: isQueueError,
    refetch,
  } = useQuery({
    queryKey: STUDY_QUEUE_QUERY_KEY(deckId, queueFilter),
    queryFn: async () => {
      if (deckId) {
        return deckService.getStudyQueue(deckId, queueFilter, 20);
      }
      return deckService.getDailyDueQueue(50);
    },
    enabled: Boolean(isClient && !isAuthLoading && isAuthenticated),
    staleTime: Infinity,
    gcTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const {
    data: deck,
    isLoading: isDeckLoading,
    isError: isDeckError,
  } = useQuery<DeckDetailDto>({
    queryKey: deckKeys.detail(deckId ?? ""),
    queryFn: () => deckService.getDeckDetail(deckId!),
    enabled: Boolean(isClient && deckId && !isAuthLoading),
    staleTime: 60 * 1000,
  });

  // Khách ẩn danh học bộ thẻ công khai: lấy toàn bộ từ trong bộ thẻ, không lưu tiến độ
  const deckWords = deck?.words;
  const guestCards = useMemo<StudyCardDto[]>(() => {
    if (isAuthenticated || !deckWords?.length) return [];
    return deckWords.map((w) => ({
      vocabulary: w,
      progress: {
        vocabularyId: w.id,
        state: SrsState.New,
        repetition: 0,
        intervalDays: 0,
        easeFactor: 2.5,
        againCount: 0,
        nextReviewAt: null,
        lastReviewedAt: null,
      },
      isDue: false,
    }));
  }, [isAuthenticated, deckWords]);

  const initialCards = isAuthenticated ? authInitialCards : guestCards;
  const isActiveQueueLoading = isAuthenticated
    ? isQueueLoading
    : Boolean(deckId && isDeckLoading);
  const isError = isAuthenticated
    ? isQueueError
    : Boolean(deckId && isDeckError);

  // Tải ngầm kho từ gây nhiễu cho Quiz & Luyện nghe ngay khi vào phiên học
  const { data: distractorPool = [] } = useQuery({
    queryKey: ["study-distractor-pool"],
    queryFn: () => deckService.getDistractorPool(40),
    enabled: Boolean(isClient && !isAuthLoading && isAuthenticated),
    staleTime: 10 * 60 * 1000,
    gcTime: 20 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const [studyMode, setStudyMode] = useState<StudyMode>(StudyMode.Flashcard);
  const [extraCards, setExtraCards] = useState<StudyCardDto[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [summary, setSummary] = useState<SessionSummaryResult>(INITIAL_SUMMARY);

  useEffect(() => {
    hasSpokenFirstRef.current = false;
    startTimeRef.current = null;
  }, [deckId, queueFilter]);

  // Cleanup âm thanh khi rời khỏi trang học
  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const cards = useMemo(() => [...initialCards, ...extraCards], [initialCards, extraCards]);

  // Kết hợp từ vựng trong phiên học với kho distractor tải ngầm để tạo phương án trắc nghiệm chất lượng cao
  const allVocabularies = useMemo<VocabularyDto[]>(() => {
    const sessionVocabs = cards.map((c) => c.vocabulary);
    const poolVocabs: VocabularyDto[] = distractorPool.map((d) => ({
      id: d.id,
      word: d.word,
      partOfSpeech: d.partOfSpeech,
      cefrLevel: d.cefrLevel,
      vietnameseMeaning: d.vietnameseMeaning,
      collocations: [],
    }));

    const uniqueMap = new Map<string, VocabularyDto>();
    for (const v of sessionVocabs) {
      uniqueMap.set(v.id, v);
    }
    for (const v of poolVocabs) {
      if (!uniqueMap.has(v.id)) {
        uniqueMap.set(v.id, v);
      }
    }
    return Array.from(uniqueMap.values());
  }, [cards, distractorPool]);

  const currentCard = useMemo(() => {
    if (currentIndex >= cards.length) return null;
    return cards[currentIndex];
  }, [cards, currentIndex]);

  const isFinished = !isActiveQueueLoading && (cards.length === 0 || currentIndex >= cards.length);

  // Phát âm từ đầu tiên khi tải xong hàng đợi ban đầu
  useEffect(() => {
    if (!hasSpokenFirstRef.current && initialCards.length > 0) {
      hasSpokenFirstRef.current = true;
      if (startTimeRef.current === null) {
        startTimeRef.current = Date.now();
      }
      speakWord(initialCards[0].vocabulary.word);
    }
  }, [initialCards]);

  const rateMutation = useMutation({
    mutationFn: (payload: RecordStudyRatingDto) =>
      deckService.recordStudyRating(payload),
    onSuccess: () => {
      // Invalidate các query decks & admin để cập nhật thống kê ngoài Dashboard
      // Do namespace là "study-queue", lệnh này hoàn toàn độc lập và không ảnh hưởng tới phiên học
      queryClient.invalidateQueries({ queryKey: ["decks"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "decks"] });
    },
    onError: (err) => {
      console.warn("Lỗi ghi nhận đánh giá học:", err);
    },
  });

  // Khi kết thúc toàn bộ phiên học, làm mới cache study-queue để các lượt học sau nhận dữ liệu mới nhất
  useEffect(() => {
    if (isAuthenticated && isFinished && !isActiveQueueLoading && cards.length > 0) {
      queryClient.invalidateQueries({ queryKey: ["study-queue"] });
    }
  }, [isAuthenticated, isFinished, isActiveQueueLoading, cards.length, queryClient]);

  const restartSession = useCallback(() => {
    if (isAuthenticated) {
      queryClient.invalidateQueries({ queryKey: ["study-queue"] });
    }
    setCurrentIndex(0);
    setIsFlipped(false);
    setExtraCards([]);
    setSummary(INITIAL_SUMMARY);
    startTimeRef.current = Date.now();
    hasSpokenFirstRef.current = false;
    if (isAuthenticated) {
      refetch();
    }
  }, [isAuthenticated, refetch, queryClient]);

  const effectiveMode = useMemo<StudyMode>(() => {
    if (studyMode !== StudyMode.Random) return studyMode;
    const modes: StudyMode[] = [
      StudyMode.Flashcard,
      StudyMode.Quiz,
      StudyMode.Typing,
      StudyMode.Listening,
    ];
    const hash =
      (currentCard?.vocabulary.id || "")
        .split("")
        .reduce((acc, c) => acc + c.charCodeAt(0), 0) + currentIndex;
    return modes[hash % modes.length];
  }, [studyMode, currentCard?.vocabulary.id, currentIndex]);

  const totalCardsInSession = cards.length;
  const progressPercent =
    totalCardsInSession > 0
      ? Math.min(100, Math.round(((currentIndex + 1) / totalCardsInSession) * 100))
      : 0;

  const flipCard = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  const playCurrentAudio = useCallback(() => {
    if (currentCard) {
      speakWord(currentCard.vocabulary.word);
    }
  }, [currentCard]);

  const rateCurrentCard = useCallback(
    (rating: SrsRating) => {
      // Chặn double-click và spam phím tắt trong quá trình chuyển thẻ
      if (isRatingRef.current || !currentCard) return;
      isRatingRef.current = true;
      setTimeout(() => {
        isRatingRef.current = false;
      }, 200);

      const numRating = Number(rating) as SrsRating;
      const now = Date.now();
      const startTime = startTimeRef.current ?? now;
      if (startTimeRef.current === null) {
        startTimeRef.current = now;
      }

      if (isAuthenticated) {
        rateMutation.mutate({
          vocabularyId: currentCard.vocabulary.id,
          rating: numRating,
          deckId,
        });
      }

      const earnedXP = numRating === SrsRating.Easy ? 15 : numRating === SrsRating.Good ? 10 : numRating === SrsRating.Hard ? 5 : 2;

      setSummary((prev) => ({
        ...prev,
        cardsReviewed: prev.cardsReviewed + 1,
        againCount: prev.againCount + (numRating === SrsRating.Again ? 1 : 0),
        hardCount: prev.hardCount + (numRating === SrsRating.Hard ? 1 : 0),
        goodCount: prev.goodCount + (numRating === SrsRating.Good ? 1 : 0),
        easyCount: prev.easyCount + (numRating === SrsRating.Easy ? 1 : 0),
        xpEarned: prev.xpEarned + earnedXP,
        durationSeconds: Math.round((now - startTime) / 1000),
      }));

      if (numRating === SrsRating.Again) {
        setExtraCards((prev) => [...prev, { ...currentCard, isAgainInSession: true }]);
      }

      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      setIsFlipped(false);

      // Event-driven Audio: Phát âm trực tiếp ngay khi chuyển sang thẻ tiếp theo
      const allSessionCards =
        numRating === SrsRating.Again
          ? [...cards, { ...currentCard, isAgainInSession: true }]
          : cards;

      if (nextIndex < allSessionCards.length) {
        speakWord(allSessionCards[nextIndex].vocabulary.word);
      }
    },
    [isAuthenticated, currentCard, currentIndex, cards, deckId, rateMutation]
  );

  return {
    isClient,
    isAuthenticated,
    isAuthLoading,
    isDailyDueMode,
    isLoading: isActiveQueueLoading || isAuthLoading,
    isError,
    cards,
    allVocabularies,
    queueFilter,
    studyMode,
    setStudyMode,
    effectiveMode,
    currentCard,
    currentIndex,
    totalCardsInSession,
    progressPercent,
    isFlipped,
    isFinished,
    summary,
    deck,
    flipCard,
    rateCurrentCard,
    playCurrentAudio,
    restartSession,
  };
}
