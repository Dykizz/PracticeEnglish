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
    "from-indigo-500 to-purple-600"
  );

  return (
    <div className="space-y-4 pb-2 border-b border-border/60">
      <Button
        render={<Link href="/decks" />}
        variant="ghost"
        size="sm"
        className="gap-1.5 text-xs text-muted-foreground hover:text-foreground rounded-xl -ml-2"
      >
        <ArrowLeft className="size-4" />
        <span>Quay lại trang danh sách bộ thẻ</span>
      </Button>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          {/* Biểu tượng chữ cái đầu với dải màu Gradient */}
          <div
            className={cn(
              "size-12 sm:size-14 rounded-2xl flex items-center justify-center text-white font-bold text-lg sm:text-xl font-heading shadow-md shrink-0 mt-1 select-none",
              colorClass ? cn("bg-gradient-to-br", colorClass) : ""
            )}
            style={colorStyle}
          >
            {deck.title.charAt(0).toUpperCase()}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              {deck.category && (
                <span className="text-xs font-semibold text-primary bg-primary/10 border border-primary/20 px-2.5 py-0.5 rounded-lg">
                  {deck.category}
                </span>
              )}

              {!deck.isSystem && deck.category !== "Cá nhân" && (
                <Badge variant="outline" className="text-xs font-medium">
                  Cá nhân
                </Badge>
              )}

              <span className="text-xs text-muted-foreground font-medium">
                • {wordsCount} từ vựng
              </span>

              {deck.isSystem ? (
                <span className="text-xs text-muted-foreground font-medium inline-flex items-center gap-1">
                  • <Users className="size-3 text-muted-foreground" /> {(deck.learnerCount ?? 0).toLocaleString("vi-VN")} người học
                </span>
              ) : null}
            </div>

            <h1 className="text-2xl sm:text-3xl font-heading font-extrabold tracking-tight text-foreground">
              {deck.title}
            </h1>

            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
              {deck.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-start md:self-center flex-wrap">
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

          <div className="flex items-center gap-1.5">
            <Button
              render={<Link href={`/decks/study?deckId=${deck.id}`} />}
              size="lg"
              className="font-bold gap-2 shadow-md hover:shadow-lg transition-all rounded-xl h-11 px-5 cursor-pointer"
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
