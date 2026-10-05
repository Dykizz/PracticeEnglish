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
  return (
    <Card className={cn("rounded-2xl border-border/60 shadow-xs transition-colors", className)}>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm md:text-base font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </CardTitle>
        <div className={cn("size-9 rounded-xl flex items-center justify-center shrink-0", color)}>
          <Icon className="size-4.5" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl sm:text-3xl font-bold text-foreground truncate">
          {isLoading ? <Skeleton className="h-8 w-20" /> : value}
        </div>
        <p className="text-sm md:text-base text-muted-foreground mt-1 truncate">{desc}</p>
      </CardContent>
    </Card>
  );
}
