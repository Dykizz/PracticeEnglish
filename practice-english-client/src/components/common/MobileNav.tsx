"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Image as ImageIcon,
  History,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/use-auth-store";

const mobileNavItems: Array<{
  title: string;
  href: string;
  icon: typeof LayoutDashboard;
  color: string;
  requiresAuth?: boolean;
}> = [
  {
    title: "Tổng quan",
    href: "/dashboard",
    icon: LayoutDashboard,
    color: "group-hover:text-indigo-500",
  },
  {
    title: "Bài đọc & Viết",
    href: "/articles",
    icon: BookOpen,
    color: "group-hover:text-teal-500",
  },
  {
    title: "Từ vựng",
    href: "/decks",
    icon: Layers,
    color: "group-hover:text-amber-500",
  },
  {
    title: "Tả tranh",
    href: "/picture-practice",
    icon: ImageIcon,
    color: "group-hover:text-amber-500",
  },
  {
    title: "Lịch sử",
    href: "/history",
    icon: History,
    color: "group-hover:text-rose-500",
    requiresAuth: true,
  },
];

export function MobileNav() {
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const visibleItems = mobileNavItems.filter(
    (item) => !item.requiresAuth || isAuthenticated
  );

  return (
    <nav
      aria-label="Điều hướng di động"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-md border-t border-border/80 px-2 py-1.5 shadow-[0_-4px_16px_rgba(0,0,0,0.04)]"
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex flex-col items-center justify-center gap-1 py-1 px-2.5 rounded-xl text-xs font-medium transition-all duration-200 cursor-pointer min-w-[56px]",
                isActive
                  ? "text-primary font-bold scale-105"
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
              <span className="text-[10px] tracking-tight truncate max-w-[62px]">
                {item.title}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
