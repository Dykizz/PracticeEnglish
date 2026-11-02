import React from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AdminEmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  children?: React.ReactNode;
  className?: string;
}

export function AdminEmptyState({
  icon: Icon,
  title,
  description,
  children,
  className,
}: AdminEmptyStateProps) {
  return (
    <div
      className={cn(
        "min-h-[260px] sm:min-h-[300px] py-12 sm:py-16 px-6 sm:px-10 text-center rounded-3xl border-2 border-dashed border-border/80 bg-card/50 dark:bg-card/30 flex flex-col items-center justify-center space-y-3.5",
        className
      )}
    >
      <div className="size-14 sm:size-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-xs">
        <Icon className="size-7 sm:size-8" />
      </div>

      <div className="space-y-1.5 max-w-md">
        <h4 className="text-base sm:text-lg font-heading font-bold text-foreground">
          {title}
        </h4>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
          {description}
        </p>
      </div>

      {children && (
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1.5">
          {children}
        </div>
      )}
    </div>
  );
}

