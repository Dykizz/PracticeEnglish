"use client";

import { useEffect, use } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useEmailPracticeDetail,
  useEvaluateEmailSentence,
  EMAIL_PRACTICES_QUERY_KEY,
} from "@/hooks/useEmailPractices";
import { usePracticeSession } from "@/hooks/usePracticeSession";
import { EmailDetailSkeleton } from "@/components/emails/EmailDetailSkeleton";
import { EmailDetailError } from "@/components/emails/EmailDetailError";
import { EmailPracticeHeader } from "@/components/emails/practice/EmailPracticeHeader";
import { EmailPracticeCompletionModal } from "@/components/emails/practice/EmailPracticeCompletionModal";
import { SentencePracticeWorkspace } from "@/components/practice/SentencePracticeWorkspace";

export default function EmailPracticePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const queryClient = useQueryClient();

  const { data: email, isLoading, isError, refetch } = useEmailPracticeDetail(id);
  const evaluateMutation = useEvaluateEmailSentence();

  const session = usePracticeSession({
    sentences: email?.sentences ?? [],
    totalSentences: email?.totalSentences ?? 0,
    lastCompletedIndex: email?.userProgress?.lastCompletedSentenceIndex,
    isCompleted: email?.userProgress?.isCompleted,
    onEvaluate: (sentenceId, userTranslation) =>
      evaluateMutation.mutateAsync({
        emailPracticeId: id,
        payload: { sentenceId, userTranslation },
      }),
    onCompleteSession: () => {
      queryClient.invalidateQueries({ queryKey: EMAIL_PRACTICES_QUERY_KEY });
    },
  });

  useEffect(() => {
    return () => {
      queryClient.invalidateQueries({ queryKey: EMAIL_PRACTICES_QUERY_KEY });
    };
  }, [queryClient]);

  if (isLoading) {
    return <EmailDetailSkeleton />;
  }

  if (isError || !email || !email.sentences || email.sentences.length === 0) {
    return <EmailDetailError onRetry={() => refetch()} />;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      {/* Khung tiêu đề & tiến độ bài email */}
      <EmailPracticeHeader
        email={email}
        currentIndex={session.currentIndex}
        completedCount={session.completedCount}
        onSelectSentence={session.handleSelectSentence}
      />

      {/* Không gian luyện dịch câu & gợi ý từ vựng */}
      <SentencePracticeWorkspace
        currentSentence={session.currentSentence}
        totalSentences={email.totalSentences}
        currentIndex={session.currentIndex}
        inputText={session.inputText}
        onInputChange={session.setInputText}
        onSubmit={session.handleSubmit}
        isSubmitting={session.isSubmitting}
        evaluationResult={session.evaluationResult}
        onRetry={session.handleRetry}
        onNext={session.handleNext}
      />

      {/* Hộp thoại chúc mừng khi hoàn thành toàn bộ bài email */}
      {session.showCompletionModal && (
        <EmailPracticeCompletionModal
          emailId={email.id}
          emailTitle={email.title}
          totalSentences={email.totalSentences}
          onRestart={session.handleRestart}
        />
      )}
    </div>
  );
}
