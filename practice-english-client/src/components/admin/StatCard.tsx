import React from "react";
import { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface StatItem {
  title: string;
  value: React.ReactNode;
  desc: string;
  icon: LucideIcon;
  color: string;
}

export interface StatCardProps extends StatItem {
  isLoading?: boolean;
  className?: string;
}

export function StatCard({
  title,
  value,
  desc,
  icon: Icon,
  color,
  isLoading = false,
  className,
}: StatCardProps) {
  const isTextValue = typeof value === "string" && isNaN(Number(value));

  return (
    <Card
      className={cn(
        "rounded-2xl sm:rounded-3xl border-border/70 bg-card hover:border-primary/40 hover:shadow-md hover:-translate-y-1 transition-all duration-300 overflow-hidden py-3.5 sm:py-6 gap-1.5 sm:gap-6",
        className
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between px-3.5 sm:px-6 pb-1 sm:pb-2 space-y-0 gap-1.5">
        <CardTitle className="text-[11px] sm:text-sm font-semibold uppercase tracking-wider text-muted-foreground line-clamp-1">
          {title}
        </CardTitle>
        <div
          className={cn(
            "size-7 sm:size-10 rounded-lg sm:rounded-2xl flex items-center justify-center shrink-0 shadow-2xs",
            color
          )}
        >
          <Icon className="size-3.5 sm:size-5" />
        </div>
      </CardHeader>
      <CardContent className="px-3.5 sm:px-6">
        <div
          className={cn(
            "h-7 sm:h-9 flex items-center text-foreground font-bold tracking-tight truncate",
            isTextValue ? "text-sm sm:text-lg" : "text-xl sm:text-3xl"
          )}
          title={typeof value === "string" ? value : undefined}
        >
          {isLoading ? <Skeleton className="h-7 sm:h-8 w-16 sm:w-20" /> : value}
        </div>
        <p className="hidden sm:block text-xs sm:text-sm text-muted-foreground mt-1 truncate">
          {desc}
        </p>
      </CardContent>
    </Card>
  );
}
