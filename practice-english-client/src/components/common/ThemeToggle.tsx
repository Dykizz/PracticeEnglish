"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

export function ThemeToggle({ className }: { className?: string }) {
  const { setTheme, resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!mounted) {
    return (
      <div className={cn("flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted/30 border border-border/50 opacity-60", className)}>
        <Sun className="size-3.5 text-amber-500" />
        <div className="w-8 h-[18.4px] rounded-full bg-muted" />
        <Moon className="size-3.5 text-muted-foreground" />
      </div>
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <div
      className={cn(
        "flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted/40 hover:bg-muted/70 border border-border/60 transition-all select-none",
        className
      )}
      title={isDark ? "Chuyển sang giao diện Sáng" : "Chuyển sang giao diện Tối"}
    >
      <Sun
        className={cn(
          "size-3.5 transition-colors",
          !isDark ? "text-amber-500 font-bold" : "text-muted-foreground/50"
        )}
      />
      <Switch
        checked={isDark}
        onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
        aria-label="Chuyển đổi giao diện sáng/tối"
        className="cursor-pointer"
      />
      <Moon
        className={cn(
          "size-3.5 transition-colors",
          isDark ? "text-primary font-bold" : "text-muted-foreground/50"
        )}
      />
    </div>
  );
}
