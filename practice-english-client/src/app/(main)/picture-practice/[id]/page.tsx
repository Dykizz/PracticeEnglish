"use client";

import { useState, useEffect, use } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { DetailSkeleton } from "@/components/common/DetailSkeleton";
import { DetailErrorState } from "@/components/common/DetailErrorState";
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
import { useAuthStore } from "@/store/use-auth-store";
import { useLoginModalStore } from "@/store/use-login-modal-store";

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
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const openLoginModal = useLoginModalStore((s) => s.openLoginModal);

  const [userSelectedIndex, setUserSelectedIndex] = useState<number | null>(null);
  const [inputText, setInputText] = useState<string>("");
  const [evaluationResult, setEvaluationResult] = useState<PictureSentenceEvaluationResult | null>(null);
  const [sessionCompletedCount, setSessionCompletedCount] = useState<number>(0);
  const [showCompletionModal, setShowCompletionModal] = useState<boolean>(false);
  const [answersMap, setAnswersMap] = useState<Record<string, PictureSentenceSubmissionAnswerDto>>({});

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
    return <DetailSkeleton />;
  }

  if (isError || !set || !set.sentences || set.sentences.length === 0) {
    return (
      <DetailErrorState
        title="Không tìm thấy bộ đề luyện tập"
        message="Bộ đề không tồn tại hoặc đã xảy ra lỗi khi kết nối máy chủ."
        backHref="/picture-practice"
        backLabel="Danh sách bộ đề"
        onRetry={() => refetch()}
      />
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
    if (!isAuthenticated) {
      openLoginModal({
        title: "Đăng nhập để chấm điểm AI",
        description:
          "Đăng nhập Google để AI đánh giá câu miêu tả tranh và lưu kết quả luyện tập của bạn.",
      });
      return;
    }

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
