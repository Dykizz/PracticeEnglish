"use client";

import { useRef, useState } from "react";
import { GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";

interface ToeicSplitWorkspaceProps {
  leftPane: React.ReactNode;
  rightPane: React.ReactNode;
  sidebar?: React.ReactNode;
  defaultSplitPercent?: number;
}

/**
 * Khung làm việc chia 2 cột có thể kéo thay đổi kích thước, dùng chung cho màn hình thi và xem lại bài.
 */
export default function ToeicSplitWorkspace({
  leftPane,
  rightPane,
  sidebar,
  defaultSplitPercent = 50,
}: ToeicSplitWorkspaceProps) {
  const [splitPercent, setSplitPercent] = useState<number>(defaultSplitPercent);
  const [isDraggingSplitter, setIsDraggingSplitter] = useState<boolean>(false);
  const workspaceRef = useRef<HTMLDivElement>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingSplitter(true);

    const onPointerMove = (moveEvent: PointerEvent) => {
      if (!workspaceRef.current) return;
      const rect = workspaceRef.current.getBoundingClientRect();
      const rawPct = ((moveEvent.clientX - rect.left) / rect.width) * 100;
      setSplitPercent(Math.min(72, Math.max(28, rawPct)));
    };

    const onPointerUp = () => {
      setIsDraggingSplitter(false);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  return (
    <div
      ref={workspaceRef}
      className={cn(
        "flex-1 flex overflow-hidden relative",
        isDraggingSplitter && "cursor-col-resize select-none"
      )}
    >
      <div
        style={{ width: `${splitPercent}%` }}
        className="h-full shrink-0 overflow-hidden flex flex-col min-w-[280px]"
      >
        {leftPane}
      </div>

      <div
        role="separator"
        aria-orientation="vertical"
        aria-valuenow={Math.round(splitPercent)}
        onPointerDown={handlePointerDown}
        onDoubleClick={() => setSplitPercent(defaultSplitPercent)}
        className={cn(
          "relative z-20 w-3 -mx-1.5 shrink-0 cursor-col-resize group transition-colors flex items-center justify-center select-none touch-none",
          isDraggingSplitter && "cursor-col-resize"
        )}
        title="Kéo sang trái hoặc phải để điều chỉnh độ rộng (nhấp đúp để đặt lại 50:50)"
      >
        <div
          className={cn(
            "w-[1px] h-full transition-colors",
            isDraggingSplitter
              ? "bg-primary"
              : "bg-border/80 group-hover:bg-primary/60"
          )}
        />
        <div
          className={cn(
            "absolute top-1/2 -translate-y-1/2 w-4 h-8 rounded-full border bg-card shadow-xs flex items-center justify-center transition-all",
            isDraggingSplitter
              ? "border-primary bg-primary text-primary-foreground scale-110 shadow-md ring-2 ring-primary/20"
              : "border-border/80 text-muted-foreground/70 group-hover:border-primary/60 group-hover:text-foreground group-hover:scale-105"
          )}
        >
          <GripVertical className="size-3" />
        </div>
      </div>

      <div className="flex-1 h-full min-w-[320px] overflow-hidden flex flex-col">
        {rightPane}
      </div>

      {sidebar}
    </div>
  );
}
