"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, RotateCw, Users, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DeckSummaryDto } from "@/types/deck";
import { getDeckColorStyle } from "@/lib/deck-color-utils";
import { cn } from "@/lib/utils";
import { DeckProgressBar } from "./DeckProgressBar";
import { useAuthStore } from "@/store/use-auth-store";
import { useLoginModalStore } from "@/store/use-login-modal-store";

interface DeckCardProps {
  deck: DeckSummaryDto;
}

export function DeckCard({ deck }: DeckCardProps) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const openLoginModal = useLoginModalStore((s) => s.openLoginModal);
  const counts = deck.counts || {
    total: 0,
    due: 0,
    newWords: 0,
    learning: 0,
    mastered: 0,
  };

  const { className: colorClass, style: colorStyle } = getDeckColorStyle(
    deck.color,
    "from-indigo-500 to-purple-600"
  );

  const learnedCount = counts.learning + counts.mastered + counts.due;
  const hasLearned = learnedCount > 0;
  const hasNew = counts.newWords > 0;

  return (
    <div
      className={cn(
        "group flex flex-col justify-between transition-all duration-300 hover:shadow-lg hover:-translate-y-1 rounded-3xl bg-card overflow-hidden",
        deck.isSystem
          ? "border border-primary/45 dark:border-primary/35 hover:border-primary shadow-2xs shadow-primary/5"
          : "border border-border/70 hover:border-border/100 bg-card"
      )}
    >
      <div>
        {/* Dải màu Banner */}
        <Link
          href={`/decks/${deck.id}`}
          className={cn(
            "h-16 sm:h-18 w-full px-5 py-3 flex items-center justify-between relative overflow-hidden transition-all",
            colorClass ? cn("bg-gradient-to-r", colorClass) : ""
          )}
          style={colorStyle}
        >
          {/* Lớp gradient tạo chiều sâu ánh sáng tự nhiên */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-black/15 pointer-events-none" />
          <div className="absolute -right-4 -bottom-4 size-28 rounded-full bg-white/20 blur-lg pointer-events-none" />

          {/* Huy hiệu danh mục hiệu ứng kính cao cấp (độ tương phản cao trên mọi màu nền) */}
          <span className="inline-flex items-center px-3 py-1 rounded-xl bg-black/25 backdrop-blur-md text-white font-bold text-xs border border-white/25 shadow-xs tracking-wide z-10 drop-shadow-xs">
            {deck.category || "Chuyên đề"}
          </span>

          {!deck.isSystem && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-black/35 backdrop-blur-md text-white text-[11px] font-semibold z-10 border border-white/20 shadow-xs">
              <User className="size-3" />
              <span>Cá nhân</span>
            </span>
          )}
        </Link>

        {/* Phần thân nội dung */}
        <div className="p-5 space-y-3">
          <div>
            <Link href={`/decks/${deck.id}`} className="block">
              <h3 className="text-base sm:text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-primary leading-snug line-clamp-1">
                {deck.title}
              </h3>
            </Link>
            <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed font-normal min-h-[2rem]">
              {deck.description}
            </p>
          </div>

          {/* Tiến độ phân đoạn */}
          <DeckProgressBar counts={counts} />
        </div>
      </div>

      {/* Footer: Thông tin từ vựng + Cụm nút hành động */}
      <div className="p-4 sm:px-5 sm:py-3.5 border-t border-border/60 flex items-center justify-between gap-2 mt-auto bg-muted/15">
        <Link
          href={`/decks/${deck.id}`}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary font-medium transition-colors shrink-0"
          title="Xem chi tiết bộ thẻ"
        >
          <span className="inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap">
            <BookOpen className="size-3.5 text-primary" />
            <span>
              <strong className="text-foreground font-bold">{counts.total}</strong> từ
            </span>
          </span>

          {deck.isSystem ? (
            <>
              <span className="text-muted-foreground/40 shrink-0">•</span>
              <span
                className="inline-flex items-center gap-1 text-[11px] text-muted-foreground shrink-0 whitespace-nowrap"
                title={`${(deck.learnerCount ?? 0).toLocaleString("vi-VN")} người học`}
              >
                <Users className="size-3 text-muted-foreground" />
                <span>
                  {(deck.learnerCount ?? 0) >= 1000
                    ? `${((deck.learnerCount ?? 0) / 1000).toFixed(1).replace(".0", "")}k`
                    : (deck.learnerCount ?? 0)}
                  <span className="hidden sm:inline"> học viên</span>
                </span>
              </span>
            </>
          ) : null}
        </Link>

        {/* Cụm nút hành động */}
        <div className="flex items-center gap-1.5 shrink-0">
          {counts.total === 0 ? (
            <Button
              render={<Link href={`/decks/${deck.id}`} />}
              size="sm"
              variant="outline"
              className="text-xs font-semibold h-8 px-3 rounded-xl cursor-pointer"
            >
              Xem chi tiết
            </Button>
          ) : (
            <>
              {hasLearned && (
                <Button
                  render={<Link href={`/decks/study?deckId=${deck.id}&filter=learned`} />}
                  size="sm"
                  variant="outline"
                  className="gap-1 text-xs font-semibold h-8 px-2.5 rounded-xl border-border/80 hover:bg-muted text-foreground cursor-pointer transition-colors"
                  title={`Ôn nhanh ${learnedCount} từ đã học (tự kiểm tra Đã nhớ / Chưa nhớ, không kèm từ mới)`}
                >
                  <RotateCw className="size-3 text-sky-500" />
                  <span>Ôn tập</span>
                </Button>
              )}

              {isAuthenticated ? (
                <Button
                  render={<Link href={`/decks/study?deckId=${deck.id}`} />}
                  size="sm"
                  className="gap-1 text-xs font-semibold h-8 px-3 rounded-xl shadow-xs bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer transition-all"
                  title="Học theo lộ trình SM-2 thông minh (ưu tiên từ đến hạn ôn + nạp từ mới)"
                >
                  <span>{hasLearned && hasNew ? "Học tiếp" : "Học ngay"}</span>
                  <ArrowRight className="size-3" />
                </Button>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  onClick={() =>
                    openLoginModal({
                      title: "Đăng nhập để bắt đầu học",
                      description: `Đăng nhập Google để học "${deck.title}" và lưu tiến độ ôn tập SM-2 của bạn.`,
                      redirectTo: `/decks/study?deckId=${deck.id}`,
                    })
                  }
                  className="gap-1 text-xs font-semibold h-8 px-3 rounded-xl shadow-xs bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer transition-all"
                  title="Đăng nhập để học theo lộ trình SM-2 thông minh"
                >
                  <span>Học ngay</span>
                  <ArrowRight className="size-3" />
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
