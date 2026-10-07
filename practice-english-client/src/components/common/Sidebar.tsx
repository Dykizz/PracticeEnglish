"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  PenLine,
  Image as ImageIcon,
  Mail,
  History,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useSidebarCollapse } from "@/hooks/useSidebarCollapse";

const navItems = [
  {
    title: "Tổng quan",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Luyện viết Essay",
    href: "/essays",
    icon: PenLine,
  },
  {
    title: "Luyện viết Email",
    href: "/emails",
    icon: Mail,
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
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, toggleSidebar] = useSidebarCollapse("client_sidebar_collapsed");

  return (
    <TooltipProvider delay={100}>
      <aside
        className={cn(
          "sticky top-16 h-[calc(100vh-4rem)] border-r border-border/70 bg-card flex flex-col justify-between shrink-0 hidden md:flex transition-[width] duration-300 ease-in-out select-none z-20",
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

        <div className="flex-1 overflow-y-auto p-3 space-y-4">
          <nav className="space-y-1">
            {navItems.map((item) => {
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
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all cursor-pointer",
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
      </aside>
    </TooltipProvider>
  );
}
