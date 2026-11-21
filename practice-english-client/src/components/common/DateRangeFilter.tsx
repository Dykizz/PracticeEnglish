"use client";

import { format } from "date-fns";
import type { DateRange } from "react-day-picker";
import { Calendar as CalendarIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useIsDesktopMd } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";

export interface DateRangePresetOption<T extends string> {
  value: T;
  label: string;
}

interface DateRangeFilterProps<T extends string> {
  presets: DateRangePresetOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  customValue: T;
  customRange?: DateRange;
  onCustomRangeChange: (range: DateRange | undefined) => void;
  disableFutureDates?: boolean;
  numberOfMonths?: number;
  ariaLabel?: string;
}

/** Bộ lọc khoảng thời gian dùng chung (preset tabs + calendar 2 tháng cho chế độ tùy chọn). */
export function DateRangeFilter<T extends string>({
  presets,
  value,
  onValueChange,
  customValue,
  customRange,
  onCustomRangeChange,
  disableFutureDates = false,
  numberOfMonths,
  ariaLabel = "Lọc dữ liệu thống kê theo khoảng thời gian",
}: DateRangeFilterProps<T>) {
  const isDesktop = useIsDesktopMd();
  const resolvedMonths = numberOfMonths ?? (isDesktop ? 2 : 1);

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {value === customValue && (
        <Popover>
          <PopoverTrigger
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-8 rounded-xl gap-1.5 text-xs font-medium tabular-nums cursor-pointer"
            )}
          >
            <CalendarIcon className="size-3.5 text-muted-foreground" />
            {customRange?.from ? (
              customRange.to ? (
                <span>
                  {format(customRange.from, "dd/MM/yyyy")} -{" "}
                  {format(customRange.to, "dd/MM/yyyy")}
                </span>
              ) : (
                <span>{format(customRange.from, "dd/MM/yyyy")}</span>
              )
            ) : (
              <span className="text-muted-foreground">Chọn khoảng ngày</span>
            )}
          </PopoverTrigger>
          <PopoverContent align="end" className="w-auto p-0">
            <Calendar
              mode="range"
              defaultMonth={customRange?.from}
              selected={customRange}
              onSelect={onCustomRangeChange}
              numberOfMonths={resolvedMonths}
              disabled={disableFutureDates ? { after: new Date() } : undefined}
            />
          </PopoverContent>
        </Popover>
      )}

      <div
        role="tablist"
        aria-label={ariaLabel}
        className="inline-flex items-center p-1 rounded-xl bg-muted/60 border border-border/70"
      >
        {presets.map((tab) => {
          const isActive = value === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onValueChange(tab.value)}
              className={cn(
                "px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer",
                isActive
                  ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
