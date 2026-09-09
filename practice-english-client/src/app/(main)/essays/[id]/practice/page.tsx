"use client";

import { useEffect, use } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useEssayDetail,
  useEvaluateSentence,
  ESSAYS_QUERY_KEY,
} from "@/hooks/useEssays";
import { TOPICS_QUERY_KEY } from "@/hooks/useTopics";
import { usePracticeSession } from "@/hooks/usePracticeSession";
import { EssayDetailSkeleton } from "@/components/essays/EssayDetailSkeleton";
import { EssayDetailError } from "@/components/essays/EssayDetailError";
import { PracticeHeader } from "@/components/essays/practice/PracticeHeader";
import { PracticeCompletionModal } from "@/components/essays/practice/PracticeCompletionModal";
import { SentencePracticeWorkspace } from "@/components/practice/SentencePracticeWorkspace";

export default function EssayPracticePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const queryClient = useQueryClient();

  const { data: essay, isLoading, isError, refetch } = useEssayDetail(id);
  const evaluateMutation = useEvaluateSentence();

  const session = usePracticeSession({
    sentences: essay?.sentences ?? [],
    totalSentences: essay?.totalSentences ?? 0,
    lastCompletedIndex: essay?.userProgress?.lastCompletedSentenceIndex,
    isCompleted: essay?.userProgress?.isCompleted,
    onEvaluate: (sentenceId, userTranslation) =>
      evaluateMutation.mutateAsync({
        essayId: id,
        payload: { sentenceId, userTranslation },
      }),
    onCompleteSession: () => {
      queryClient.invalidateQueries({ queryKey: ESSAYS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: TOPICS_QUERY_KEY });
    },
  });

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

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      {/* Khung tiêu đề & tiến độ bài luận */}
      <PracticeHeader
        essayId={essay.id}
        essayTitle={essay.title}
        englishPrompt={essay.englishPrompt}
        vietnamesePrompt={essay.vietnamesePrompt}
        currentIndex={session.currentIndex}
        totalSentences={essay.totalSentences}
        completedCount={session.completedCount}
        onSelectSentence={session.handleSelectSentence}
      />

      {/* Không gian luyện dịch câu & gợi ý từ vựng */}
      <SentencePracticeWorkspace
        currentSentence={session.currentSentence}
        totalSentences={essay.totalSentences}
        currentIndex={session.currentIndex}
        inputText={session.inputText}
        onInputChange={session.setInputText}
        onSubmit={session.handleSubmit}
        isSubmitting={session.isSubmitting}
        evaluationResult={session.evaluationResult}
        onRetry={session.handleRetry}
        onNext={session.handleNext}
      />

      {/* Hộp thoại chúc mừng khi hoàn thành toàn bài */}
      {session.showCompletionModal && (
        <PracticeCompletionModal
          essayId={essay.id}
          essayTitle={essay.title}
          totalSentences={essay.totalSentences}
          onRestart={session.handleRestart}
        />
      )}
    </div>
  );
}
