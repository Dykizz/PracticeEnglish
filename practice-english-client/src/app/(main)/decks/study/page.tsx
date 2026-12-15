"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, BookOpenCheck, RotateCw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSRSStudySession } from "./hooks/useSRSStudySession";
import { useSRSShortcuts } from "./hooks/useSRSShortcuts";
import { StudyHeader } from "@/components/decks/flashcard/StudyHeader";
import { StudyModeTabs } from "@/components/decks/flashcard/StudyModeTabs";
import { FlashcardContainer } from "@/components/decks/flashcard/FlashcardContainer";
import { RatingToolbar } from "@/components/decks/flashcard/RatingToolbar";
import { QuizPracticeMode } from "@/components/decks/modes/QuizPracticeMode";
import { TypingPracticeMode } from "@/components/decks/modes/TypingPracticeMode";
import { ListeningPracticeMode } from "@/components/decks/modes/ListeningPracticeMode";
import { SessionSummaryView } from "@/components/decks/session-summary/SessionSummaryView";
import { Skeleton } from "@/components/ui/skeleton";
import { StudyMode, StudyQueueFilter } from "@/types/deck";

interface StudySessionContentProps {
  deckId?: string;
  filter?: string;
}

function StudySessionContent({ deckId, filter }: StudySessionContentProps) {
  const {
    isClient,
    isAuthenticated,
    isDailyDueMode,
    isLoading,
    isError,
    cards,
    currentCard,
    currentIndex,
    totalCardsInSession,
    progressPercent,
    isFlipped,
    isFinished,
    summary,
    deck,
    queueFilter,
    studyMode,
    setStudyMode,
    effectiveMode,
    allVocabularies,
    flipCard,
    rateCurrentCard,
    playCurrentAudio,
    restartSession,
  } = useSRSStudySession(deckId, filter);

  const backHref = deckId ? `/decks/${deckId}` : "/decks";

  useSRSShortcuts({
    isFlipped,
    isFinished: isFinished || effectiveMode !== StudyMode.Flashcard,
    onFlip: flipCard,
    onRate: rateCurrentCard,
    onReplayAudio: playCurrentAudio,
    isReviewMode: queueFilter === StudyQueueFilter.Learned,
  });

  if (!isClient || isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-3 py-6">
        <Skeleton className="h-6 w-full rounded-md" />
        <Skeleton className="h-[400px] w-full rounded-3xl" />
        <Skeleton className="h-10 w-full rounded-xl" />
      </div>
    );
  }

  if (!isAuthenticated && isDailyDueMode) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <div className="size-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
          <BookOpenCheck className="size-7" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl font-bold text-foreground">
            Đăng nhập để bắt đầu phiên học
          </h2>
          <p className="text-sm text-muted-foreground">
            Phiên học từ vựng sử dụng thuật toán SM-2 để ghi nhận tiến độ ôn tập theo tài khoản của bạn. Vui lòng đăng nhập Google ở thanh tiêu đề để tiếp tục.
          </p>
        </div>
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button
            render={<Link href={backHref} />}
            variant="outline"
            className="rounded-xl cursor-pointer"
          >
            Xem danh sách từ vựng
          </Button>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-md mx-auto text-center py-16 space-y-4">
        <div className="size-14 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
          <AlertCircle className="size-7" />
        </div>
        <h2 className="text-lg font-bold text-foreground">Không thể tải lượt học</h2>
        <p className="text-xs text-muted-foreground">
          Đã xảy ra lỗi khi tải hàng đợi từ vựng cần ôn tập. Vui lòng thử lại.
        </p>
        <Button onClick={restartSession} variant="outline" className="rounded-xl gap-1.5 cursor-pointer">
          <RotateCw className="size-3.5" />
          <span>Thử tải lại</span>
        </Button>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="max-w-md mx-auto text-center py-16 space-y-4 animate-in fade-in-0 duration-200">
        <div className="size-16 rounded-3xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
          {isDailyDueMode ? <Sparkles className="size-8" /> : <BookOpenCheck className="size-8" />}
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl font-bold text-foreground">
            {isDailyDueMode ? "Không có từ nào đến hạn ôn tập" : "Không có từ vựng nào trong hàng đợi"}
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {isDailyDueMode
              ? "Tuyệt vời! Bạn đã hoàn thành tất cả các từ cần ôn hôm nay theo thuật toán SM-2. Hãy tiếp tục học thêm từ mới trong các bộ thẻ."
              : "Bộ thẻ này hiện chưa có từ nào cần ôn tập với bộ lọc hiện tại. Bạn có thể thêm từ vựng mới hoặc quay về danh sách."}
          </p>
        </div>
        <div className="pt-2 flex items-center justify-center gap-3">
          <Button render={<Link href="/decks" />} className="rounded-xl gap-2 cursor-pointer font-semibold">
            <BookOpenCheck className="size-4" />
            <span>Về danh sách bộ thẻ</span>
          </Button>
        </div>
      </div>
    );
  }

  if (isFinished || !currentCard) {
    return (
      <div className="py-6">
        <SessionSummaryView
          summary={summary}
          onRestart={restartSession}
          deckTitle={deck?.title}
          backHref={backHref}
        />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto w-full flex-1 min-h-0 flex flex-col gap-2 py-0">
      <div className="shrink-0 space-y-2">
        <StudyHeader
          currentIndex={currentIndex}
          totalCards={totalCardsInSession}
          progressPercent={progressPercent}
          onPlayAudio={playCurrentAudio}
          deckTitle={deck?.title}
          deckCategory={deck?.category}
          backHref={backHref}
          currentWord={currentCard.vocabulary.word}
        />

        <StudyModeTabs
          mode={studyMode}
          onModeChange={setStudyMode}
          effectiveMode={effectiveMode}
        />
      </div>

      {effectiveMode === StudyMode.Flashcard && (
        <div className="flex-1 min-h-0 flex flex-col gap-2.5 animate-in fade-in-0 duration-200">
          <FlashcardContainer
            card={currentCard}
            isFlipped={isFlipped}
            onFlip={flipCard}
            onPlayAudio={playCurrentAudio}
          />
          <div className="shrink-0">
            <RatingToolbar
              isFlipped={isFlipped}
              progress={currentCard.progress}
              onFlip={flipCard}
              onRate={rateCurrentCard}
              isReviewMode={queueFilter === StudyQueueFilter.Learned}
            />
          </div>
        </div>
      )}

      {effectiveMode === StudyMode.Quiz && (
        <div className="flex-1 min-h-0 overflow-y-auto animate-in fade-in-0 duration-200">
          <QuizPracticeMode
            key={currentCard.vocabulary.id}
            card={currentCard}
            allVocabularies={allVocabularies}
            onRate={rateCurrentCard}
            onPlayAudio={playCurrentAudio}
          />
        </div>
      )}

      {effectiveMode === StudyMode.Typing && (
        <div className="flex-1 min-h-0 overflow-y-auto animate-in fade-in-0 duration-200">
          <TypingPracticeMode
            key={currentCard.vocabulary.id}
            card={currentCard}
            onRate={rateCurrentCard}
            onPlayAudio={playCurrentAudio}
          />
        </div>
      )}

      {effectiveMode === StudyMode.Listening && (
        <div className="animate-in fade-in-0 duration-200">
          <ListeningPracticeMode
            key={currentCard.vocabulary.id}
            card={currentCard}
            allVocabularies={allVocabularies}
            onRate={rateCurrentCard}
            onPlayAudio={playCurrentAudio}
          />
        </div>
      )}
    </div>
  );
}

function StudySessionContainer() {
  const searchParams = useSearchParams();
  const deckId = searchParams.get("deckId") || undefined;
  const filter = searchParams.get("filter") || undefined;
  const sessionKey = `${deckId || ""}_${filter || ""}`;

  return <StudySessionContent key={sessionKey} deckId={deckId} filter={filter} />;
}

export default function StudyPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-2xl mx-auto space-y-3 py-6">
          <Skeleton className="h-6 w-full rounded-md" />
          <Skeleton className="h-[400px] w-full rounded-3xl" />
        </div>
      }
    >
      <StudySessionContainer />
    </Suspense>
  );
}
