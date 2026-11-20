"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  LogOut,
  Bell,
  BookOpen,
  User as UserIcon,
  ShieldCheck,
  Coins,
} from "lucide-react";
import { useAuthStore } from "@/store/use-auth-store";
import { useAuth } from "@/hooks/use-auth";
import { usePermissions } from "@/hooks/use-permissions";
import { useMyCreditWallet } from "@/hooks/useCredits";
import { GoogleLogin } from "@react-oauth/google";
import { ThemeToggle } from "@/components/common/ThemeToggle";

export default function Header() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { canAccessAdmin } = usePermissions();
  const { data: creditWallet } = useMyCreditWallet();
  const { handleGoogleSuccess, handleGoogleError, handleLogout, loading } =
    useAuth();

  return (
    <header className="h-16 border-b border-border/70 bg-background/85 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 transition-all">
      {/* Brand & Logo */}
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 font-black text-xl tracking-tight group"
        >
          <div className="size-10 rounded-2xl bg-gradient-to-tr from-primary via-emerald-500 to-teal-400 text-white flex items-center justify-center shadow-md shadow-primary/25 group-hover:scale-105 group-hover:rotate-2 transition-transform duration-200">
            <BookOpen className="size-5" />
          </div>
          <span className="text-foreground font-black text-xl leading-none">
            Practice<span className="text-primary font-bold">English</span>
          </span>
        </Link>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {isAuthenticated && user && creditWallet && (
          <Link
            href="/credits"
            title="Ví AI Credit & Lịch sử sử dụng"
            className="flex items-center gap-1.5 px-3 h-9 rounded-full bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 text-amber-600 dark:text-amber-400 text-xs font-bold transition-all"
          >
            <Coins className="size-3.5 shrink-0" />
            <span>
              {creditWallet.isBypassed
                ? "Unlimited"
                : creditWallet.availableBalance.toLocaleString("vi-VN", {
                    maximumFractionDigits: 2,
                  })}
            </span>
          </Link>
        )}

        {isAuthenticated && canAccessAdmin && (
          <Button
            render={<Link href="/admin" />}
            variant="outline"
            size="sm"
            className="gap-1.5 rounded-full border-primary/30 text-primary hover:bg-primary/10 font-semibold shadow-2xs h-9 cursor-pointer transition-all hover:scale-105"
          >
            <ShieldCheck className="size-4" />
            <span className="hidden md:inline">Trang quản trị</span>
          </Button>
        )}

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Notifications */}
        <div className="relative">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full size-9 text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-all cursor-pointer"
            aria-label="Thông báo"
          >
            <Bell className="size-4.5" />
          </Button>
          <span className="absolute top-1.5 right-1.5 size-2 bg-emerald-500 rounded-full ring-2 ring-background animate-ping" />
          <span className="absolute top-1.5 right-1.5 size-2 bg-emerald-500 rounded-full ring-2 ring-background" />
        </div>

        {/* Authentication State */}
        {isAuthenticated && user ? (
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/profile"
              title="Hồ sơ cá nhân"
              className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-full bg-muted/40 hover:bg-muted/70 border border-border/60 transition-all cursor-pointer text-xs sm:text-sm font-semibold text-foreground"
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
            </Link>

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              disabled={loading}
              className="gap-1.5 rounded-full text-xs font-semibold h-9 px-3 border-border/80 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 transition-all cursor-pointer"
              title="Đăng xuất"
            >
              <LogOut className="size-3.5" />
              <span className="hidden lg:inline-block">
                {loading ? "Đang xử lý..." : "Đăng xuất"}
              </span>
            </Button>
          </div>
        ) : (
          <div className="flex items-center">
            {loading ? (
              <span className="text-xs text-muted-foreground animate-pulse">
                Đang xử lý...
              </span>
            ) : (
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                size="medium"
                shape="pill"
                text="signin"
              />
            )}
          </div>
        )}
      </div>
    </header>
  );
}
