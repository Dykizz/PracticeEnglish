"use client";

import * as React from "react";
import { Column } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

interface DataTableColumnHeaderProps<TData, TValue>
  extends React.HTMLAttributes<HTMLDivElement> {
  column: Column<TData, TValue>;
  title: string;
}

export function DataTableColumnHeader<TData, TValue>({
  column,
  title,
  className,
}: DataTableColumnHeaderProps<TData, TValue>) {
  if (!column.getCanSort()) {
    return <div className={cn("text-sm font-semibold text-muted-foreground", className)}>{title}</div>;
  }

  const sortedState = column.getIsSorted();

  return (
    <div className={cn("flex items-center", className)}>
      <Button
        variant="ghost"
        size="sm"
        className="-ml-3 h-8 text-sm font-semibold gap-1 text-muted-foreground hover:text-foreground hover:bg-muted"
        onClick={() => column.toggleSorting(sortedState === "asc")}
      >
        <span>{title}</span>
        {sortedState === "desc" ? (
          <ArrowDown className="size-3.5 text-primary stroke-[2.5]" />
        ) : sortedState === "asc" ? (
          <ArrowUp className="size-3.5 text-primary stroke-[2.5]" />
        ) : (
          <ArrowUpDown className="size-3.5 text-muted-foreground/60" />
        )}
      </Button>
    </div>
  );
}
