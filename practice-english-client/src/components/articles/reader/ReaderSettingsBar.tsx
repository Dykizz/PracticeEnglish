"use client";

import { BookOpen, Volume2, VolumeX } from "lucide-react";
import { BilingualMode } from "@/types/article";
import { ReaderPlaybackRate } from "../hooks/useReaderAudioPlayer";
import { cn } from "@/lib/utils";

interface ReaderSettingsBarProps {
  bilingualMode: BilingualMode;
  onModeChange: (mode: BilingualMode) => void;
  canDecreaseFont: boolean;
  canIncreaseFont: boolean;
  onStepFontSize: (delta: -1 | 1) => void;
  isPlayingArticle: boolean;
  hasPlayableAudio: boolean;
  playbackRate: ReaderPlaybackRate;
  onTogglePlayArticle: () => void;
  onCyclePlaybackRate: () => void;
  totalVocabCount: number;
  isVocabDrawerOpen?: boolean;
  onToggleVocabDrawer?: () => void;
}

export function ReaderSettingsBar({
  bilingualMode,
  onModeChange,
  canDecreaseFont,
  canIncreaseFont,
  onStepFontSize,
  isPlayingArticle,
  hasPlayableAudio,
  playbackRate,
  onTogglePlayArticle,
  onCyclePlaybackRate,
  totalVocabCount,
  isVocabDrawerOpen = false,
  onToggleVocabDrawer,
}: ReaderSettingsBarProps) {
  return (
    <div className="pt-3 sm:pt-4 border-t border-border/60 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5">
      {/* Hàng 1 trên mobile: Chế độ Song ngữ / Tiếng Anh + Mở sổ Từ vựng */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-1 bg-muted/60 rounded-xl">
          <button
            type="button"
            onClick={() => onModeChange("bilingual")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap",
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
              "px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap",
              bilingualMode === "english-only"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
            )}
          >
            Tiếng Anh
          </button>
        </div>

        {onToggleVocabDrawer && (
          <button
            type="button"
            data-vocab-trigger="true"
            onClick={onToggleVocabDrawer}
            className={cn(
              "sm:hidden px-3 py-1.5 rounded-xl font-bold text-xs transition-all shadow-xs cursor-pointer flex items-center gap-1.5 whitespace-nowrap",
              isVocabDrawerOpen
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-foreground hover:bg-muted/80"
            )}
          >
            <BookOpen className="size-3.5" />
            <span>
              Từ vựng{totalVocabCount > 0 ? ` (${totalVocabCount})` : ""}
            </span>
          </button>
        )}
      </div>

      {/* Hàng 2 trên mobile / Cụm phải trên desktop: Audio toàn bài + Tốc độ + Cỡ chữ + Từ vựng */}
      <div className="flex items-center justify-between sm:justify-end gap-2 flex-wrap">
        {hasPlayableAudio && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onTogglePlayArticle}
              className={cn(
                "h-8.5 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap border",
                isPlayingArticle
                  ? "bg-primary text-primary-foreground border-primary shadow-xs"
                  : "bg-background hover:bg-muted text-foreground border-border/80"
              )}
            >
              {isPlayingArticle ? (
                <>
                  <VolumeX className="size-3.5" />
                  <span>Dừng nghe</span>
                </>
              ) : (
                <>
                  <Volume2 className="size-3.5 text-primary" />
                  <span>Nghe toàn bài</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onCyclePlaybackRate}
              title="Đổi tốc độ đọc (1x / 1.25x / 0.75x)"
              className="h-8.5 px-2.5 rounded-xl text-xs font-mono font-bold border border-border/80 bg-background hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer tabular-nums"
            >
              {playbackRate}x
            </button>
          </div>
        )}

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5 p-0.5 bg-muted/60 rounded-xl border border-border/60">
            <button
              type="button"
              disabled={!canDecreaseFont}
              onClick={() => onStepFontSize(-1)}
              title="Thu nhỏ cỡ chữ"
              aria-label="Thu nhỏ cỡ chữ"
              className="h-7.5 px-2.5 rounded-lg text-xs font-bold text-foreground hover:bg-card disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              A-
            </button>
            <button
              type="button"
              disabled={!canIncreaseFont}
              onClick={() => onStepFontSize(1)}
              title="Phóng to cỡ chữ"
              aria-label="Phóng to cỡ chữ"
              className="h-7.5 px-2.5 rounded-lg text-xs font-bold text-foreground hover:bg-card disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              A+
            </button>
          </div>

          {onToggleVocabDrawer && (
            <button
              type="button"
              data-vocab-trigger="true"
              onClick={onToggleVocabDrawer}
              className={cn(
                "hidden sm:inline-flex h-8.5 px-3 rounded-xl font-bold text-xs transition-all shadow-xs cursor-pointer items-center gap-1.5 whitespace-nowrap",
                isVocabDrawerOpen
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-foreground hover:bg-muted/80"
              )}
            >
              <BookOpen className="size-3.5" />
              <span>
                Từ vựng{totalVocabCount > 0 ? ` (${totalVocabCount})` : ""}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
