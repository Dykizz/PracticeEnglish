"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  usePicturePracticeDetail,
  useEvaluatePictureSentence,
  useSubmitPicturePracticeSet,
  PICTURE_PRACTICE_QUERY_KEY,
} from "@/hooks/usePicturePractice";
import { PicturePracticeHeader } from "@/components/picture-practice/PicturePracticeHeader";
import { PicturePromptCard } from "@/components/picture-practice/PicturePromptCard";
import { PictureSentenceInput } from "@/components/picture-practice/PictureSentenceInput";
import { PictureEvaluationResultCard } from "@/components/picture-practice/PictureEvaluationResultCard";
import { PracticeCompletionModal } from "@/components/practice/PracticeCompletionModal";
import { PictureTipsCard } from "@/components/picture-practice/PictureTipsCard";
import {
  PictureSentenceEvaluationResult,
  PictureSentenceSubmissionAnswerDto,
} from "@/types/picture-practice";

export default function PicturePracticeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const { data: set, isLoading, isError, refetch } = usePicturePracticeDetail(id);
  const evaluateMutation = useEvaluatePictureSentence();
  const submitMutation = useSubmitPicturePracticeSet();
  const queryClient = useQueryClient();

  const [userSelectedIndex, setUserSelectedIndex] = useState<number | null>(null);
  const [inputText, setInputText] = useState<string>("");
  const [evaluationResult, setEvaluationResult] = useState<PictureSentenceEvaluationResult | null>(null);
  const [sessionCompletedCount, setSessionCompletedCount] = useState<number>(0);
  const [showCompletionModal, setShowCompletionModal] = useState<boolean>(false);
  const [answersMap, setAnswersMap] = useState<Record<string, PictureSentenceSubmissionAnswerDto>>({});

  // Mặc định câu 1 nếu bộ đã hoàn thành, hoặc câu tiếp theo chưa làm
  const defaultIndex = set?.userProgress?.isCompleted
    ? 1
    : Math.min(
        (set?.userProgress?.lastCompletedIndex ?? 0) + 1,
        set?.totalQuestions ?? 1
      );

  const currentIndex = userSelectedIndex ?? defaultIndex;

  const completedCount = Math.max(
    set?.userProgress?.lastCompletedIndex ?? 0,
    sessionCompletedCount
  );

  useEffect(() => {
    return () => {
      queryClient.invalidateQueries({ queryKey: PICTURE_PRACTICE_QUERY_KEY });
    };
  }, [queryClient]);

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6 pb-20 animate-pulse">
        <div className="flex justify-between items-center pb-4 border-b">
          <Skeleton className="h-9 w-48 rounded-xl" />
          <Skeleton className="h-6 w-24 rounded-md" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            <Skeleton className="w-full aspect-16/10 rounded-2xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <Skeleton className="h-44 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !set || !set.sentences || set.sentences.length === 0) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 text-center space-y-4 rounded-2xl border border-dashed border-border bg-card">
        <h3 className="text-lg font-bold text-foreground">Không tìm thấy bộ đề luyện tập</h3>
        <p className="text-sm text-muted-foreground">
          Bộ đề không tồn tại hoặc đã xảy ra lỗi khi kết nối máy chủ.
        </p>
        <div className="flex gap-2 justify-center pt-2">
          <Button
            render={<Link href="/picture-practice" />}
            variant="outline"
            size="sm"
            className="rounded-xl"
          >
            <ChevronLeft className="size-4 mr-1" />
            Quay lại
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={() => refetch()}
            className="rounded-xl"
          >
            <RotateCcw className="size-4 mr-1" />
            Thử lại
          </Button>
        </div>
      </div>
    );
  }

  const currentSentence =
    set.sentences.find((s) => s.orderIndex === currentIndex) ||
    set.sentences[0];

  const handleSelectSentence = (targetIndex: number) => {
    setUserSelectedIndex(targetIndex);
    setInputText("");
    setEvaluationResult(null);
  };

  const handleSubmit = () => {
    if (!inputText.trim()) return;

    evaluateMutation.mutate(
      {
        setId: set.id,
        payload: {
          sentenceId: currentSentence.id,
          userAnswer: inputText.trim(),
        },
      },
      {
        onSuccess: (aiResult) => {
          setEvaluationResult(aiResult);

          const answerDto: PictureSentenceSubmissionAnswerDto = {
            sentenceId: currentSentence.id,
            orderIndex: currentSentence.orderIndex,
            userAnswer: inputText.trim(),
            score: aiResult.score,
            bothWordsUsed: aiResult.bothWordsUsed,
            overview: aiResult.feedback.overview,
            scoreExplanation: aiResult.feedback.scoreExplanation,
            naturalRephrase: aiResult.feedback.naturalRephrase,
            naturalRephraseVietnamese: aiResult.feedback.naturalRephraseVietnamese,
          };

          setAnswersMap((prev) => ({
            ...prev,
            [currentSentence.id]: answerDto,
          }));

          if (aiResult.isAcceptable) {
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
    if (currentIndex < set.totalQuestions) {
      handleSelectSentence(currentIndex + 1);
    } else {
      const allAnswers = Object.values(answersMap);
      if (allAnswers.length > 0) {
        submitMutation.mutate({
          setId: set.id,
          payload: { answers: allAnswers },
        });
      }
      setShowCompletionModal(true);
      queryClient.invalidateQueries({ queryKey: PICTURE_PRACTICE_QUERY_KEY });
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      <PicturePracticeHeader
        title={set.title}
        topicName={set.topicName}
        currentIndex={currentIndex}
        totalQuestions={set.totalQuestions}
        completedCount={completedCount}
        onSelectSentence={handleSelectSentence}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-20">
          <PicturePromptCard
            orderIndex={currentSentence.orderIndex}
            imageUrl={currentSentence.imageUrl}
            firstWord={currentSentence.firstWord}
            secondWord={currentSentence.secondWord}
            explanation={currentSentence.explanation}
          />
        </div>

        <div className="lg:col-span-7 space-y-5">
          {!evaluationResult ? (
            <div className="space-y-4">
              <PictureSentenceInput
                value={inputText}
                onChange={setInputText}
                onSubmit={handleSubmit}
                isSubmitting={evaluateMutation.isPending}
              />
              <PictureTipsCard />
            </div>
          ) : (
            <PictureEvaluationResultCard
              result={evaluationResult}
              onRetry={handleRetry}
              onNext={handleNext}
              isLastSentence={currentIndex >= set.totalQuestions}
            />
          )}
        </div>
      </div>

      {/* Modal hoàn thành toàn bộ bài tập */}
      {showCompletionModal && (
        <PracticeCompletionModal
          title={set.title}
          totalSentences={set.totalQuestions}
          itemTypeLabel="bộ đề"
          listHref="/picture-practice"
          listLabel="Về danh sách bộ đề"
          onRestart={() => {
            setShowCompletionModal(false);
            setAnswersMap({});
            handleSelectSentence(1);
          }}
        />
      )}
    </div>
  );
}
