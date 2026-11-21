"use client";

import Link from "next/link";
import { ExternalLink, Menu, ShieldCheck, User as UserIcon } from "lucide-react";
import { useAuthStore } from "@/store/use-auth-store";
import { ThemeToggle } from "@/components/common/ThemeToggle";

interface AdminHeaderProps {
  onOpenMobileMenu?: () => void;
}

export function AdminHeader({ onOpenMobileMenu }: AdminHeaderProps) {
  const user = useAuthStore((state) => state.user);

  return (
    <header className="h-14 sm:h-16 border-b border-border/70 bg-card/75 backdrop-blur-md px-3 sm:px-6 flex items-center justify-between gap-2 sticky top-0 z-20">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Mở menu quản trị"
            className="md:hidden p-2 rounded-xl border border-border/70 bg-muted/50 text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
          >
            <Menu className="size-4.5" />
          </button>
        )}

        <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold shrink-0">
          <ShieldCheck className="size-3.5 shrink-0" />
          <span className="sm:hidden">Quản trị</span>
          <span className="hidden sm:inline">Hệ thống Quản trị</span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        <Link
          href="/"
          target="_blank"
          title="Xem Website"
          className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold rounded-full text-foreground/80 hover:text-foreground bg-muted/60 hover:bg-muted transition-all border border-border/70 shadow-2xs hover:scale-105"
        >
          <span className="hidden sm:inline">Xem Website</span>
          <ExternalLink className="size-3.5 text-muted-foreground" />
        </Link>

        <ThemeToggle />

        {user && (
          <div className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-full bg-muted/40 border border-border/60 text-xs font-semibold text-foreground">
            {user.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.avatarUrl}
                alt={user.fullName}
                referrerPolicy="no-referrer"
                className="size-6 rounded-full border border-primary/40 object-cover"
              />
            ) : (
              <div className="size-6 rounded-full bg-primary/15 text-primary flex items-center justify-center font-bold">
                <UserIcon className="size-3" />
              </div>
            )}
            <span className="hidden sm:inline-block max-w-[120px] truncate">
              {user.fullName}
            </span>
          </div>
        )}
      </div>
    </header>
  );
}
