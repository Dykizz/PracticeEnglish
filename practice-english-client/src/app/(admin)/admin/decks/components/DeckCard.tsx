"use client";

import Link from "next/link";
import {
  Users,
  Pencil,
  Trash2,
  FolderOpen,
  BookOpen,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DeckSummaryDto } from "@/types/deck";
import { cn } from "@/lib/utils";
import { getDeckColorStyle } from "@/lib/deck-color-utils";

export interface DeckCardProps {
  deck: DeckSummaryDto;
  onEditDeck: (deck: DeckSummaryDto) => void;
  onDeleteDeck: (deck: DeckSummaryDto) => void;
  isGeneratingAudio?: boolean;
}

export function DeckCard({
  deck,
  onEditDeck,
  onDeleteDeck,
  isGeneratingAudio = false,
}: DeckCardProps) {
  const { className: colorClass, style: colorStyle } = getDeckColorStyle(deck.color);

  return (
    <div
      className={cn(
        "rounded-3xl overflow-hidden shadow-2xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between group",
        deck.isSystem
          ? "border border-primary/45 dark:border-primary/35 hover:border-primary bg-card shadow-2xs shadow-primary/5"
          : "border border-border/70 hover:border-border/100 bg-card"
      )}
    >
      <div>
        <Link
          href={`/admin/decks/${deck.id}`}
          className={cn(
            "h-18 sm:h-20 w-full px-5 py-4 flex items-center justify-between relative overflow-hidden transition-all",
            colorClass ? cn("bg-gradient-to-r", colorClass) : ""
          )}
          style={colorStyle}
        >
          {/* Lớp gradient tạo chiều sâu ánh sáng tự nhiên */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-black/15 pointer-events-none" />
          <div className="absolute -right-4 -bottom-4 size-28 rounded-full bg-white/20 blur-lg pointer-events-none" />

          {/* Huy hiệu danh mục hiệu ứng kính cao cấp */}
          <span className="inline-flex items-center px-3 py-1 rounded-xl bg-black/25 backdrop-blur-md text-white font-bold text-xs border border-white/25 shadow-xs tracking-wide z-10 drop-shadow-xs">
            {deck.category || "Chuyên đề"}
          </span>

          {deck.isSystem ? (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1 rounded-xl backdrop-blur-md font-bold text-xs border shadow-xs tracking-wide z-10 drop-shadow-xs",
                deck.isPublic
                  ? "bg-black/35 border-white/30 text-white"
                  : "bg-black/50 border-amber-400/40 text-amber-200"
              )}
            >
              <span
                className={cn(
                  "size-2 rounded-full shrink-0 shadow-xs",
                  deck.isPublic
                    ? "bg-emerald-400 ring-2 ring-emerald-400/40"
                    : "bg-amber-400 ring-2 ring-amber-400/40"
                )}
              />
              <span>{deck.isPublic ? "Công khai" : "Bản nháp"}</span>
            </span>
          ) : (
            <span className="inline-flex items-center px-3 py-1 rounded-xl bg-black/35 backdrop-blur-md text-white font-bold text-xs border border-white/20 z-10 shadow-xs drop-shadow-xs">
              Cá nhân
            </span>
          )}
        </Link>

        <div className="p-5 space-y-3">
          <div className="space-y-1">
            <Link
              href={`/admin/decks/${deck.id}`}
              className="font-bold font-heading text-base sm:text-lg text-foreground tracking-tight line-clamp-1 group-hover:text-primary transition-colors block"
            >
              {deck.title}
            </Link>
            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed min-h-[34px]">
              {deck.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Badge variant="secondary" className="gap-1 text-xs font-semibold bg-muted/70 text-foreground/80 border border-border/70 px-2.5 py-0.5 rounded-lg">
              <BookOpen className="size-3 text-primary" />
              <span>{deck.counts?.total ?? 0} thẻ từ</span>
            </Badge>

            {deck.isSystem ? (
              <Badge variant="outline" className="gap-1 text-xs font-medium border-border/70 text-muted-foreground px-2.5 py-0.5 rounded-lg">
                <Users className="size-3 text-muted-foreground" />
                <span>{(deck.learnerCount ?? 0).toLocaleString("vi-VN")} học viên</span>
              </Badge>
            ) : null}

            {isGeneratingAudio && (
              <Badge
                variant="secondary"
                className="gap-1 text-xs font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/30 px-2.5 py-0.5 rounded-lg animate-pulse"
              >
                <Loader2 className="size-3 animate-spin text-amber-600 dark:text-amber-400" />
                <span>Đang sinh audio...</span>
              </Badge>
            )}
          </div>
        </div>
      </div>

      <div className="px-5 py-3 flex items-center justify-between border-t border-border/60 bg-muted/15 gap-2">
        <Button
          render={<Link href={`/admin/decks/${deck.id}`} />}
          variant="outline"
          size="sm"
          className="flex-1 rounded-xl text-xs font-semibold h-8.5 gap-1.5 border-primary/30 bg-primary/5 text-primary hover:bg-primary hover:text-primary-foreground hover:border-primary shadow-2xs transition-all cursor-pointer"
        >
          <FolderOpen className="size-3.5 shrink-0" />
          <span>Quản lý từ vựng ({deck.counts?.total ?? 0})</span>
        </Button>

        <div className="flex items-center gap-0.5 shrink-0">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onEditDeck(deck)}
            className="size-8 rounded-lg text-muted-foreground hover:text-sky-600 hover:bg-sky-500/10 cursor-pointer"
            title="Chỉnh sửa thông tin bộ thẻ"
          >
            <Pencil className="size-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onDeleteDeck(deck)}
            className="size-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
            title="Xóa bộ thẻ này"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
