"use client";

import { useState, useEffect, use } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Mail, CheckCircle2 } from "lucide-react";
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
import { PracticeMode } from "@/components/practice/PracticeModeTabs";
import { SentenceProgressSelector } from "@/components/practice/SentenceProgressSelector";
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

  const percent =
    email.totalSentences > 0
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round((session.completedCount / email.totalSentences) * 100)
          )
        )
      : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      <EmailPracticeHeader
        email={email}
        mode={mode}
        onModeChange={setMode}
      />

      {mode === "sentence" ? (
        <div className="space-y-5 animate-in fade-in-50 duration-200">
          <div className="bg-card border border-border/70 rounded-2xl p-3.5 sm:p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Tiến độ bài luyện
                </span>
                <span className="text-xs sm:text-sm font-semibold text-foreground">
                  • Câu <strong className="text-primary font-bold">{session.currentIndex}</strong>/{email.totalSentences}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-primary bg-primary/10 px-2.5 py-0.5 rounded-lg text-xs sm:text-sm font-bold">
                <CheckCircle2 className="size-3.5" />
                {percent}% hoàn thành
              </span>
            </div>

            <SentenceProgressSelector
              totalSentences={email.totalSentences}
              currentIndex={session.currentIndex}
              completedCount={session.completedCount}
              onSelectSentence={session.handleSelectSentence}
            />
          </div>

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
        </div>
      ) : (
        <FullWritingWorkspace
          promptHeader={
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
                  <Mail className="size-3.5" />
                  Yêu cầu phản hồi: {email.title}
                </span>
              </div>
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
