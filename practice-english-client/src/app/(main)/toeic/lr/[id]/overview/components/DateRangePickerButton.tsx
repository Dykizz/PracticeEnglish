"use client";

import type { DateRange } from "react-day-picker";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface DateRangePickerButtonProps {
  value: DateRange | undefined;
  onChange: (range: DateRange | undefined) => void;
  placeholder?: string;
  isActive?: boolean;
  sizeClassName?: string;
  align?: "start" | "end";
}

/**
 * Nút chọn khoảng ngày dạng Popover dùng cho bộ lọc thống kê và lịch sử làm bài TOEIC.
 */
export default function DateRangePickerButton({
  value,
  onChange,
  placeholder = "Chọn khoảng ngày",
  isActive = Boolean(value?.from),
  sizeClassName = "h-8 rounded-lg px-3 text-xs font-normal justify-start gap-2",
  align = "start",
}: DateRangePickerButtonProps) {
  const hasSelection = isActive && Boolean(value?.from);

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className={cn(
              "cursor-pointer",
              sizeClassName,
              hasSelection
                ? "border-primary/50 bg-primary/10 text-primary font-medium"
                : "text-muted-foreground"
            )}
          />
        }
      >
        <CalendarIcon className="size-3.5 shrink-0" />
        <span className="tabular-nums">
          {hasSelection && value?.from ? (
            value.to ? (
              <>
                {value.from.toLocaleDateString("vi-VN")} -{" "}
                {value.to.toLocaleDateString("vi-VN")}
              </>
            ) : (
              value.from.toLocaleDateString("vi-VN")
            )
          ) : (
            placeholder
          )}
        </span>
      </PopoverTrigger>
      <PopoverContent align={align} className="w-auto p-0">
        <Calendar
          mode="range"
          defaultMonth={value?.from}
          selected={value}
          onSelect={onChange}
          numberOfMonths={2}
        />
      </PopoverContent>
    </Popover>
  );
}
