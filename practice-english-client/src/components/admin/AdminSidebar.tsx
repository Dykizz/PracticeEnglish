"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Layers,
  Image as ImageIcon,
  Megaphone,
  Mic,
  BookMarked,
  BookA,
  ClipboardCheck,
  Users,
  Shield,
  Coins,
  MessageSquareText,
  LogOut,
  ChevronLeft,
  ChevronRight,
  User as UserIcon,
  X,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAuthStore } from "@/store/use-auth-store";
import { useAuth } from "@/hooks/use-auth";
import { usePermissions } from "@/hooks/use-permissions";
import { useSidebarCollapse } from "@/hooks/useSidebarCollapse";
import { feedbackService } from "@/services/feedback-service";
import { AppPermissions } from "@/types/auth";

const adminNavItems: Array<{
  title: string;
  href: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
  iconColor: string;
  requiredPermissions?: string[];
}> = [
  {
    title: "Bảng điều khiển",
    href: "/admin",
    icon: LayoutDashboard,
    exact: true,
    iconColor: "text-indigo-500",
    requiredPermissions: [AppPermissions.AdminPanel.DashboardView],
  },
  {
    title: "Quản lý Tài khoản",
    href: "/admin/users",
    icon: Users,
    iconColor: "text-sky-500",
    requiredPermissions: [AppPermissions.Users.View],
  },
  {
    title: "Phân quyền & Vai trò",
    href: "/admin/roles",
    icon: Shield,
    iconColor: "text-purple-500",
    requiredPermissions: [AppPermissions.Roles.View],
  },
  {
    title: "AI Credit",
    href: "/admin/credits",
    icon: Coins,
    iconColor: "text-amber-500",
    requiredPermissions: [AppPermissions.AiCredits.View],
  },
  {
    title: "Quản lý Chủ đề",
    href: "/admin/topics",
    icon: Layers,
    iconColor: "text-violet-500",
    requiredPermissions: [
      AppPermissions.Topics.Create,
      AppPermissions.Topics.Update,
      AppPermissions.Topics.Delete,
    ],
  },
  {
    title: "Bài học & Bài đọc",
    href: "/admin/articles",
    icon: BookMarked,
    iconColor: "text-teal-500",
    requiredPermissions: [
      AppPermissions.Articles.ViewUnpublished,
      AppPermissions.Articles.Create,
      AppPermissions.Articles.Update,
      AppPermissions.Articles.Delete,
      AppPermissions.Articles.Publish,
    ],
  },
  {
    title: "Quản lý Bộ từ vựng",
    href: "/admin/decks",
    icon: BookA,
    iconColor: "text-amber-500",
    requiredPermissions: [
      AppPermissions.Decks.ViewAll,
      AppPermissions.Decks.CreateSystem,
      AppPermissions.Decks.UpdateSystem,
      AppPermissions.Decks.DeleteSystem,
      AppPermissions.Decks.Publish,
      AppPermissions.Decks.VocabulariesCreate,
      AppPermissions.Decks.VocabulariesUpdate,
      AppPermissions.Decks.VocabulariesDelete,
    ],
  },
  {
    title: "Quản lý Đề tranh",
    href: "/admin/picture-practice",
    icon: ImageIcon,
    iconColor: "text-amber-500",
    requiredPermissions: [
      AppPermissions.PicturePractice.Create,
      AppPermissions.PicturePractice.Update,
      AppPermissions.PicturePractice.Delete,
    ],
  },
  {
    title: "Quản lý Luyện nói",
    href: "/admin/speaking-practice",
    icon: Mic,
    iconColor: "text-rose-500",
    requiredPermissions: [
      AppPermissions.SpeakingPractice.Create,
      AppPermissions.SpeakingPractice.Update,
      AppPermissions.SpeakingPractice.Delete,
    ],
  },
  {
    title: "Bài thi TOEIC",
    href: "/admin/toeic",
    icon: ClipboardCheck,
    iconColor: "text-emerald-500",
    requiredPermissions: [
      AppPermissions.ToeicExams.ViewUnpublished,
      AppPermissions.ToeicExams.ViewAllSessions,
      AppPermissions.ToeicExams.Create,
      AppPermissions.ToeicExams.Update,
      AppPermissions.ToeicExams.Delete,
      AppPermissions.ToeicExams.Publish,
    ],
  },
  {
    title: "Góp ý người dùng",
    href: "/admin/feedbacks",
    icon: MessageSquareText,
    iconColor: "text-cyan-500",
    requiredPermissions: [AppPermissions.Feedbacks.View],
  },
  {
    title: "Thông báo hệ thống",
    href: "/admin/notifications",
    icon: Megaphone,
    iconColor: "text-amber-500",
    requiredPermissions: [AppPermissions.Notifications.View],
  },
];

interface AdminSidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function AdminSidebar({
  mobileOpen = false,
  onCloseMobile,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const { handleLogout, loading } = useAuth();
  const { hasAnyPermission, hasPermission } = usePermissions();
  const [isCollapsed, toggleSidebar] = useSidebarCollapse(
    "admin_sidebar_collapsed"
  );

  const canViewFeedbacks = hasPermission(AppPermissions.Feedbacks.View);
  const { data: unreadFeedbackData } = useQuery({
    queryKey: ["admin", "feedbacks", "unread-count"],
    queryFn: () => feedbackService.getAdminUnreadCount(),
    enabled: canViewFeedbacks,
    staleTime: 30 * 1000,
  });
  const unreadFeedbackCount = unreadFeedbackData?.unreadCount ?? 0;

  const visibleNavItems = adminNavItems.filter(
    (item) => !item.requiredPermissions || hasAnyPermission(item.requiredPermissions)
  );

  // Trên mobile luôn hiển thị đầy đủ nhãn trong ngăn kéo
  const effectiveCollapsed = mobileOpen ? false : isCollapsed;

  return (
    <TooltipProvider delay={100}>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs md:hidden transition-opacity"
        />
      )}
      <aside
        className={cn(
          "border-r border-border/70 bg-card md:bg-card/75 backdrop-blur-sm flex flex-col justify-between shrink-0 h-full select-none transition-all duration-300 ease-in-out",
          "fixed inset-y-0 left-0 z-50 md:static md:z-30",
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
          effectiveCollapsed ? "w-20" : "w-64"
        )}
      >
        {/* Nút thu gọn / mở rộng thanh bên (chỉ hiện trên desktop) */}
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={isCollapsed ? "Mở rộng thanh bên" : "Thu nhỏ thanh bên"}
          title={isCollapsed ? "Mở rộng thanh bên" : "Thu nhỏ thanh bên"}
          className="hidden md:flex absolute -right-3.5 top-5 z-40 size-7 items-center justify-center rounded-full border border-border/80 bg-card text-muted-foreground shadow-sm hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all duration-200 cursor-pointer hover:scale-110 active:scale-95"
        >
          {isCollapsed ? (
            <ChevronRight className="size-4" />
          ) : (
            <ChevronLeft className="size-4" />
          )}
        </button>

        <div className="flex flex-col flex-1 overflow-hidden min-h-0">
          {/* Tiêu đề Logo */}
          <div
            className={cn(
              "h-14 sm:h-16 shrink-0 flex items-center border-b border-border/70 transition-all",
              effectiveCollapsed ? "justify-center px-2" : "justify-between px-4"
            )}
          >
            {!effectiveCollapsed ? (
              <>
                <Link
                  href="/admin"
                  onClick={onCloseMobile}
                  className="flex items-center gap-2.5 min-w-0"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/icons/icon-192x192.png"
                    alt="PracticeEnglish"
                    className="size-9 rounded-2xl object-cover shadow-md shadow-primary/25 shrink-0"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="font-black text-sm tracking-tight text-foreground truncate">
                      Practice<span className="text-primary font-bold">English</span>
                    </span>
                    <span className="text-[10px] uppercase font-bold text-primary tracking-wider">
                      Quản trị viên
                    </span>
                  </div>
                </Link>
                {onCloseMobile && (
                  <button
                    type="button"
                    onClick={onCloseMobile}
                    aria-label="Đóng menu quản trị"
                    className="md:hidden p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </>
            ) : (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Link
                      href="/admin"
                      className="size-9 rounded-2xl overflow-hidden shadow-sm shadow-primary/25 hover:scale-105 transition-transform block"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/icons/icon-192x192.png"
                        alt="PracticeEnglish"
                        className="size-full object-cover"
                      />
                    </Link>
                  }
                />
                <TooltipContent side="right" sideOffset={12}>
                  PracticeEnglish Admin
                </TooltipContent>
              </Tooltip>
            )}
          </div>

          {/* Danh mục điều hướng */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-5">
            <div className="space-y-1">
              {!effectiveCollapsed && (
                <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Quản lý hệ thống
                </span>
              )}
              <nav className="space-y-1.5 pt-1.5">
                {visibleNavItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.exact
                    ? pathname === item.href
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                  const isFeedbackItem = item.href === "/admin/feedbacks";
                  const feedbackBadgeCount = isFeedbackItem
                    ? unreadFeedbackCount
                    : 0;

                  if (effectiveCollapsed) {
                    return (
                      <Tooltip key={item.href}>
                        <TooltipTrigger
                          render={
                            <Link
                              href={item.href}
                              onClick={onCloseMobile}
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
                              {feedbackBadgeCount > 0 && (
                                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-card tabular-nums">
                                  {feedbackBadgeCount > 99
                                    ? "99+"
                                    : feedbackBadgeCount}
                                </span>
                              )}
                            </Link>
                          }
                        />
                        <TooltipContent side="right" sideOffset={12}>
                          {feedbackBadgeCount > 0
                            ? `${item.title} (${feedbackBadgeCount} chưa đọc)`
                            : item.title}
                        </TooltipContent>
                      </Tooltip>
                    );
                  }

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onCloseMobile}
                      className={cn(
                        "group flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer relative",
                        isActive
                          ? "bg-primary text-primary-foreground shadow-md shadow-primary/20 scale-[1.02]"
                          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground hover:translate-x-1"
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={cn(
                            "size-8 rounded-xl flex items-center justify-center transition-all duration-200 shrink-0",
                            isActive
                              ? "bg-white/20 text-white"
                              : cn("bg-muted/60", item.iconColor)
                          )}
                        >
                          <Icon className="size-4.5 shrink-0" />
                        </div>
                        <span className="truncate">{item.title}</span>
                      </div>
                      {feedbackBadgeCount > 0 && (
                        <span
                          className={cn(
                            "min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center tabular-nums shrink-0",
                            isActive
                              ? "bg-white text-primary"
                              : "bg-rose-500 text-white"
                          )}
                        >
                          {feedbackBadgeCount > 99 ? "99+" : feedbackBadgeCount}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>

        {/* Thông tin tài khoản Admin & Đăng xuất */}
        <div className="p-3 pb-5 border-t border-border/70 shrink-0">
          {!effectiveCollapsed ? (
            <div className="p-2.5 rounded-2xl bg-muted/30 border border-border/60 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                {user?.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName}
                    referrerPolicy="no-referrer"
                    className="size-8 rounded-full border border-primary/40 object-cover shrink-0"
                  />
                ) : (
                  <div className="size-8 rounded-full bg-primary/15 text-primary flex items-center justify-center font-bold text-xs shrink-0">
                    <UserIcon className="size-4" />
                  </div>
                )}
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-bold text-foreground truncate">
                    {user?.fullName || "Admin"}
                  </span>
                  <span className="text-[10px] text-muted-foreground truncate">
                    {user?.email || "admin@system"}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loading}
                title="Đăng xuất"
                className="size-8 rounded-xl flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer shrink-0"
              >
                <LogOut className="size-4" />
              </button>
            </div>
          ) : (
            <Tooltip>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loading}
                    className="size-10 mx-auto rounded-2xl flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                  >
                    <LogOut className="size-4.5" />
                  </button>
                }
              />
              <TooltipContent side="right" sideOffset={12}>
                Đăng xuất
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      </aside>
    </TooltipProvider>
  );
}
