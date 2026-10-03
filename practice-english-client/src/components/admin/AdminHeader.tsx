"use client";

import Link from "next/link";
import { ExternalLink, Sparkles } from "lucide-react";

export function AdminHeader() {
  return (
    <header className="h-16 border-b border-border/70 bg-card/60 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold text-foreground">
          Bảng điều khiển Quản trị
        </span>
      </div>

      <div className="flex items-center gap-3">
        <Link
          href="/"
          target="_blank"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors border border-border/60 shadow-2xs"
        >
          <Sparkles className="size-3.5 text-primary" />
          <span>Mở trang người dùng</span>
          <ExternalLink className="size-3 text-muted-foreground" />
        </Link>
      </div>
    </header>
  );
}
