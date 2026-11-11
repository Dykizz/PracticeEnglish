"use client";

import { X, BookOpen } from "lucide-react";
import { VocabularyItem } from "@/types/vocabulary";
import { VocabularySidebar } from "../sidebar/VocabularySidebar";
import { cn } from "@/lib/utils";

interface VocabularyPushSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  vocabularyList: VocabularyItem[];
  activeVocabId: string | null;
  onSelectVocab: (id: string) => void;
  className?: string;
}

export function VocabularyPushSidebar({
  isOpen,
  onClose,
  vocabularyList,
  activeVocabId,
  onSelectVocab,
  className,
}: VocabularyPushSidebarProps) {
  return (
    <>
      {/* Lớp phủ làm mờ nền trên màn hình nhỏ khi mở sổ từ vựng */}
      {isOpen && (
        <div
          onClick={onClose}
          aria-hidden="true"
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-30 lg:hidden transition-opacity"
        />
      )}
      <aside
        className={cn(
          "fixed right-0 top-0 bottom-0 z-40 bg-card border-l border-border shadow-2xl flex flex-col transition-transform duration-300 ease-in-out",
          "w-full sm:w-[400px] xl:w-[420px]",
          isOpen ? "translate-x-0" : "translate-x-full pointer-events-none",
          className
        )}
      >
      <div className="flex items-center justify-between p-4 pb-3 border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <BookOpen className="size-4 text-primary" />
          <span className="font-heading font-bold text-sm">
            Sổ Từ Vựng Bài Học
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng sổ từ vựng"
          className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 pt-3 pr-2 min-h-0">
        <VocabularySidebar
          vocabularyList={vocabularyList}
          activeVocabId={activeVocabId}
          onSelectVocab={onSelectVocab}
        />
      </div>
    </aside>
    </>
  );
}
