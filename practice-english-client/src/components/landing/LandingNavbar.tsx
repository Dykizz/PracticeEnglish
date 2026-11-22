"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { useAuthStore } from "@/store/use-auth-store";

export function LandingNavbar() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoggedIn = isAuthenticated && Boolean(user);

  useEffect(() => {
    if (isLoggedIn) {
      router.replace("/dashboard");
    }
  }, [isLoggedIn, router]);

  return (
    <header className="sticky top-0 z-40 pt-[env(safe-area-inset-top)] border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto max-w-6xl h-14 sm:h-16 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
        <Link
          href="/"
          className="flex items-center gap-2 sm:gap-2.5 font-black text-xl tracking-tight group shrink-0 min-w-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icons/icon-192x192.png"
            alt="PracticeEnglish"
            className="size-8 sm:size-9 rounded-xl object-cover shadow-sm shadow-primary/25 animate-dove-float group-hover:scale-105 motion-reduce:transform-none transition-transform duration-200 shrink-0"
          />
          <span className="text-foreground font-black text-base sm:text-xl leading-none truncate">
            Practice<span className="text-primary font-bold">English</span>
          </span>
        </Link>

        <nav
          aria-label="Điều hướng trang chủ"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-muted-foreground"
        >
          <a href="#tinh-nang" className="hover:text-foreground transition-colors">
            Tính năng
          </a>
          <a href="#lo-trinh" className="hover:text-foreground transition-colors">
            Lộ trình học
          </a>
          <a href="#faq" className="hover:text-foreground transition-colors">
            Câu hỏi thường gặp
          </a>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <ThemeToggle className="scale-90 sm:scale-100 origin-right" />
          <Button
            render={<Link href="/dashboard" />}
            size="sm"
            className="h-8 sm:h-9 px-3 sm:px-4 rounded-full text-xs sm:text-sm font-semibold shadow-xs gap-1 sm:gap-1.5 cursor-pointer"
          >
            <span>Vào học</span>
            <span className="hidden sm:inline">ngay</span>
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
