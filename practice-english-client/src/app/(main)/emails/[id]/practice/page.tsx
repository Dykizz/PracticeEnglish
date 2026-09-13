"use client";

import { useState, useEffect, use } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Mail } from "lucide-react";
import {
  useEmailPracticeDetail,
  useEvaluateEmailSentence,
  useEvaluateFullEmail,
  EMAIL_PRACTICES_QUERY_KEY,
} from "@/hooks/useEmailPractices";
import { usePracticeSession } from "@/hooks/usePracticeSession";
import { DetailSkeleton } from "@/components/common/DetailSkeleton";
import { DetailErrorState } from "@/components/common/DetailErrorState";
import { EmailPracticeHeader } from "@/components/emails/practice/EmailPracticeHeader";
import { PracticeCompletionModal } from "@/components/practice/PracticeCompletionModal";
import { SentencePracticeWorkspace } from "@/components/practice/SentencePracticeWorkspace";
import { FullWritingWorkspace } from "@/components/practice/FullWritingWorkspace";
import {
  PracticeModeTabs,
  PracticeMode,
} from "@/components/practice/PracticeModeTabs";
import { EmailContextViewer } from "@/components/emails/EmailContextViewer";

export default function EmailPracticePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const queryClient = useQueryClient();

  const [mode, setMode] = useState<PracticeMode>("sentence");

  const { data: email, isLoading, isError, refetch } = useEmailPracticeDetail(id);
  const evaluateMutation = useEvaluateEmailSentence();
  const evaluateFullMutation = useEvaluateFullEmail();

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
    return <DetailSkeleton />;
  }

  if (isError || !email || !email.sentences || email.sentences.length === 0) {
    return (
      <DetailErrorState
        title="Không tìm thấy bài luyện email"
        message="Bài luyện email không tồn tại hoặc đã bị xóa. Vui lòng kiểm tra lại đường dẫn."
        backHref="/emails"
        backLabel="Danh sách bài luyện email"
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      <EmailPracticeHeader
        email={email}
        currentIndex={session.currentIndex}
        completedCount={session.completedCount}
        onSelectSentence={session.handleSelectSentence}
        isFullMode={mode === "full"}
      />

      <PracticeModeTabs
        mode={mode}
        onModeChange={setMode}
        sentenceLabel="Luyện dịch từng câu"
        fullLabel="Tự viết bài phản hồi email"
        sentenceDescription="Chế độ luyện dịch từng câu có gợi ý chi tiết"
        fullDescription="Chế độ tự do viết bài phản hồi email và AI chấm điểm"
      />

      {mode === "sentence" ? (
        <>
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

          {session.showCompletionModal && (
            <PracticeCompletionModal
              title={email.title}
              itemTypeLabel="bài email"
              detailHref={`/emails/${email.id}`}
              listHref="/emails"
              detailIcon={<Mail className="size-4" />}
              totalSentences={email.totalSentences}
              onRestart={session.handleRestart}
            />
          )}
        </>
      ) : (
        <FullWritingWorkspace
          promptHeader={
            <div className="space-y-3">
              <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                <Mail className="size-4" />
                <span>YÊU CẦU PHẢN HỒI EMAIL ({email.title})</span>
              </span>
              <EmailContextViewer
                sender={email.sender}
                recipient={email.recipient}
                subject={email.subject}
                incomingEmail={email.incomingEmail}
                directions={email.directions}
              />
            </div>
          }
          placeholder="Tự viết toàn bộ thư phản hồi (email reply) của bạn bằng tiếng Anh tại đây..."
          type="email"
          targetId={email.id}
          onEvaluate={(userContent) =>
            evaluateFullMutation.mutateAsync({
              emailPracticeId: email.id,
              payload: { userContent },
            })
          }
        />
      )}
    </div>
  );
}
