"use client";

import { useState, useEffect, use } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useEssayDetail,
  useEvaluateSentence,
  ESSAYS_QUERY_KEY,
} from "@/hooks/useEssays";
import { TOPICS_QUERY_KEY } from "@/hooks/useTopics";
import { EssayDetailSkeleton } from "@/components/essays/EssayDetailSkeleton";
import { EssayDetailError } from "@/components/essays/EssayDetailError";
import { PracticeHeader } from "@/components/essays/practice/PracticeHeader";
import { SentencePromptCard } from "@/components/essays/practice/SentencePromptCard";
import { TranslationInput } from "@/components/essays/practice/TranslationInput";
import { PracticeHintsSidebar } from "@/components/essays/practice/PracticeHintsSidebar";
import { EvaluationResultCard } from "@/components/essays/practice/EvaluationResultCard";
import { PracticeCompletionModal } from "@/components/essays/practice/PracticeCompletionModal";
import { SentenceEvaluationResult } from "@/types/practice";

export default function EssayPracticePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const { data: essay, isLoading, isError, refetch } = useEssayDetail(id);
  const evaluateMutation = useEvaluateSentence();
  const queryClient = useQueryClient();

  const [userSelectedIndex, setUserSelectedIndex] = useState<number | null>(null);
  const [inputText, setInputText] = useState<string>("");
  const [evaluationResult, setEvaluationResult] = useState<SentenceEvaluationResult | null>(null);
  const [sessionCompletedCount, setSessionCompletedCount] = useState<number>(0);
  const [showCompletionModal, setShowCompletionModal] = useState<boolean>(false);

  // Mặc định câu 1 nếu bài đã hoàn thành (luyện lại), hoặc câu kế tiếp chưa làm
  const defaultIndex = essay?.userProgress?.isCompleted
    ? 1
    : Math.min(
        (essay?.userProgress?.lastCompletedSentenceIndex ?? 0) + 1,
        essay?.totalSentences ?? 1,
      );
  const currentIndex = userSelectedIndex ?? defaultIndex;

  const completedCount = Math.max(
    essay?.userProgress?.lastCompletedSentenceIndex ?? 0,
    sessionCompletedCount,
  );

  useEffect(() => {
    return () => {
      queryClient.invalidateQueries({ queryKey: ESSAYS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: TOPICS_QUERY_KEY });
    };
  }, [queryClient]);

  if (isLoading) {
    return <EssayDetailSkeleton />;
  }

  if (isError || !essay || !essay.sentences || essay.sentences.length === 0) {
    return <EssayDetailError onRetry={() => refetch()} />;
  }

  const currentSentence =
    essay.sentences.find((s) => s.orderIndex === currentIndex) ||
    essay.sentences[0];

  const handleSelectSentence = (targetIndex: number) => {
    setUserSelectedIndex(targetIndex);
    setInputText("");
    setEvaluationResult(null);
  };

  const handleSubmit = () => {
    if (!inputText.trim()) return;

    evaluateMutation.mutate(
      {
        essayId: essay.id,
        payload: {
          sentenceId: currentSentence.id,
          userTranslation: inputText.trim(),
        },
      },
      {
        onSuccess: (aiResult) => {
          setEvaluationResult(aiResult);

          if (aiResult.isAcceptable || aiResult.similarityScore >= 60) {
            const nextDoneCount = Math.max(completedCount, currentIndex);
            setSessionCompletedCount(nextDoneCount);
          }
        },
      }
    );
  };

  const handleRetry = () => {
    setInputText("");
    setEvaluationResult(null);
  };

  const handleNext = () => {
    if (currentIndex < essay.totalSentences) {
      handleSelectSentence(currentIndex + 1);
    } else {
      setShowCompletionModal(true);
      queryClient.invalidateQueries({ queryKey: ESSAYS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: TOPICS_QUERY_KEY });
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      {/* Khung tiêu đề & tiến độ bài luận */}
      <PracticeHeader
        essayId={essay.id}
        essayTitle={essay.title}
        englishPrompt={essay.englishPrompt}
        vietnamesePrompt={essay.vietnamesePrompt}
        currentIndex={currentIndex}
        totalSentences={essay.totalSentences}
        completedCount={completedCount}
        onSelectSentence={handleSelectSentence}
      />

      {/* Khu vực nội dung chính */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Không gian luyện dịch câu */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-5">
          <SentencePromptCard vietnameseText={currentSentence.vietnameseText} />

          {!evaluationResult ? (
            <TranslationInput
              value={inputText}
              onChange={setInputText}
              onSubmit={handleSubmit}
              isSubmitting={evaluateMutation.isPending}
            />
          ) : (
            <EvaluationResultCard
              result={evaluationResult}
              onRetry={handleRetry}
              onNext={handleNext}
              isLastSentence={currentIndex >= essay.totalSentences}
            />
          )}
        </div>

        {/* Thanh bên gợi ý từ vựng & ngữ pháp */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-4 lg:sticky lg:top-20">
          <PracticeHintsSidebar
            vocabularyHints={currentSentence.vocabularyHints}
            grammarHints={currentSentence.grammarHints}
          />
        </div>
      </div>

      {/* Hộp thoại chúc mừng khi hoàn thành toàn bài */}
      {showCompletionModal && (
        <PracticeCompletionModal
          essayId={essay.id}
          essayTitle={essay.title}
          totalSentences={essay.totalSentences}
          onRestart={() => {
            setShowCompletionModal(false);
            handleSelectSentence(1);
          }}
        />
      )}
    </div>
  );
}
