"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminDeckDetail } from "./hooks/useAdminDeckDetail";
import { useAdminDeckAudio } from "./hooks/useAdminDeckAudio";
import { DetailHeader } from "./components/DetailHeader";
import { DetailStats } from "./components/DetailStats";
import { WordListSection } from "./components/WordListSection";
import { DeckModal } from "@/components/decks/dialogs/DeckModal";
import { ExportDeckModal } from "@/components/decks/dialogs/ExportDeckModal";
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";

export default function AdminDeckDetailPage() {
  const router = useRouter();
  const params = useParams();
  const deckId = typeof params.id === "string" ? params.id : "";

  const {
    isClient,
    isLoading,
    isDeleting,
    isError,
    deck,
    deckWords,
    stats,
    isSavingWord,
    isReordering,
    handleAddWord,
    handleAddBulkWords,
    handleRemoveWord,
    handleUpdateWord,
    handleUpdateDeck,
    handleDeleteDeck,
    handleReorderWord,
  } = useAdminDeckDetail(deckId);

  const {
    playingWordId,
    generatingVocabIds,
    isGeneratingBulkAudio,
    audioJob,
    handleCancelBulkAudio,
    isCancelling,
    totalExampleSentences,
    audioCount,
    handlePlayExampleAudio,
    handleGenerateSingleAudio,
    handleBulkGenerateAudio,
  } = useAdminDeckAudio(deckId, deckWords);

  const [isEditDeckOpen, setIsEditDeckOpen] = useState(false);
  const [isDeleteDeckOpen, setIsDeleteDeckOpen] = useState(false);
  const [isExportDeckOpen, setIsExportDeckOpen] = useState(false);

  if (!isClient || isLoading || isDeleting) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto py-6">
        <Skeleton className="h-32 w-full rounded-3xl" />
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !deck) {
    return (
      <div className="max-w-md mx-auto text-center py-20 space-y-4">
        <div className="size-16 rounded-2xl bg-muted/60 flex items-center justify-center mx-auto text-muted-foreground">
          <BookOpen className="size-8" />
        </div>
        <h2 className="text-xl font-bold text-foreground">
          {isError ? "Lỗi tải bộ từ vựng" : "Không tìm thấy bộ từ vựng"}
        </h2>
        <p className="text-xs text-muted-foreground">
          {isError
            ? "Không thể tải dữ liệu chi tiết bộ thẻ từ máy chủ. Vui lòng kiểm tra lại kết nối."
            : "Bộ từ vựng có thể đã bị xóa hoặc liên kết không hợp lệ."}
        </p>
        <Button render={<Link href="/admin/decks" />} className="rounded-xl">
          <ArrowLeft className="size-4 mr-1.5" />
          <span>Về trang Quản lý Bộ từ vựng</span>
        </Button>
      </div>
    );
  }

  const handleConfirmDeleteDeck = async () => {
    const ok = await handleDeleteDeck();
    if (ok) {
      router.replace("/admin/decks");
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-14">
      <DetailHeader
        deck={deck}
        onOpenEditDeck={() => setIsEditDeckOpen(true)}
        onOpenExportJson={() => setIsExportDeckOpen(true)}
        onOpenDeleteDeck={() => setIsDeleteDeckOpen(true)}
      />

      <DetailStats {...stats} />

      <WordListSection
        deckTitle={deck.title}
        words={deckWords}
        isSavingWord={isSavingWord}
        isReordering={isReordering}
        onAddWord={handleAddWord}
        onAddBulkWords={handleAddBulkWords}
        onUpdateWord={handleUpdateWord}
        onRemoveWord={handleRemoveWord}
        onReorderWord={handleReorderWord}
        playingWordId={playingWordId}
        generatingVocabIds={generatingVocabIds}
        isGeneratingBulkAudio={isGeneratingBulkAudio}
        onCancelBulkAudio={handleCancelBulkAudio}
        isCancellingBulkAudio={isCancelling}
        totalExampleSentences={totalExampleSentences}
        audioCount={audioCount}
        onPlayExampleAudio={handlePlayExampleAudio}
        onGenerateAudio={handleGenerateSingleAudio}
        onBulkGenerateAudio={handleBulkGenerateAudio}
      />

      <DeckModal
        isOpen={isEditDeckOpen}
        onClose={() => setIsEditDeckOpen(false)}
        deck={deck}
        onSave={(data) => {
          handleUpdateDeck(data);
          setIsEditDeckOpen(false);
        }}
      />

      <ExportDeckModal
        isOpen={isExportDeckOpen}
        onClose={() => setIsExportDeckOpen(false)}
        deck={deck}
      />

      <DeleteConfirmDialog
        open={isDeleteDeckOpen}
        onClose={() => setIsDeleteDeckOpen(false)}
        onConfirm={handleConfirmDeleteDeck}
        isPending={isDeleting}
        itemTitle={deck.title}
        itemTypeLabel="bộ từ vựng"
        description={`Bạn có chắc chắn muốn xóa bộ từ vựng "${deck.title}"? Toàn bộ từ vựng và dữ liệu liên quan sẽ bị xóa khỏi hệ thống.`}
      />
    </div>
  );
}
