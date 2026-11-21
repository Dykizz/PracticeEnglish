"use client";

import Link from "next/link";
import {
  ArrowLeft,
  BookOpenCheck,
  ArrowRight,
  HelpCircle,
  Pencil,
  Trash2,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DeckDetailDto, DeckSummaryDto } from "@/types/deck";
import { getDeckColorStyle } from "@/lib/deck-color-utils";
import { cn } from "@/lib/utils";

interface DeckDetailHeaderProps {
  deck: DeckDetailDto | DeckSummaryDto;
  totalWords?: number;
  onOpenEditDeck?: () => void;
  onOpenDeleteDeck?: () => void;
}

export function DeckDetailHeader({
  deck,
  totalWords,
  onOpenEditDeck,
  onOpenDeleteDeck,
}: DeckDetailHeaderProps) {
  const wordsCount = totalWords ?? deck.counts?.total ?? 0;
  const { className: colorClass, style: colorStyle } = getDeckColorStyle(
    deck.color,
    "from-emerald-500 to-teal-500"
  );

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border/70 bg-card/85 p-4 sm:p-5 shadow-2xs space-y-2.5 sm:space-y-3.5">
      {/* Dải màu nhận diện riêng của bộ thẻ */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-x-0 top-0 h-1",
          colorClass ? cn("bg-gradient-to-r", colorClass) : ""
        )}
        style={colorStyle}
      />
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -top-12 -right-12 size-44 rounded-full opacity-[0.12] blur-3xl",
          colorClass ? cn("bg-gradient-to-br", colorClass) : ""
        )}
        style={colorStyle}
      />
      <Button
        render={<Link href="/decks" />}
        variant="ghost"
        size="sm"
        className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground rounded-xl -ml-2"
      >
        <ArrowLeft className="size-3.5 sm:size-4" />
        <span>Quay lại danh sách bộ thẻ</span>
      </Button>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 sm:gap-6">
        <div className="space-y-1 sm:space-y-1.5 min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2.5 flex-wrap">
              {deck.category && (
                <span className="text-[11px] sm:text-xs font-semibold text-primary bg-primary/10 border border-primary/20 px-2 sm:px-2.5 py-0.5 rounded-lg">
                  {deck.category}
                </span>
              )}

              {!deck.isSystem && deck.category !== "Cá nhân" && (
                <Badge variant="outline" className="text-[11px] sm:text-xs font-medium">
                  Cá nhân
                </Badge>
              )}

              <span className="text-[11px] sm:text-xs text-muted-foreground font-medium">
                • {wordsCount} từ vựng
              </span>

              {deck.isSystem ? (
                <span className="text-[11px] sm:text-xs text-muted-foreground font-medium inline-flex items-center gap-1">
                  • <Users className="size-3 text-muted-foreground" /> {(deck.learnerCount ?? 0).toLocaleString("vi-VN")} người học
                </span>
              ) : null}
            </div>

            <h1 className="text-xl sm:text-3xl font-heading font-extrabold tracking-tight text-foreground leading-tight">
              {deck.title}
            </h1>

            {deck.description && (
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl line-clamp-2 sm:line-clamp-none">
                {deck.description}
              </p>
            )}
        </div>

        <div className="flex items-center gap-2 shrink-0 w-full md:w-auto flex-wrap">
          {!deck.isSystem && onOpenEditDeck && (
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenEditDeck}
              className="h-10 px-3.5 rounded-xl text-xs font-semibold gap-1.5 border-border/80 hover:bg-muted cursor-pointer"
            >
              <Pencil className="size-3.5 text-muted-foreground" />
              <span>Sửa thông tin</span>
            </Button>
          )}

          {!deck.isSystem && onOpenDeleteDeck && (
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenDeleteDeck}
              className="h-10 px-3 rounded-xl text-xs font-semibold border-border/80 text-muted-foreground hover:text-rose-600 hover:border-rose-500/40 hover:bg-rose-500/10 cursor-pointer"
              title="Xóa bộ thẻ này"
            >
              <Trash2 className="size-4" />
            </Button>
          )}

          <div className="flex items-center gap-1.5 flex-1 md:flex-initial">
            <Button
              render={<Link href={`/decks/study?deckId=${deck.id}`} />}
              size="lg"
              className="flex-1 md:flex-initial font-bold gap-2 shadow-md hover:shadow-lg transition-all rounded-xl h-10 sm:h-11 px-5 cursor-pointer"
            >
              <BookOpenCheck className="size-4" />
              <span>Bắt đầu học</span>
              <ArrowRight className="size-4" />
            </Button>
            <TooltipProvider delay={100}>
              <Tooltip>
                <TooltipTrigger
                  type="button"
                  className="p-1.5 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted/60 transition-colors cursor-pointer"
                  aria-label="Cơ chế phiên học của bộ thẻ"
                >
                  <HelpCircle className="size-4 text-muted-foreground/80" />
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-xs text-xs p-2.5 leading-relaxed">
                  Phiên học tiêu chuẩn (tối đa 20 từ): Tự động ưu tiên ôn lại các từ đến hạn trong bộ thẻ này + bổ sung tối đa 15 từ mới.
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </div>
    </div>
  );
}
