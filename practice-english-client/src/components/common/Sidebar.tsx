"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  BookOpen,
  Image as ImageIcon,
  History,
  Mic,
  Layers,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Headphones,
  BookmarkX,
  MessageSquarePlus,
  MessageSquareText,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useSidebarCollapse } from "@/hooks/useSidebarCollapse";
import { useAuthStore } from "@/store/use-auth-store";
import { useFeedbackModalStore } from "@/store/use-feedback-modal-store";

const navItems: Array<{
  title: string;
  href: string;
  icon: typeof LayoutDashboard;
  iconColor: string;
  requiresAuth?: boolean;
}> = [
  {
    title: "Tổng quan",
    href: "/dashboard",
    icon: LayoutDashboard,
    iconColor: "text-indigo-500",
  },
  {
    title: "Luyện thi TOEIC",
    href: "/toeic/lr",
    icon: GraduationCap,
    iconColor: "text-blue-500",
  },
  {
    title: "Nghe chép TOEIC",
    href: "/toeic/dictation",
    icon: Headphones,
    iconColor: "text-emerald-500",
  },
  {
    title: "Sổ tay câu sai",
    href: "/toeic/wrong-answers",
    icon: BookmarkX,
    iconColor: "text-orange-500",
    requiresAuth: true,
  },
  {
    title: "Bài đọc & Luyện viết",
    href: "/articles",
    icon: BookOpen,
    iconColor: "text-teal-500",
  },
  {
    title: "Học từ vựng (SRS)",
    href: "/decks",
    icon: Layers,
    iconColor: "text-amber-500",
  },
  {
    title: "Miêu tả tranh",
    href: "/picture-practice",
    icon: ImageIcon,
    iconColor: "text-amber-500",
  },
  {
    title: "Luyện Speaking",
    href: "/speaking-practice",
    icon: Mic,
    iconColor: "text-violet-500",
    requiresAuth: true,
  },
  {
    title: "Lịch sử bài viết",
    href: "/history",
    icon: History,
    iconColor: "text-rose-500",
    requiresAuth: true,
  },
  {
    title: "Góp ý của tôi",
    href: "/feedbacks",
    icon: MessageSquareText,
    iconColor: "text-cyan-500",
    requiresAuth: true,
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const openFeedbackModal = useFeedbackModalStore(
    (state) => state.openFeedbackModal
  );
  const [isCollapsed, toggleSidebar] = useSidebarCollapse(
    "client_sidebar_collapsed"
  );

  const visibleNavItems = navItems.filter(
    (item) => !item.requiresAuth || isAuthenticated
  );

  return (
    <TooltipProvider delay={100}>
      <aside
        className={cn(
          "sticky top-16 h-[calc(100vh-4rem)] border-r border-border/70 bg-card/60 backdrop-blur-sm flex flex-col justify-between shrink-0 hidden md:flex transition-[width] duration-300 ease-in-out select-none z-20",
          isCollapsed ? "w-20" : "w-64"
        )}
      >
        {/* Nút thu gọn / mở rộng thanh bên */}
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={isCollapsed ? "Mở rộng thanh bên" : "Thu nhỏ thanh bên"}
          title={isCollapsed ? "Mở rộng thanh bên" : "Thu nhỏ thanh bên"}
          className="absolute -right-3.5 top-5 z-40 flex size-7 items-center justify-center rounded-full border border-border/80 bg-card text-muted-foreground shadow-sm hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all duration-200 cursor-pointer hover:scale-110 active:scale-95"
        >
          {isCollapsed ? (
            <ChevronRight className="size-4" />
          ) : (
            <ChevronLeft className="size-4" />
          )}
        </button>

        {/* Danh mục điều hướng */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-6">
          <nav className="space-y-1.5">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);

              if (isCollapsed) {
                return (
                  <Tooltip key={item.href}>
                    <TooltipTrigger
                      render={
                        <Link
                          href={item.href}
                          className={cn(
                            "flex items-center justify-center size-11 rounded-2xl transition-all duration-200 cursor-pointer mx-auto group relative",
                            isActive
                              ? "bg-primary text-primary-foreground font-semibold shadow-md shadow-primary/25 scale-105"
                              : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                          )}
                        >
                          <Icon
                            className={cn(
                              "size-5 transition-transform duration-200 group-hover:scale-110",
                              !isActive && item.iconColor
                            )}
                          />
                        </Link>
                      }
                    />
                    <TooltipContent side="right" sideOffset={12}>
                      <div className="font-semibold">{item.title}</div>
                    </TooltipContent>
                  </Tooltip>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-200 cursor-pointer relative",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-md shadow-primary/20 scale-[1.02]"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground hover:translate-x-1"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "size-8 rounded-xl flex items-center justify-center transition-all duration-200",
                        isActive
                          ? "bg-white/20 text-white"
                          : cn("bg-muted/60", item.iconColor)
                      )}
                    >
                      <Icon className="size-4.5 shrink-0" />
                    </div>
                    <span className="truncate">{item.title}</span>
                  </div>
                </Link>
              );
            })}
          </nav>

          {/* Mục Góp ý & Báo lỗi đặt nối tiếp danh sách điều hướng để dễ nhìn */}
          <div className="pt-3 border-t border-border/60">
            {isCollapsed ? (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      onClick={() => openFeedbackModal()}
                      aria-label="Góp ý & Báo lỗi"
                      className="flex items-center justify-center size-11 rounded-2xl transition-all duration-200 cursor-pointer mx-auto group text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                    >
                      <MessageSquarePlus className="size-5 text-cyan-500 transition-transform duration-200 group-hover:scale-110" />
                    </button>
                  }
                />
                <TooltipContent side="right" sideOffset={12}>
                  <div className="font-semibold">Gửi góp ý nhanh</div>
                </TooltipContent>
              </Tooltip>
            ) : (
              <button
                type="button"
                onClick={() => openFeedbackModal()}
                className="group w-full flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-muted/60 hover:text-foreground hover:translate-x-1 transition-all duration-200 cursor-pointer"
              >
                <div className="size-8 rounded-xl bg-muted/60 text-cyan-500 flex items-center justify-center shrink-0">
                  <MessageSquarePlus className="size-4.5" />
                </div>
                <span className="truncate">Gửi góp ý nhanh</span>
              </button>
            )}
          </div>
        </div>
      </aside>
    </TooltipProvider>
  );
}
