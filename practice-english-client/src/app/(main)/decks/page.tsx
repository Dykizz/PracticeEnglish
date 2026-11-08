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

export default function DecksDashboardPage() {
  const {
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
    <div className="space-y-8 max-w-6xl mx-auto pb-16">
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

      <DeckListSection
        decks={decks}
        isLoading={isLoading}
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
