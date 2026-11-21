"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Bell,
  BookOpen,
  ChevronDown,
  Coins,
  History,
  Layers,
  LogOut,
  ShieldCheck,
  TriangleAlert,
  User as UserIcon,
} from "lucide-react";
import { GoogleLogin } from "@react-oauth/google";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { useAuthStore } from "@/store/use-auth-store";
import { useAuth } from "@/hooks/use-auth";
import { usePermissions } from "@/hooks/use-permissions";
import { useMyCreditWallet } from "@/hooks/useCredits";
import { deckService } from "@/services/deck-service";
import { toeicService } from "@/services/toeic-service";

export default function Header() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoggedIn = isAuthenticated && Boolean(user);
  const { canAccessAdmin } = usePermissions();
  const { data: creditWallet } = useMyCreditWallet();
  const { handleGoogleSuccess, handleGoogleError, handleLogout, loading } =
    useAuth();

  const { data: streakStats } = useQuery({
    queryKey: ["header", "srs-streak", user?.id],
    queryFn: () => deckService.getStudyStreakStats(),
    enabled: isLoggedIn,
    staleTime: 60 * 1000,
  });

  const { data: wrongSummary } = useQuery({
    queryKey: ["header", "toeic-wrong-summary", user?.id],
    queryFn: () => toeicService.getWrongAnswerSummary(),
    enabled: isLoggedIn,
    staleTime: 60 * 1000,
  });

  const remainingSrsCards = streakStats
    ? Math.max(0, streakStats.dailyGoal - streakStats.todayReviews)
    : 0;
  const wrongQuestionCount = wrongSummary?.totalCount ?? 0;
  const hasStudyReminder =
    isLoggedIn && (remainingSrsCards > 0 || wrongQuestionCount > 0);

  return (
    <header className="h-14 sm:h-16 border-b border-border/70 bg-background/85 backdrop-blur-md px-3 sm:px-6 flex items-center justify-between gap-2 sticky top-0 z-30 transition-all">
      {/* Brand & Logo */}
      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
        <Link
          href="/dashboard"
          className="flex items-center gap-1.5 sm:gap-2.5 font-black text-xl tracking-tight group min-w-0"
        >
          <div className="size-8 sm:size-10 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-primary via-emerald-500 to-teal-400 text-white flex items-center justify-center shadow-md shadow-primary/25 group-hover:scale-105 group-hover:rotate-2 transition-transform duration-200 shrink-0">
            <BookOpen className="size-4 sm:size-5" />
          </div>
          <span className="text-foreground font-black text-sm sm:text-xl leading-none truncate">
            Practice<span className="text-primary font-bold">English</span>
          </span>
        </Link>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
        {isLoggedIn && creditWallet && (
          <Link
            href="/credits"
            title="Ví AI Credit & Lịch sử sử dụng"
            className="hidden sm:flex items-center gap-1.5 px-3 h-9 rounded-full bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 text-amber-600 dark:text-amber-400 text-xs font-bold transition-all"
          >
            <Coins className="size-3.5 shrink-0" />
            <span className="tabular-nums">
              {creditWallet.isBypassed
                ? "Unlimited"
                : creditWallet.availableBalance.toLocaleString("vi-VN", {
                    maximumFractionDigits: 2,
                  })}
            </span>
          </Link>
        )}

        {isLoggedIn && canAccessAdmin && (
          <Button
            render={<Link href="/admin" />}
            variant="outline"
            size="sm"
            className="hidden md:inline-flex gap-1.5 rounded-full border-primary/30 text-primary hover:bg-primary/10 font-semibold shadow-2xs h-9 cursor-pointer transition-all"
          >
            <ShieldCheck className="size-4" />
            <span>Trang quản trị</span>
          </Button>
        )}

        <ThemeToggle />

        {/* Popover Nhắc nhở học tập */}
        <Popover>
          <PopoverTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="relative rounded-full size-9 text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-all cursor-pointer"
                aria-label="Nhắc nhở học tập"
              />
            }
          >
            <Bell className="size-4.5" />
            {hasStudyReminder && (
              <>
                <span className="absolute top-1.5 right-1.5 size-2 bg-emerald-500 rounded-full ring-2 ring-background motion-safe:animate-ping" />
                <span className="absolute top-1.5 right-1.5 size-2 bg-emerald-500 rounded-full ring-2 ring-background" />
              </>
            )}
          </PopoverTrigger>

          <PopoverContent align="end" className="w-76 p-3 space-y-2.5">
            <div className="flex items-center justify-between border-b border-border/60 pb-2">
              <span className="text-xs font-bold text-foreground">
                Nhắc nhở học tập hôm nay
              </span>
            </div>

            {!isLoggedIn ? (
              <p className="text-xs text-muted-foreground py-1">
                Đăng nhập để theo dõi mục tiêu thẻ SRS và sổ tay câu sai mỗi ngày.
              </p>
            ) : !hasStudyReminder ? (
              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium py-1">
                Tuyệt vời! Bạn đã hoàn thành mục tiêu hôm nay.
              </p>
            ) : (
              <div className="space-y-1.5">
                {remainingSrsCards > 0 && (
                  <Link
                    href="/decks/study"
                    className="flex items-center justify-between gap-2 rounded-lg p-2 hover:bg-muted/70 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Layers className="size-4 text-amber-500 shrink-0" />
                      <div className="text-xs">
                        <div className="font-semibold text-foreground">
                          Ôn thẻ từ vựng SRS
                        </div>
                        <div className="text-muted-foreground tabular-nums">
                          Còn {remainingSrsCards} thẻ để đạt mục tiêu
                        </div>
                      </div>
                    </div>
                  </Link>
                )}

                {wrongQuestionCount > 0 && (
                  <Link
                    href="/toeic/wrong-answers"
                    className="flex items-center justify-between gap-2 rounded-lg p-2 hover:bg-muted/70 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <TriangleAlert className="size-4 text-rose-500 shrink-0" />
                      <div className="text-xs">
                        <div className="font-semibold text-foreground">
                          Sổ tay câu sai TOEIC
                        </div>
                        <div className="text-muted-foreground tabular-nums">
                          {wrongQuestionCount} câu đang chờ ôn lại
                        </div>
                      </div>
                    </div>
                  </Link>
                )}
              </div>
            )}
          </PopoverContent>
        </Popover>

        {/* User Menu Popover hoặc Nút đăng nhập */}
        {isLoggedIn && user ? (
          <Popover>
            <PopoverTrigger
              render={
                <button
                  type="button"
                  aria-label="Mở menu tài khoản"
                  className="flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full bg-muted/40 hover:bg-muted/70 border border-border/60 transition-all cursor-pointer text-xs sm:text-sm font-semibold text-foreground min-h-[36px]"
                />
              }
            >
              {user.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  referrerPolicy="no-referrer"
                  className="size-7 rounded-full border-2 border-primary/40 object-cover shadow-2xs"
                />
              ) : (
                <div className="size-7 rounded-full bg-primary/15 text-primary flex items-center justify-center font-bold">
                  <UserIcon className="size-3.5" />
                </div>
              )}
              <span className="hidden sm:inline-block max-w-[120px] truncate">
                {user.fullName}
              </span>
              <ChevronDown className="size-3.5 text-muted-foreground" />
            </PopoverTrigger>

            <PopoverContent align="end" className="w-60 p-2 space-y-1">
              <div className="px-2.5 py-2 border-b border-border/60">
                <div className="text-xs font-bold text-foreground truncate">
                  {user.fullName}
                </div>
                {user.email && (
                  <div className="text-[11px] text-muted-foreground truncate">
                    {user.email}
                  </div>
                )}
              </div>

              <Link
                href="/profile"
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors"
              >
                <UserIcon className="size-3.5 text-muted-foreground" />
                <span>Hồ sơ cá nhân</span>
              </Link>

              <Link
                href="/credits"
                className="flex items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <Coins className="size-3.5 text-amber-500" />
                  <span>Ví AI Credit</span>
                </span>
                {creditWallet && (
                  <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                    {creditWallet.isBypassed
                      ? "Unlimited"
                      : creditWallet.availableBalance.toLocaleString("vi-VN", {
                          maximumFractionDigits: 2,
                        })}
                  </span>
                )}
              </Link>

              <Link
                href="/history"
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors"
              >
                <History className="size-3.5 text-muted-foreground" />
                <span>Lịch sử bài viết</span>
              </Link>

              {canAccessAdmin && (
                <Link
                  href="/admin"
                  className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-primary hover:bg-primary/10 transition-colors"
                >
                  <ShieldCheck className="size-3.5" />
                  <span>Trang quản trị</span>
                </Link>
              )}

              <div className="pt-1 border-t border-border/60">
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loading}
                  className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <LogOut className="size-3.5" />
                  <span>{loading ? "Đang xử lý..." : "Đăng xuất"}</span>
                </button>
              </div>
            </PopoverContent>
          </Popover>
        ) : (
          <div className="flex items-center">
            {loading ? (
              <span className="text-xs text-muted-foreground animate-pulse">
                Đang xử lý...
              </span>
            ) : (
              <>
                <div className="sm:hidden">
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={handleGoogleError}
                    type="icon"
                    size="medium"
                    shape="circle"
                  />
                </div>
                <div className="hidden sm:block">
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={handleGoogleError}
                    size="medium"
                    shape="pill"
                    text="signin"
                  />
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
