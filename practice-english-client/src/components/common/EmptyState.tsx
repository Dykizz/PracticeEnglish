import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "py-12 sm:py-16 px-6 text-center space-y-4 rounded-3xl border border-dashed border-border/80 bg-muted/20 animate-in fade-in-50 duration-200",
        className
      )}
    >
      {Icon && (
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-muted/60 border border-border/60 text-muted-foreground shadow-2xs">
          <Icon className="size-7 text-muted-foreground/80" />
        </div>
      )}
      <div className="space-y-1.5">
        <h3 className="font-bold text-base sm:text-lg text-foreground tracking-tight">
          {title}
        </h3>
        {description && (
          <p className="text-muted-foreground text-xs sm:text-sm max-w-sm sm:max-w-md mx-auto leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {action && <div className="pt-2 flex justify-center">{action}</div>}
    </div>
  );
}
