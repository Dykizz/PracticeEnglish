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
        "py-16 text-center space-y-4 rounded-2xl border border-dashed border-border/80 bg-muted/20 px-4",
        className
      )}
    >
      {Icon && (
        <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground shadow-2xs">
          <Icon className="size-6" />
        </div>
      )}
      <div className="space-y-1">
        <h3 className="font-semibold text-lg sm:text-xl text-foreground">
          {title}
        </h3>
        {description && (
          <p className="text-muted-foreground text-sm md:text-base max-w-sm sm:max-w-md mx-auto leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
