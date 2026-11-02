"use client";

import { BookOpen } from "lucide-react";
import {
  BilingualMode,
  ReadingPaperTheme,
  ReadingFontFamily,
} from "@/types/vocabulary";
import { cn } from "@/lib/utils";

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
  return (
    <div className="pt-4 border-t border-border/60 flex flex-wrap items-center justify-between gap-3">
      {/* Chuyển đổi chế độ đọc */}
      <div className="flex items-center gap-1 p-1 bg-muted/60 rounded-xl">
        <button
          type="button"
          onClick={() => onModeChange("bilingual")}
          className={cn(
            "px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer",
            bilingualMode === "bilingual"
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
          )}
        >
          Song ngữ phụ đề
        </button>

        <button
          type="button"
          onClick={() => onModeChange("english-only")}
          className={cn(
            "px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer",
            bilingualMode === "english-only"
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
          )}
        >
          100% Tiếng Anh
        </button>
      </div>

      {/* Cài đặt cỡ chữ, phông chữ và chủ đề giấy */}
      <div className="flex items-center flex-wrap gap-2">
        <div className="flex items-center gap-0.5 bg-muted/60 p-0.5 rounded-xl">
          {(["sm", "base", "lg"] as const).map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => onFontSizeChange(size)}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer",
                fontSize === size
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {size === "sm" ? "A-" : size === "base" ? "A" : "A+"}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-0.5 bg-muted/60 p-0.5 rounded-xl">
          <button
            type="button"
            onClick={() => onFontFamilyChange("sans")}
            className={cn(
              "px-2.5 py-1 rounded-lg text-xs transition-all cursor-pointer",
              fontFamily === "sans"
                ? "bg-card text-foreground shadow-xs font-bold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Sans
          </button>
          <button
            type="button"
            onClick={() => onFontFamilyChange("serif")}
            className={cn(
              "px-2.5 py-1 rounded-lg text-xs font-serif transition-all cursor-pointer",
              fontFamily === "serif"
                ? "bg-card text-foreground shadow-xs font-bold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Serif
          </button>
        </div>

        <div className="flex items-center gap-0.5 bg-muted/60 p-0.5 rounded-xl">
          <button
            type="button"
            onClick={() => onPaperThemeChange("modern")}
            className={cn(
              "px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer",
              paperTheme === "modern"
                ? "bg-card text-foreground shadow-xs font-bold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Sáng
          </button>
          <button
            type="button"
            onClick={() => onPaperThemeChange("sepia")}
            className={cn(
              "px-2.5 py-1 rounded-lg text-xs transition-all cursor-pointer",
              paperTheme === "sepia"
                ? "bg-[#fbf4e6] text-[#6b3510] font-bold shadow-xs border border-[#e0cfad]"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Giấy ấm
          </button>
          <button
            type="button"
            onClick={() => onPaperThemeChange("charcoal")}
            className={cn(
              "px-2.5 py-1 rounded-lg text-xs transition-all cursor-pointer",
              paperTheme === "charcoal"
                ? "bg-[#1f2026] text-white font-bold shadow-xs border border-[#373a46]"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Đêm
          </button>
        </div>
      </div>

      {/* Hành động: Bật sổ từ vựng và Chế độ Zen */}
      <div className="flex items-center gap-2">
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
          className="px-3.5 py-1.5 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/20 font-bold text-xs transition-all shadow-xs cursor-pointer"
        >
          Chế độ Zen
        </button>
      </div>
    </div>
  );
}

