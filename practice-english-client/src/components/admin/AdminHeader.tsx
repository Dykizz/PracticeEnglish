"use client";

import Link from "next/link";
import { ExternalLink, ShieldCheck, User as UserIcon } from "lucide-react";
import { useAuthStore } from "@/store/use-auth-store";
import { ThemeToggle } from "@/components/common/ThemeToggle";

export function AdminHeader() {
  const user = useAuthStore((state) => state.user);

  return (
    <header className="h-16 border-b border-border/70 bg-card/75 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold">
          <ShieldCheck className="size-3.5" />
          <span>Hệ thống Quản trị</span>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <Link
          href="/"
          target="_blank"
          className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-full text-foreground/80 hover:text-foreground bg-muted/60 hover:bg-muted transition-all border border-border/70 shadow-2xs hover:scale-105"
        >
          <span>Xem Website</span>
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
