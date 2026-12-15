"use client";

import { useEffect, useRef } from "react";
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
  onOpenAddCustomWord?: () => void;
  className?: string;
  backdropClassName?: string;
}

export function VocabularyPushSidebar({
  isOpen,
  onClose,
  vocabularyList,
  activeVocabId,
  onSelectVocab,
  onOpenAddCustomWord,
  className,
  backdropClassName,
}: VocabularyPushSidebarProps) {
  const asideRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleDocumentClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (asideRef.current?.contains(target)) return;
      if (
        target.closest(
          '[data-vocab-trigger="true"], [role="dialog"], [data-selection-popover="true"]'
        )
      ) {
        return;
      }
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed) return;

      onClose();
    };

    document.addEventListener("click", handleDocumentClick);
    return () => document.removeEventListener("click", handleDocumentClick);
  }, [isOpen, onClose]);

  return (
    <>
      {/* Lớp phủ làm mờ nền trên màn hình nhỏ khi mở sổ từ vựng */}
      {isOpen && (
        <div
          onClick={onClose}
          aria-hidden="true"
          className={cn(
            "fixed inset-0 bg-black/50 backdrop-blur-xs z-[49] lg:hidden transition-opacity",
            backdropClassName
          )}
        />
      )}
      <aside
        ref={asideRef}
        className={cn(
          "fixed z-50 lg:z-40 bg-card border-border shadow-2xl flex flex-col transition-transform duration-300 ease-in-out",
          // Mobile: Bottom Sheet trượt từ dưới lên, không bị Header hay MobileNav che
          "inset-x-0 bottom-0 max-h-[82dvh] w-full rounded-t-3xl border-t",
          isOpen ? "translate-y-0" : "translate-y-full pointer-events-none",
          // Desktop: Side Drawer cố định bên phải
          "lg:inset-x-auto lg:top-0 lg:right-0 lg:bottom-0 lg:max-h-none lg:w-[400px] xl:w-[420px] lg:rounded-none lg:border-t-0 lg:border-l",
          isOpen ? "lg:translate-y-0 lg:translate-x-0" : "lg:translate-y-0 lg:translate-x-full",
          className
        )}
      >
      <div className="pt-2.5 pb-0 lg:hidden flex justify-center shrink-0">
        <div className="w-10 h-1 rounded-full bg-muted-foreground/30" />
      </div>
      <div className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0">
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
          className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 pt-3 pb-6 lg:pb-4 min-h-0">
        <VocabularySidebar
          vocabularyList={vocabularyList}
          activeVocabId={activeVocabId}
          onSelectVocab={onSelectVocab}
          onOpenAddCustomWord={onOpenAddCustomWord}
        />
      </div>
    </aside>
    </>
  );
}
