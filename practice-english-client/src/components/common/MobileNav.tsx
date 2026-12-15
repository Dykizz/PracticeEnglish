"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookmarkX,
  BookOpen,
  GraduationCap,
  Headphones,
  History,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Menu,
  MessageSquarePlus,
  MessageSquareText,
  Mic,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/use-auth-store";
import { useFeedbackModalStore } from "@/store/use-feedback-modal-store";

const primaryMobileItems = [
  {
    title: "Tổng quan",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "TOEIC",
    href: "/toeic/lr",
    icon: GraduationCap,
  },
  {
    title: "Từ vựng",
    href: "/decks",
    icon: Layers,
  },
  {
    title: "Bài học",
    href: "/articles",
    icon: BookOpen,
  },
];

const moreMobileItems: Array<{
  title: string;
  href: string;
  icon: typeof Headphones;
  requiresAuth?: boolean;
}> = [
  {
    title: "Nghe chép TOEIC",
    href: "/toeic/dictation",
    icon: Headphones,
  },
  {
    title: "Sổ tay câu sai",
    href: "/toeic/wrong-answers",
    icon: BookmarkX,
    requiresAuth: true,
  },
  {
    title: "Luyện Speaking",
    href: "/speaking-practice",
    icon: Mic,
    requiresAuth: true,
  },
  {
    title: "Miêu tả tranh",
    href: "/picture-practice",
    icon: ImageIcon,
  },
  {
    title: "Lịch sử bài viết",
    href: "/history",
    icon: History,
    requiresAuth: true,
  },
  {
    title: "Góp ý của tôi",
    href: "/feedbacks",
    icon: MessageSquareText,
    requiresAuth: true,
  },
];

export function MobileNav() {
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const openFeedbackModal = useFeedbackModalStore(
    (state) => state.openFeedbackModal
  );
  const [moreOpen, setMoreOpen] = useState(false);

  const visibleMoreItems = moreMobileItems.filter(
    (item) => !item.requiresAuth || isAuthenticated
  );

  const isMoreActive = visibleMoreItems.some(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );

  return (
    <nav
      aria-label="Điều hướng di động"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-md border-t border-border/80 px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.04)]"
    >
      <div className="flex items-center justify-around gap-1 max-w-md mx-auto">
        {primaryMobileItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex flex-col items-center justify-center gap-0.5 py-1 px-2 rounded-xl text-xs font-medium transition-all duration-200 cursor-pointer min-w-[56px] min-h-[44px]",
                isActive
                  ? "text-primary font-bold"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <div
                className={cn(
                  "p-1.5 rounded-xl transition-all duration-200",
                  isActive
                    ? "bg-primary/15 text-primary shadow-xs"
                    : "bg-transparent text-muted-foreground group-hover:bg-muted"
                )}
              >
                <Icon className="size-4.5" />
              </div>
              <span className="text-[10px] tracking-tight truncate max-w-[60px]">
                {item.title}
              </span>
            </Link>
          );
        })}

        <Popover open={moreOpen} onOpenChange={setMoreOpen}>
          <PopoverTrigger
            render={
              <button
                type="button"
                aria-label="Mở thêm kỹ năng luyện tập"
                className={cn(
                  "group flex flex-col items-center justify-center gap-0.5 py-1 px-2 rounded-xl text-xs font-medium transition-all duration-200 cursor-pointer min-w-[56px] min-h-[44px]",
                  isMoreActive
                    ? "text-primary font-bold"
                    : "text-muted-foreground hover:text-foreground"
                )}
              />
            }
          >
            <div
              className={cn(
                "p-1.5 rounded-xl transition-all duration-200",
                isMoreActive
                  ? "bg-primary/15 text-primary shadow-xs"
                  : "bg-transparent text-muted-foreground group-hover:bg-muted"
              )}
            >
              <Menu className="size-4.5" />
            </div>
            <span className="text-[10px] tracking-tight">Thêm</span>
          </PopoverTrigger>

          <PopoverContent
            side="top"
            align="end"
            sideOffset={10}
            className="w-56 p-1.5 space-y-0.5"
          >
            {visibleMoreItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMoreOpen(false)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs font-medium transition-colors min-h-[40px]",
                    isActive
                      ? "bg-primary/10 text-primary font-semibold"
                      : "text-foreground hover:bg-muted"
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span>{item.title}</span>
                </Link>
              );
            })}

            <div className="pt-1 mt-1 border-t border-border/60">
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  openFeedbackModal();
                }}
                className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs font-medium text-foreground hover:bg-muted transition-colors min-h-[40px] cursor-pointer"
              >
                <MessageSquarePlus className="size-4 shrink-0" />
                <span>Góp ý & Báo lỗi</span>
              </button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </nav>
  );
}
