"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Layers,
  BookOpen,
  Mail,
  Image as ImageIcon,
  ShieldCheck,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAuthStore } from "@/store/use-auth-store";
import { useAuth } from "@/hooks/use-auth";
import { useSidebarCollapse } from "@/hooks/useSidebarCollapse";

const adminNavItems = [
  {
    title: "Bảng điều khiển",
    href: "/admin",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    title: "Quản lý Chủ đề",
    href: "/admin/topics",
    icon: Layers,
  },
  {
    title: "Quản lý Bài luận",
    href: "/admin/essays",
    icon: BookOpen,
  },
  {
    title: "Quản lý Email",
    href: "/admin/emails",
    icon: Mail,
  },
  {
    title: "Quản lý Đề tranh",
    href: "/admin/picture-practice",
    icon: ImageIcon,
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const { handleLogout } = useAuth();
  const [isCollapsed, toggleSidebar] = useSidebarCollapse("admin_sidebar_collapsed");

  return (
    <TooltipProvider delay={100}>
      <aside
        className={cn(
          "relative border-r border-border/70 bg-card flex flex-col justify-between shrink-0 h-screen sticky top-0 transition-[width] duration-300 ease-in-out select-none z-30",
          isCollapsed ? "w-20" : "w-64"
        )}
      >
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={isCollapsed ? "Mở rộng thanh bên" : "Thu nhỏ thanh bên"}
          title={isCollapsed ? "Mở rộng thanh bên" : "Thu nhỏ thanh bên"}
          className="absolute -right-3.5 top-5 z-40 flex size-7 items-center justify-center rounded-full border border-border/80 bg-card text-muted-foreground shadow-sm hover:bg-accent hover:text-foreground transition-all duration-200 cursor-pointer hover:scale-110 active:scale-95"
        >
          {isCollapsed ? (
            <ChevronRight className="size-4" />
          ) : (
            <ChevronLeft className="size-4" />
          )}
        </button>

        <div className="flex flex-col flex-1 overflow-hidden">
          <div
            className={cn(
              "h-16 flex items-center border-b border-border/70 transition-all",
              isCollapsed ? "justify-center px-2" : "justify-between px-4"
            )}
          >
            {!isCollapsed ? (
              <>
                <Link href="/admin" className="flex items-center gap-2.5 min-w-0">
                  <div className="size-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold text-base shadow-xs shrink-0">
                    P
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-sm tracking-tight text-foreground truncate">
                      PracticeEnglish
                    </span>
                    <span className="text-[10px] uppercase font-bold text-primary tracking-wider">
                      Quản trị viên
                    </span>
                  </div>
                </Link>
                <Badge
                  variant="secondary"
                  className="bg-primary/10 text-primary border-primary/20 text-[10px] font-bold px-1.5 py-0.5 shrink-0"
                >
                  ADMIN
                </Badge>
              </>
            ) : (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Link
                      href="/admin"
                      className="size-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold text-base shadow-xs hover:opacity-90 transition-opacity"
                    >
                      P
                    </Link>
                  }
                />
                <TooltipContent side="right" sideOffset={12}>
                  PracticeEnglish Admin
                </TooltipContent>
              </Tooltip>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-5">
            <div className="space-y-1">
              {!isCollapsed && (
                <span className="px-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Hệ thống
                </span>
              )}
              <nav className="space-y-1 pt-1">
                {adminNavItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.exact
                    ? pathname === item.href
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                  if (isCollapsed) {
                    return (
                      <Tooltip key={item.href}>
                        <TooltipTrigger
                          render={
                            <Link
                              href={item.href}
                              className={cn(
                                "flex items-center justify-center size-10 rounded-xl transition-all cursor-pointer mx-auto",
                                isActive
                                  ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                              )}
                            >
                              <Icon className="size-4.5 shrink-0" />
                            </Link>
                          }
                        />
                        <TooltipContent side="right" sideOffset={12}>
                          {item.title}
                        </TooltipContent>
                      </Tooltip>
                    );
                  }

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-medium transition-all cursor-pointer",
                        isActive
                          ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                      )}
                    >
                      <Icon className="size-4 shrink-0" />
                      <span className="truncate">{item.title}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>

        <div className="p-3 border-t border-border/70 bg-muted/20 space-y-2">
          {!isCollapsed ? (
            <>
              <div className="flex items-center gap-3 px-2 py-1.5 min-w-0">
                {user?.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName || "Admin"}
                    className="size-9 rounded-full object-cover border border-border shrink-0"
                  />
                ) : (
                  <div className="size-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                    {user?.fullName?.charAt(0) || "A"}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">
                    {user?.fullName || "Admin"}
                  </p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {user?.email}
                  </p>
                </div>
                <ShieldCheck className="size-4 text-primary shrink-0" />
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 w-full px-3 py-1.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
              >
                <LogOut className="size-3.5" />
                <span>Đăng xuất</span>
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 py-1">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <div className="cursor-default">
                      {user?.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.avatarUrl}
                          alt={user.fullName || "Admin"}
                          className="size-8 rounded-full object-cover border border-border"
                        />
                      ) : (
                        <div className="size-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                          {user?.fullName?.charAt(0) || "A"}
                        </div>
                      )}
                    </div>
                  }
                />
                <TooltipContent side="right" sideOffset={12}>
                  <div className="text-left">
                    <p className="font-semibold text-xs text-foreground">
                      {user?.fullName || "Admin"}
                    </p>
                    <p className="text-[10px] text-muted-foreground truncate max-w-[180px]">
                      {user?.email}
                    </p>
                  </div>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex items-center justify-center size-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                    >
                      <LogOut className="size-4" />
                    </button>
                  }
                />
                <TooltipContent side="right" sideOffset={12}>
                  Đăng xuất
                </TooltipContent>
              </Tooltip>
            </div>
          )}
        </div>
      </aside>
    </TooltipProvider>
  );
}
