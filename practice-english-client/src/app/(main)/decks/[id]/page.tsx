"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowLeft, BookOpen, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDeckDetail } from "./hooks/useDeckDetail";
import { DeckDetailHeader } from "@/components/decks/deck-detail/DeckDetailHeader";
import { DeckStatsOverview } from "@/components/decks/deck-detail/DeckStatsOverview";
import { VocabularyListSection, WordListFilter } from "@/components/decks/list/VocabularyListSection";
import { DeckModal } from "@/components/decks/dialogs/DeckModal";
import { ExportDeckModal } from "@/components/decks/dialogs/ExportDeckModal";
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";
import { useAuthStore } from "@/store/use-auth-store";

export default function DeckDetailPage() {
  const router = useRouter();
  const params = useParams();
  const deckId = typeof params.id === "string" ? params.id : "";
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const {
    isClient,
    isLoading,
    isDeleting,
    isError,
    deck,
    refresh,
    addWord,
    addBulkWords,
    editWord,
    removeWord,
    updateDeck,
    deleteDeck,
  } = useDeckDetail(deckId);

  const [activeFilter, setActiveFilter] = useState<WordListFilter>(WordListFilter.All);
  const [isEditDeckOpen, setIsEditDeckOpen] = useState(false);
  const [isDeleteDeckOpen, setIsDeleteDeckOpen] = useState(false);
  const [isExportDeckOpen, setIsExportDeckOpen] = useState(false);

  if (!isClient || isLoading || isDeleting) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto py-4">
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !deck) {
    return (
      <div className="max-w-md mx-auto text-center py-16 space-y-4">
        <div className="size-16 rounded-2xl bg-muted/60 flex items-center justify-center mx-auto text-muted-foreground">
          {isError ? <AlertCircle className="size-8 text-destructive" /> : <BookOpen className="size-8" />}
        </div>
        <h2 className="text-xl font-bold text-foreground">
          {isError ? "Lỗi tải bộ thẻ" : "Không tìm thấy bộ thẻ này"}
        </h2>
        <p className="text-xs text-muted-foreground">
          {isError
            ? "Đã xảy ra lỗi khi tải dữ liệu từ máy chủ. Vui lòng thử lại."
            : "Bộ thẻ có thể đã bị xóa hoặc đường dẫn không chính xác."}
        </p>
        <div className="flex items-center justify-center gap-2">
          {isError ? (
            <Button onClick={() => refresh()} variant="outline" className="rounded-xl gap-1.5 cursor-pointer">
              <RotateCw className="size-3.5" />
              <span>Thử tải lại</span>
            </Button>
          ) : null}
          <Button render={<Link href="/decks" />} className="rounded-xl">
            <ArrowLeft className="size-4 mr-1.5" />
            <span>Về trang danh sách bộ thẻ</span>
          </Button>
        </div>
      </div>
    );
  }

  const isSystem = Boolean(deck.isSystem);

  const handleDeleteDeck = async () => {
    const ok = await deleteDeck();
    if (ok) {
      router.replace("/decks");
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      <DeckDetailHeader
        deck={deck}
        onOpenEditDeck={isSystem ? undefined : () => setIsEditDeckOpen(true)}
        onOpenDeleteDeck={isSystem ? undefined : () => setIsDeleteDeckOpen(true)}
      />

      {isAuthenticated && (
        <DeckStatsOverview
          counts={deck.counts}
          activeFilter={activeFilter}
          onSelectFilter={setActiveFilter}
        />
      )}

      <VocabularyListSection
        deck={deck}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        onAddWord={isSystem ? undefined : addWord}
        onAddBulkWords={isSystem ? undefined : addBulkWords}
        onEditWord={isSystem ? undefined : editWord}
        onDeleteWord={isSystem ? undefined : removeWord}
        onExportJson={isSystem ? undefined : () => setIsExportDeckOpen(true)}
      />

      {!isSystem && (
        <>
          <ExportDeckModal
            isOpen={isExportDeckOpen}
            onClose={() => setIsExportDeckOpen(false)}
            deck={deck}
          />
          <DeckModal
            key={`edit-deck-${deck.id}-${isEditDeckOpen}`}
            isOpen={isEditDeckOpen}
            onClose={() => setIsEditDeckOpen(false)}
            deck={deck}
            onSave={(data) => updateDeck(data.title, data.description || "", data.color, data.category)}
          />
          <DeleteConfirmDialog
            open={isDeleteDeckOpen}
            onClose={() => setIsDeleteDeckOpen(false)}
            onConfirm={handleDeleteDeck}
            isPending={isDeleting}
            itemTitle={deck.title}
            itemTypeLabel="bộ thẻ"
            description={`Bạn có chắc chắn muốn xóa bộ thẻ "${deck.title}"? Toàn bộ từ vựng bên trong và tiến trình ôn tập của các từ này sẽ bị xóa vĩnh viễn, không thể khôi phục.`}
          />
        </>
      )}
    </div>
  );
}
