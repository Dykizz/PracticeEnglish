"use client";

import Link from "next/link";
import {
  ChevronDown,
  Coins,
  History,
  LogOut,
  MessageSquarePlus,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { NotificationBellPopover } from "@/components/common/NotificationBellPopover";
import {
  InstallAppGuideDialog,
  InstallAppMenuItem,
  usePwaInstall,
} from "@/components/common/InstallAppButton";
import { useAuthStore } from "@/store/use-auth-store";
import { useFeedbackModalStore } from "@/store/use-feedback-modal-store";
import { useLoginModalStore } from "@/store/use-login-modal-store";
import { useAuth } from "@/hooks/use-auth";
import { usePermissions } from "@/hooks/use-permissions";
import { useMyCreditWallet } from "@/hooks/useCredits";

export default function Header() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoggedIn = isAuthenticated && Boolean(user);
  const { canAccessAdmin } = usePermissions();
  const { data: creditWallet } = useMyCreditWallet();
  const { handleLogout, loading } = useAuth();
  const openLoginModal = useLoginModalStore((state) => state.openLoginModal);
  const openFeedbackModal = useFeedbackModalStore(
    (state) => state.openFeedbackModal
  );
  const { canShowInstall, guideOpen, setGuideOpen, triggerInstall } =
    usePwaInstall();

  return (
    <header className="pt-[env(safe-area-inset-top)] border-b border-border/70 bg-background/85 backdrop-blur-md sticky top-0 z-30 transition-all">
      <div className="h-14 sm:h-16 px-3 sm:px-6 flex items-center justify-between gap-2">
        {/* Brand & Logo */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 sm:gap-2.5 font-black text-xl tracking-tight group min-w-0"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icons/icon-192x192.png"
              alt="PracticeEnglish"
              className="size-8 sm:size-10 rounded-xl sm:rounded-2xl object-cover shadow-md shadow-primary/25 group-hover:scale-105 group-hover:rotate-2 transition-transform duration-200 shrink-0"
            />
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

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => openFeedbackModal()}
          aria-label="Gửi góp ý"
          title="Góp ý & Báo lỗi"
          className="h-9 rounded-full px-2.5 sm:px-3.5 gap-1.5 border-border/80 bg-muted/40 hover:bg-muted text-foreground font-medium cursor-pointer transition-all"
        >
          <MessageSquarePlus className="size-4 text-primary shrink-0" />
          <span className="hidden sm:inline text-xs sm:text-sm">Góp ý</span>
        </Button>

        {/* Popover Thông báo & Nhắc nhở học tập */}
        <NotificationBellPopover userId={user?.id} isLoggedIn={isLoggedIn} />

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

              <Link
                href="/feedbacks"
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors"
              >
                <MessageSquarePlus className="size-3.5 text-primary" />
                <span>Góp ý của tôi</span>
              </Link>

              {canShowInstall && (
                <InstallAppMenuItem onTrigger={triggerInstall} />
              )}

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
          <Button
            type="button"
            size="sm"
            onClick={() => openLoginModal()}
            className="h-9 rounded-full px-3.5 sm:px-4 text-xs sm:text-sm font-semibold shadow-sm shadow-primary/20 cursor-pointer"
          >
            Đăng nhập
          </Button>
        )}
        </div>
      </div>
      <InstallAppGuideDialog open={guideOpen} onOpenChange={setGuideOpen} />
    </header>
  );
}
