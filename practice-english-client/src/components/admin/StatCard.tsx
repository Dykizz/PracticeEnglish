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
        "rounded-3xl border-border/70 bg-card hover:border-primary/40 hover:shadow-md hover:-translate-y-1 transition-all duration-300 overflow-hidden",
        className
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </CardTitle>
        <div
          className={cn(
            "size-10 rounded-2xl flex items-center justify-center shrink-0 shadow-2xs",
            color
          )}
        >
          <Icon className="size-5" />
        </div>
      </CardHeader>
      <CardContent>
        <div
          className={cn(
            "h-9 flex items-center text-foreground font-bold tracking-tight truncate",
            isTextValue ? "text-base sm:text-lg" : "text-2xl sm:text-3xl"
          )}
          title={typeof value === "string" ? value : undefined}
        >
          {isLoading ? <Skeleton className="h-8 w-20" /> : value}
        </div>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1 truncate">
          {desc}
        </p>
      </CardContent>
    </Card>
  );
}
