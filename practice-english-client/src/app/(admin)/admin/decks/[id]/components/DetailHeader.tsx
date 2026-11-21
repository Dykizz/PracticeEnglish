"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  FileJson,
  Pencil,
  Trash2,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DeckDetailDto } from "@/types/deck";
import { cn } from "@/lib/utils";
import { getDeckColorStyle } from "@/lib/deck-color-utils";

interface DetailHeaderProps {
  deck: DeckDetailDto;
  onOpenEditDeck: () => void;
  onOpenDeleteDeck?: () => void;
  onOpenCreateWord?: () => void;
  onOpenImportJson?: () => void;
  onOpenExportJson?: () => void;
}

export function DetailHeader({
  deck,
  onOpenEditDeck,
  onOpenDeleteDeck,
  onOpenCreateWord,
  onOpenImportJson,
  onOpenExportJson,
}: DetailHeaderProps) {
  const { className: colorClass, style: colorStyle } = getDeckColorStyle(deck.color);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/admin/decks"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors group"
        >
          <ArrowLeft className="size-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Quay lại Danh sách Bộ từ vựng</span>
        </Link>

        <Button
          variant="outline"
          size="sm"
          render={<Link href={`/decks/${deck.id}`} target="_blank" />}
          className="gap-1.5 h-8 text-xs rounded-xl hover:bg-muted/60"
        >
          <ExternalLink className="size-3.5" />
          <span>Xem trang học (SRS)</span>
        </Button>
      </div>

      <div className="rounded-3xl border border-border/80 bg-card overflow-hidden shadow-2xs p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          <div
            className={cn(
              "size-12 sm:size-14 rounded-2xl flex items-center justify-center text-white font-bold text-lg sm:text-xl shadow-xs shrink-0 select-none",
              colorClass ? cn("bg-gradient-to-br", colorClass) : ""
            )}
            style={colorStyle}
          >
            {deck.title.charAt(0).toUpperCase()}
          </div>

          <div className="space-y-1 min-w-0 flex-1">
            {deck.category && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold text-primary bg-primary/10 border border-primary/20 px-2.5 py-0.5 rounded-md">
                  {deck.category}
                </span>
              </div>
            )}

            <h1 className="text-xl sm:text-2xl font-bold font-heading text-foreground tracking-tight truncate">
              {deck.title}
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 leading-relaxed">
              {deck.description}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 w-full md:w-auto">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenEditDeck}
            className="rounded-xl h-9 text-xs gap-1.5 font-medium cursor-pointer"
            title="Chỉnh sửa thông tin bộ thẻ"
          >
            <Pencil className="size-3.5" />
            <span>Sửa bộ thẻ</span>
          </Button>

          {onOpenImportJson && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOpenImportJson}
              className="rounded-xl h-9 text-xs gap-1.5 font-medium cursor-pointer"
              title="Nhập hàng loạt từ vựng qua file hoặc JSON vào bộ này"
            >
              <FileJson className="size-3.5 text-amber-500" />
              <span>Nhập JSON</span>
            </Button>
          )}

          {onOpenExportJson && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOpenExportJson}
              className="rounded-xl h-9 text-xs gap-1.5 font-medium cursor-pointer"
              title="Xuất dữ liệu bộ thẻ thành file JSON để chia sẻ hoặc lưu trữ"
            >
              <FileJson className="size-3.5 text-sky-500" />
              <span>Xuất JSON</span>
            </Button>
          )}

          {onOpenDeleteDeck && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOpenDeleteDeck}
              className="rounded-xl h-9 text-xs gap-1.5 font-medium cursor-pointer text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/30"
              title="Xóa bộ thẻ này"
            >
              <Trash2 className="size-3.5" />
              <span>Xóa bộ thẻ</span>
            </Button>
          )}

          {onOpenCreateWord && (
            <Button
              type="button"
              size="sm"
              onClick={onOpenCreateWord}
              className="rounded-xl h-9 text-xs gap-1.5 font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs cursor-pointer"
            >
              <Plus className="size-4" />
              <span>Thêm từ vựng mới</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
