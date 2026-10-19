"use client";

import { useState, useEffect, use } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Lightbulb } from "lucide-react";
import {
  useEssayDetail,
  useEvaluateSentence,
  useEvaluateFullEssay,
  ESSAYS_QUERY_KEY,
} from "@/hooks/useEssays";
import { TOPICS_QUERY_KEY } from "@/hooks/useTopics";
import { usePracticeSession } from "@/hooks/usePracticeSession";
import { DetailSkeleton } from "@/components/common/DetailSkeleton";
import { DetailErrorState } from "@/components/common/DetailErrorState";
import { PracticeHeader } from "@/components/essays/practice/PracticeHeader";
import { PracticeCompletionModal } from "@/components/practice/PracticeCompletionModal";
import { SentencePracticeWorkspace } from "@/components/practice/SentencePracticeWorkspace";
import { FullWritingWorkspace } from "@/components/practice/FullWritingWorkspace";
import {
  PracticeModeTabs,
  PracticeMode,
} from "@/components/practice/PracticeModeTabs";

export default function EssayPracticePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const queryClient = useQueryClient();

  const [mode, setMode] = useState<PracticeMode>("sentence");

  const { data: essay, isLoading, isError, refetch } = useEssayDetail(id);
  const evaluateSentenceMutation = useEvaluateSentence();
  const evaluateFullMutation = useEvaluateFullEssay();

  const session = usePracticeSession({
    sentences: essay?.sentences ?? [],
    totalSentences: essay?.totalSentences ?? 0,
    lastCompletedIndex: essay?.userProgress?.lastCompletedSentenceIndex,
    isCompleted: essay?.userProgress?.isCompleted,
    onEvaluate: (sentenceId, userTranslation) =>
      evaluateSentenceMutation.mutateAsync({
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
    return <DetailSkeleton />;
  }

  if (isError || !essay || !essay.sentences || essay.sentences.length === 0) {
    return (
      <DetailErrorState
        title="Không tìm thấy bài viết"
        message="Bài viết không tồn tại hoặc đã bị xóa. Vui lòng kiểm tra lại đường dẫn."
        backHref="/essays"
        backLabel="Danh sách bài luận"
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      <PracticeHeader
        essayId={essay.id}
        essayTitle={essay.title}
        englishPrompt={essay.englishPrompt}
        vietnamesePrompt={essay.vietnamesePrompt}
        currentIndex={session.currentIndex}
        totalSentences={essay.totalSentences}
        completedCount={session.completedCount}
        onSelectSentence={session.handleSelectSentence}
        isFullMode={mode === "full"}
      />

      <PracticeModeTabs
        mode={mode}
        onModeChange={setMode}
        sentenceLabel="Luyện dịch từng câu"
        fullLabel="Tự viết bài luận"
        sentenceDescription="Chế độ luyện dịch từng câu có gợi ý chi tiết"
        fullDescription="Chế độ tự do viết toàn bộ bài luận và AI chấm điểm"
      />

      {mode === "sentence" ? (
        <>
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

          {session.showCompletionModal && (
            <PracticeCompletionModal
              title={essay.title}
              itemTypeLabel="bài luận"
              detailHref={`/essays/${essay.id}`}
              listHref="/essays"
              totalSentences={essay.totalSentences}
              onRestart={session.handleRestart}
            />
          )}
        </>
      ) : (
        <FullWritingWorkspace
          promptHeader={
            <div className="space-y-3">
              {essay.topicName && (
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
                    <Lightbulb className="size-3.5" />
                    Chủ đề: {essay.topicName}
                  </span>
                </div>
              )}
              <p className="text-base sm:text-lg lg:text-xl font-bold text-foreground leading-relaxed">
                {essay.englishPrompt}
              </p>
              {essay.vietnamesePrompt && (
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed italic border-t border-border/30 pt-2">
                  {essay.vietnamesePrompt}
                </p>
              )}
            </div>
          }
          placeholder="Tự viết toàn bộ bài luận của bạn bằng tiếng Anh tại đây..."
          type="essay"
          targetId={essay.id}
          onEvaluate={(userContent) =>
            evaluateFullMutation.mutateAsync({
              essayId: essay.id,
              payload: { userContent },
            })
          }
        />
      )}
    </div>
  );
}

