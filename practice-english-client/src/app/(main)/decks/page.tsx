"use client";

import { useState } from "react";
import { AlertCircle, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDecksDashboard } from "./hooks/useDecksDashboard";
import { SRSPageHeader } from "@/components/decks/dashboard/SRSPageHeader";
import { DailyReviewBanner } from "@/components/decks/dashboard/DailyReviewBanner";
import { SRSStatsOverview } from "@/components/decks/dashboard/SRSStatsOverview";
import { StudyStreakHeatmap } from "@/components/decks/dashboard/streak/StudyStreakHeatmap";
import { DeckListSection } from "@/components/decks/dashboard/DeckListSection";
import { WordModal } from "@/components/decks/dialogs/WordModal";
import { DeckModal } from "@/components/decks/dialogs/DeckModal";
import { ImportJsonVocabModal } from "@/components/decks/dialogs/ImportJsonVocabModal";
import { DailyGoalModal } from "@/components/decks/dialogs/DailyGoalModal";
import { useLoginModalStore } from "@/store/use-login-modal-store";

export default function DecksDashboardPage() {
  const openLoginModal = useLoginModalStore((s) => s.openLoginModal);
  const {
    isAuthenticated,
    isLoading,
    isError,
    stats,
    decks,
    streakData,
    refresh,
    addWordToDeck,
    addBulkWords,
    createNewDeck,
    updateDailyGoal,
    isUpdatingGoal,
  } = useDecksDashboard();

  const [isCreateVocabOpen, setIsCreateVocabOpen] = useState(false);
  const [isCreateDeckOpen, setIsCreateDeckOpen] = useState(false);
  const [isImportJsonOpen, setIsImportJsonOpen] = useState(false);
  const [isDailyGoalOpen, setIsDailyGoalOpen] = useState(false);

  return (
    <div className="space-y-5 sm:space-y-8 max-w-6xl mx-auto pb-16">
      <SRSPageHeader stats={stats} />

      {isError && (
        <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-6 text-center space-y-3">
          <div className="size-10 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
            <AlertCircle className="size-5" />
          </div>
          <p className="text-sm font-semibold text-destructive">
            Không thể tải dữ liệu bộ thẻ hoặc chuỗi học. Vui lòng kiểm tra lại kết nối.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refresh()}
            className="rounded-xl gap-1.5 cursor-pointer"
          >
            <RotateCw className="size-3.5" />
            <span>Thử tải lại</span>
          </Button>
        </div>
      )}

      {isAuthenticated ? (
        <>
          <DailyReviewBanner stats={stats} isLoading={isLoading} />

          <SRSStatsOverview
            stats={stats}
            isLoading={isLoading}
            onOpenDailyGoal={() => setIsDailyGoalOpen(true)}
          />

          <StudyStreakHeatmap
            streakData={streakData}
            wordsLearnedCount={stats.learningCount + stats.masteredCount}
          />
        </>
      ) : (
        !isLoading && (
          <div className="rounded-3xl border border-border/70 bg-card/80 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-foreground">
                Đăng nhập để lưu tiến độ học từ vựng (SRS)
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Bạn vẫn có thể xem các bộ từ vựng công khai bên dưới. Hãy đăng nhập Google để theo dõi chuỗi ngày học, ôn tập SM-2 và tạo bộ thẻ cá nhân.
              </p>
            </div>
            <Button
              type="button"
              onClick={() =>
                openLoginModal({
                  title: "Đăng nhập để lưu tiến độ SRS",
                  description:
                    "Đăng nhập Google để mở khóa lộ trình ôn tập SM-2, chuỗi ngày học và tạo bộ thẻ cá nhân.",
                })
              }
              className="rounded-xl shrink-0 cursor-pointer"
            >
              Đăng nhập ngay
            </Button>
          </div>
        )
      )}

      <DeckListSection
        decks={decks}
        isLoading={isLoading}
        canCreate={isAuthenticated}
        onOpenCreateVocab={() => setIsCreateVocabOpen(true)}
        onOpenCreateDeck={() => setIsCreateDeckOpen(true)}
        onOpenImportJson={() => setIsImportJsonOpen(true)}
      />

      <WordModal
        isOpen={isCreateVocabOpen}
        onClose={() => setIsCreateVocabOpen(false)}
        decks={decks}
        onSave={async (payload, deckId) => {
          await addWordToDeck(payload, deckId);
          setIsCreateVocabOpen(false);
        }}
      />

      <ImportJsonVocabModal
        isOpen={isImportJsonOpen}
        onClose={() => setIsImportJsonOpen(false)}
        decks={decks}
        onSaveBulk={addBulkWords}
      />

      <DeckModal
        isOpen={isCreateDeckOpen}
        onClose={() => setIsCreateDeckOpen(false)}
        onSave={(data) => createNewDeck(data.title, data.description || "", data.color, data.category)}
      />

      <DailyGoalModal
        isOpen={isDailyGoalOpen}
        onClose={() => setIsDailyGoalOpen(false)}
        currentGoal={stats.dailyGoal}
        onSave={async (goal) => {
          await updateDailyGoal(goal);
        }}
        isSaving={isUpdatingGoal}
      />
    </div>
  );
}
