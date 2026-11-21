"use client";

import { useState } from "react";
import { BookOpen, SlidersHorizontal, Maximize2 } from "lucide-react";
import {
  BilingualMode,
  ReadingPaperTheme,
  ReadingFontFamily,
} from "@/types/article";
import { cn } from "@/lib/utils";
import { ReaderAppearanceControls } from "./ReaderAppearanceControls";

interface ReaderSettingsBarProps {
  bilingualMode: BilingualMode;
  onModeChange: (mode: BilingualMode) => void;
  fontSize: "sm" | "base" | "lg";
  onFontSizeChange: (size: "sm" | "base" | "lg") => void;
  fontFamily: ReadingFontFamily;
  onFontFamilyChange: (family: ReadingFontFamily) => void;
  paperTheme: ReadingPaperTheme;
  onPaperThemeChange: (theme: ReadingPaperTheme) => void;
  onToggleZen: () => void;
  totalVocabCount: number;
  isVocabDrawerOpen?: boolean;
  onToggleVocabDrawer?: () => void;
}

export function ReaderSettingsBar({
  bilingualMode,
  onModeChange,
  fontSize,
  onFontSizeChange,
  fontFamily,
  onFontFamilyChange,
  paperTheme,
  onPaperThemeChange,
  onToggleZen,
  totalVocabCount,
  isVocabDrawerOpen = false,
  onToggleVocabDrawer,
}: ReaderSettingsBarProps) {
  const [showMobileAppearance, setShowMobileAppearance] = useState(false);

  return (
    <div className="pt-3 sm:pt-4 border-t border-border/60 space-y-2.5 sm:space-y-0 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
      {/* Hàng chính trên mobile: Chế độ đọc + nút mở Từ vựng + nút Giao diện (Aa) */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1 p-1 bg-muted/60 rounded-xl">
          <button
            type="button"
            onClick={() => onModeChange("bilingual")}
            className={cn(
              "px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap",
              bilingualMode === "bilingual"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
            )}
          >
            Song ngữ
          </button>

          <button
            type="button"
            onClick={() => onModeChange("english-only")}
            className={cn(
              "px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap",
              bilingualMode === "english-only"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
            )}
          >
            Tiếng Anh
          </button>
        </div>

        <div className="flex items-center gap-1.5 sm:hidden">
          {onToggleVocabDrawer && totalVocabCount > 0 && (
            <button
              type="button"
              onClick={onToggleVocabDrawer}
              className={cn(
                "px-2.5 py-1.5 rounded-xl font-bold text-xs transition-all shadow-xs cursor-pointer flex items-center gap-1 whitespace-nowrap",
                isVocabDrawerOpen
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <BookOpen className="size-3.5" />
              <span>Từ vựng ({totalVocabCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleZen}
            title="Mở chế độ đọc tập trung toàn màn hình"
            className="px-2.5 py-1.5 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/20 font-bold text-xs transition-all shadow-xs cursor-pointer flex items-center gap-1 whitespace-nowrap"
          >
            <Maximize2 className="size-3.5" />
            <span>Tập trung</span>
          </button>

          <button
            type="button"
            onClick={() => setShowMobileAppearance((prev) => !prev)}
            aria-label="Tùy chỉnh cỡ chữ và màu nền"
            className={cn(
              "p-2 rounded-xl border transition-all cursor-pointer shrink-0",
              showMobileAppearance
                ? "bg-primary/10 border-primary/40 text-primary"
                : "bg-muted/60 border-border/60 text-muted-foreground hover:text-foreground"
            )}
          >
            <SlidersHorizontal className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Bộ điều chỉnh font/nền: luôn hiện trên sm+, thu gọn trên mobile */}
      <div
        className={cn(
          "flex-wrap items-center justify-between gap-2.5 sm:contents",
          showMobileAppearance ? "flex pt-2 border-t border-border/40 sm:pt-0 sm:border-t-0" : "hidden sm:flex"
        )}
      >
        <ReaderAppearanceControls
          fontSize={fontSize}
          onFontSizeChange={onFontSizeChange}
          fontFamily={fontFamily}
          onFontFamilyChange={onFontFamilyChange}
          paperTheme={paperTheme}
          onPaperThemeChange={onPaperThemeChange}
        />

        {/* Hành động trên desktop: Bật sổ từ vựng và Đọc tập trung */}
        <div className="hidden sm:flex items-center gap-2">
          {onToggleVocabDrawer && totalVocabCount > 0 && (
            <button
              type="button"
              onClick={onToggleVocabDrawer}
              className={cn(
                "px-3 py-1.5 rounded-xl font-bold text-xs transition-all shadow-xs cursor-pointer flex items-center gap-1.5",
                isVocabDrawerOpen
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              <BookOpen className="size-3.5" />
              <span>Từ vựng ({totalVocabCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleZen}
            className="px-3.5 py-1.5 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/20 font-bold text-xs transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
          >
            <Maximize2 className="size-3.5" />
            <span>Đọc tập trung</span>
          </button>
        </div>
      </div>
    </div>
  );
}

