"use client";

import Link from "next/link";
import { ArrowLeft, Volume2, Keyboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReportContentButton } from "@/components/common/ReportContentButton";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface StudyHeaderProps {
  currentIndex: number;
  totalCards: number;
  progressPercent: number;
  onPlayAudio: () => void;
  deckTitle?: string;
  deckCategory?: string;
  backHref?: string;
  currentWord?: string;
}

export function StudyHeader({
  currentIndex,
  totalCards,
  progressPercent,
  onPlayAudio,
  deckTitle,
  deckCategory,
  backHref,
  currentWord,
}: StudyHeaderProps) {
  const displayIndex = Math.min(currentIndex + 1, totalCards);

  return (
    <div className="space-y-1.5 pb-1">
      <div className="flex items-center justify-between gap-3">
        {/* Vùng trái: Thoát & Tên bộ thẻ/danh mục */}
        <div className="flex items-center gap-2 min-w-0">
          <Button
            render={<Link href={backHref || "/decks"} />}
            variant="ghost"
            size="sm"
            className="h-8 px-2.5 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted/60 shrink-0 cursor-pointer gap-1.5"
            title="Thoát phiên học và quay lại"
          >
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">Thoát</span>
          </Button>

          <div className="h-4 w-px bg-border/70 shrink-0" />

          {deckTitle ? (
            <div className="flex items-center gap-1.5 min-w-0">
              {deckCategory && (
                <span className="text-[11px] font-semibold text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-lg border border-border/50 shrink-0">
                  {deckCategory}
                </span>
              )}
              <span
                className="text-xs sm:text-sm font-bold text-foreground truncate max-w-[150px] sm:max-w-[300px]"
                title={deckTitle}
              >
                {deckTitle}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20 shrink-0">
                Hàng ngày
              </span>
              <span className="text-xs sm:text-sm font-bold text-foreground">
                Tất cả bộ thẻ
              </span>
            </div>
          )}
        </div>

        {/* Vùng phải: Âm thanh, Báo lỗi, Phím tắt Tooltip & Bộ đếm thẻ */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <ReportContentButton
            contextLabel={
              currentWord
                ? `Từ vựng SRS: "${currentWord}"${deckTitle ? ` (${deckTitle})` : ""}`
                : `Học từ vựng SRS${deckTitle ? `: ${deckTitle}` : ""}`
            }
            title="Báo lỗi từ vựng hoặc audio"
          />

          <Button
            variant="ghost"
            size="icon"
            onClick={onPlayAudio}
            title="Phát âm từ vựng (Phím R)"
            className="size-8 rounded-xl text-primary hover:bg-primary/10 hover:text-primary cursor-pointer"
          >
            <Volume2 className="size-4" />
          </Button>

          <TooltipProvider delay={100}>
            <Tooltip>
              <TooltipTrigger
                type="button"
                className="hidden sm:inline-flex size-8 rounded-xl items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-help"
                aria-label="Phím tắt học tập"
              >
                <Keyboard className="size-4" />
              </TooltipTrigger>
              <TooltipContent
                side="bottom"
                className="flex flex-col gap-2 p-3 text-xs w-60 shadow-xl"
              >
                <div className="flex items-center justify-between border-b border-background/20 pb-1.5 w-full">
                  <span className="font-bold text-background text-[11px] uppercase tracking-wider">
                    Phím tắt học tập
                  </span>
                  <Keyboard className="size-3.5 text-background/70" />
                </div>

                <div className="space-y-1.5 w-full text-[11px]">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-background/90">Lật thẻ xem đáp án</span>
                    <kbd
                      data-slot="kbd"
                      className="px-1.5 py-0.5 rounded bg-background/20 text-background font-mono font-bold text-[10px] border border-background/25"
                    >
                      Space
                    </kbd>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-background/90">Đánh giá ghi nhớ</span>
                    <kbd
                      data-slot="kbd"
                      className="px-1.5 py-0.5 rounded bg-background/20 text-background font-mono font-bold text-[10px] border border-background/25"
                    >
                      1 - 4
                    </kbd>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-background/90">Phát âm lại từ vựng</span>
                    <kbd
                      data-slot="kbd"
                      className="px-1.5 py-0.5 rounded bg-background/20 text-background font-mono font-bold text-[10px] border border-background/25"
                    >
                      R
                    </kbd>
                  </div>
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <div className="text-xs font-bold text-foreground tabular-nums px-2.5 py-1 rounded-xl bg-muted/50 border border-border/60">
            {totalCards > 0 ? `${displayIndex} / ${totalCards}` : "0 / 0"}
          </div>
        </div>
      </div>

      <Progress
        value={progressPercent}
        className="h-1.5 w-full rounded-full"
        trackClassName="bg-muted/60 border-none shadow-none"
        indicatorClassName="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400"
      />
    </div>
  );
}
