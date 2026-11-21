"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, LucideIcon } from "lucide-react";

export interface AdminPageHeaderProps {
  backHref: string;
  backLabel: string;
  title: string;
  description?: string | ReactNode;
  icon?: LucideIcon;
  badges?: ReactNode;
  actions?: ReactNode;
}

export function AdminPageHeader({
  backHref,
  backLabel,
  title,
  description,
  icon: Icon,
  badges,
  actions,
}: AdminPageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-5">
      <div className="space-y-2">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors font-medium"
        >
          <ArrowLeft className="size-3.5" />
          <span>{backLabel}</span>
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            {Icon && <Icon className="size-7 text-primary shrink-0" />}
            <span>{title}</span>
          </h1>
          {badges}
        </div>

        {description && (
          <div className="text-sm md:text-base text-muted-foreground max-w-4xl">
            {description}
          </div>
        )}
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full sm:w-auto self-start sm:self-center">
          {actions}
        </div>
      )}
    </div>
  );
}
