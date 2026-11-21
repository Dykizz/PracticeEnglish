"use client";

import { useState, useMemo } from "react";
import { AlertCircle, Layers, Plus, RotateCcw, FolderPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminEmptyState } from "@/components/admin/AdminEmptyState";
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";
import { CreateDeckDto, DeckSummaryDto, DeckViewMode } from "@/types/deck";
import { useAdminDecks } from "./hooks/useAdminDecks";
import { DeckStats } from "./components/DeckStats";
import { DeckToolbar } from "./components/DeckToolbar";
import { DeckGridView } from "./components/DeckGridView";
import { DeckTableView } from "./components/DeckTableView";
import { DeckModal } from "@/components/decks/dialogs/DeckModal";
import { useActiveAudioJobs } from "@/hooks/useAudioJob";
import { AudioJobTargetType } from "@/types/audio-job";

export default function AdminDecksPage() {
  const {
    decks,
    searchTerm,
    setSearchTerm,
    selectedCategory,
    setSelectedCategory,
    availableCategories,
    viewMode,
    setViewMode,
    stats,
    isLoading,
    isError,
    isCreating,
    isUpdating,
    isDeleting,
    isTogglingPublic,
    handleCreateDeck,
    handleUpdateDeck,
    handleDeleteDeck,
    handleTogglePublic,
    refresh,
  } = useAdminDecks();

  const [isDeckModalOpen, setIsDeckModalOpen] = useState(false);
  const [editingDeck, setEditingDeck] = useState<DeckSummaryDto | null>(null);
  const [deletingDeck, setDeletingDeck] = useState<DeckSummaryDto | null>(null);

  const { data: activeAudioJobs } = useActiveAudioJobs(AudioJobTargetType.Deck);
  const activeJobDeckIds = useMemo(
    () => new Set((activeAudioJobs || []).map((j) => j.targetId)),
    [activeAudioJobs]
  );

  const handleOpenCreateModal = () => { setEditingDeck(null); setIsDeckModalOpen(true); };
  const handleOpenEditModal = (deck: DeckSummaryDto) => { setEditingDeck(deck); setIsDeckModalOpen(true); };
  const handleCloseModal = () => { setIsDeckModalOpen(false); setEditingDeck(null); };
  const handleResetFilters = () => { setSearchTerm(""); setSelectedCategory("all"); };

  const handleSaveDeck = async (data: CreateDeckDto) => {
    const res = editingDeck
      ? await handleUpdateDeck(editingDeck.id, data)
      : await handleCreateDeck(data);
    if (res) handleCloseModal();
  };

  const handleConfirmDelete = async () => {
    if (!deletingDeck) return;
    const ok = await handleDeleteDeck(deletingDeck.id, deletingDeck.title);
    if (ok) setDeletingDeck(null);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-14">
      <DeckHeader onOpenCreateDeck={handleOpenCreateModal} />

      <DeckStats {...stats} isLoading={isLoading} />

      <DeckToolbar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        availableCategories={availableCategories}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onReset={handleResetFilters}
        totalCount={decks.length}
      />

      {isError ? (
        <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-8 text-center space-y-3">
          <div className="size-10 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
            <AlertCircle className="size-5" />
          </div>
          <p className="text-sm font-semibold text-destructive">
            Đã xảy ra lỗi khi tải danh sách bộ từ vựng hệ thống.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refresh()}
            className="rounded-xl gap-1.5 cursor-pointer"
          >
            <RotateCcw className="size-3.5" />
            <span>Thử tải lại</span>
          </Button>
        </div>
      ) : isLoading ? (
        <DeckLoadingSkeleton viewMode={viewMode} />
      ) : decks.length === 0 ? (
        <AdminEmptyState
          icon={Layers}
          title={
            searchTerm || selectedCategory !== "all"
              ? "Không tìm thấy bộ từ vựng nào"
              : "Chưa có bộ từ vựng hệ thống nào"
          }
          description={
            searchTerm || selectedCategory !== "all"
              ? "Không có bộ từ vựng nào khớp với từ khóa tìm kiếm hoặc danh mục đã chọn."
              : "Hãy tạo bộ thẻ từ vựng chuẩn hóa đầu tiên (IELTS, TOEIC, Giao tiếp) để học viên bắt đầu luyện tập Spaced Repetition."
          }
        >
          {searchTerm || selectedCategory !== "all" ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleResetFilters}
              className="rounded-xl gap-1.5 cursor-pointer"
            >
              <RotateCcw className="size-3.5" />
              <span>Xóa bộ lọc</span>
            </Button>
          ) : (
            <Button
              type="button"
              onClick={handleOpenCreateModal}
              className="rounded-xl gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="size-4" />
              <span>Tạo bộ từ vựng mới</span>
            </Button>
          )}
        </AdminEmptyState>
      ) : viewMode === DeckViewMode.Grid ? (
        <DeckGridView
          decks={decks}
          onEditDeck={handleOpenEditModal}
          onDeleteDeck={setDeletingDeck}
          activeJobDeckIds={activeJobDeckIds}
        />
      ) : (
        <DeckTableView
          decks={decks}
          onEditDeck={handleOpenEditModal}
          onDeleteDeck={setDeletingDeck}
          onTogglePublic={handleTogglePublic}
          isTogglingPublic={isTogglingPublic}
          activeJobDeckIds={activeJobDeckIds}
          isLoading={isLoading}
        />
      )}

      <DeckModal
        isOpen={isDeckModalOpen}
        onClose={handleCloseModal}
        deck={editingDeck}
        onSave={handleSaveDeck}
        isSaving={isCreating || isUpdating}
        showPublicSwitch
      />

      <DeleteConfirmDialog
        open={Boolean(deletingDeck)}
        onClose={() => setDeletingDeck(null)}
        onConfirm={handleConfirmDelete}
        isPending={isDeleting}
        itemTitle={deletingDeck?.title}
        itemTypeLabel="bộ từ vựng"
        description={`Bạn có chắc chắn muốn xóa bộ từ vựng "${deletingDeck?.title}" không? Toàn bộ từ vựng bên trong và tiến trình học liên quan sẽ bị xóa vĩnh viễn.`}
      />
    </div>
  );
}

function DeckHeader({ onOpenCreateDeck }: { onOpenCreateDeck: () => void }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5 font-heading">
          <Layers className="size-7 text-indigo-500 shrink-0" />
          <span>Quản lý Bộ từ vựng</span>
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl">
          Tổ chức, đóng gói và phát hành các bộ thẻ từ vựng chuẩn hóa hệ thống (IELTS, TOEIC, Giao tiếp) cho học viên luyện tập SRS.
        </p>
      </div>

      <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0">
        <Button
          onClick={onOpenCreateDeck}
          className="w-full sm:w-auto gap-2 font-semibold shadow-xs rounded-xl h-9.5 sm:h-10 px-4 cursor-pointer bg-primary hover:bg-primary/90 text-primary-foreground text-xs sm:text-sm"
        >
          <FolderPlus className="size-4" />
          <span>Tạo bộ từ vựng mới</span>
        </Button>
      </div>
    </div>
  );
}

function DeckLoadingSkeleton({ viewMode }: { viewMode: DeckViewMode }) {
  if (viewMode === DeckViewMode.Table) {
    return (
      <div className="rounded-3xl border border-border/80 bg-card overflow-hidden shadow-2xs">
        <div className="p-4 border-b border-border/70 flex items-center justify-between">
          <Skeleton className="h-5 w-32 rounded-lg" />
          <Skeleton className="h-5 w-24 rounded-lg" />
        </div>
        <div className="divide-y divide-border/60">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-1">
                <Skeleton className="size-10 rounded-xl shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-4 w-44 rounded-md" />
                  <Skeleton className="h-3 w-64 rounded-md" />
                </div>
              </div>
              <Skeleton className="h-6 w-20 rounded-lg hidden sm:block" />
              <Skeleton className="h-6 w-16 rounded-lg" />
              <Skeleton className="h-8 w-24 rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: 9 }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-3xl border border-border/80 bg-card overflow-hidden shadow-2xs flex flex-col justify-between"
        >
          <div>
            <div className="h-20 w-full px-5 py-4 bg-muted/50 flex items-center justify-between">
              <Skeleton className="h-6 w-24 rounded-xl" />
            </div>

            <div className="p-5 space-y-3">
              <div className="space-y-2">
                <Skeleton className="h-5 w-3/4 rounded-md" />
                <Skeleton className="h-3.5 w-full rounded-md" />
                <Skeleton className="h-3.5 w-4/5 rounded-md" />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <Skeleton className="h-6 w-20 rounded-lg" />
                <Skeleton className="h-6 w-24 rounded-lg" />
              </div>
            </div>
          </div>

          <div className="px-5 py-3 flex items-center justify-between border-t border-border/60 bg-muted/15 gap-2">
            <Skeleton className="h-8.5 flex-1 rounded-xl" />
            <div className="flex items-center gap-1">
              <Skeleton className="size-8 rounded-lg" />
              <Skeleton className="size-8 rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
