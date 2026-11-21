"use client";

import { useRef, useState } from "react";
import { GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";

export type MobileWorkspaceLayout = "tabs" | "stack" | "left-only";

interface ToeicSplitWorkspaceProps {
  leftPane: React.ReactNode;
  rightPane: React.ReactNode;
  sidebar?: React.ReactNode;
  defaultSplitPercent?: number;
  mobileLayout?: MobileWorkspaceLayout;
  mobileLeftLabel?: string;
  mobileRightLabel?: string;
}

/**
 * Khung làm việc chia 2 cột có thể kéo thay đổi kích thước trên desktop,
 * tự động chuyển sang xếp dọc hoặc tab chuyển đổi trên mobile.
 */
export default function ToeicSplitWorkspace({
  leftPane,
  rightPane,
  sidebar,
  defaultSplitPercent = 50,
  mobileLayout = "tabs",
  mobileLeftLabel = "Đoạn văn",
  mobileRightLabel = "Câu hỏi",
}: ToeicSplitWorkspaceProps) {
  const [splitPercent, setSplitPercent] = useState<number>(defaultSplitPercent);
  const [isDraggingSplitter, setIsDraggingSplitter] = useState<boolean>(false);
  const [mobileTab, setMobileTab] = useState<"left" | "right">("left");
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
    <div className="flex-1 flex overflow-hidden relative">
      {/* Desktop (>= 1024px): Chia 2 cột kéo thả */}
      <div
        ref={workspaceRef}
        className={cn(
          "hidden lg:flex flex-1 overflow-hidden relative",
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
      </div>

      {/* Mobile & Tablet (< 1024px) */}
      <div className="flex lg:hidden flex-1 flex-col overflow-hidden min-w-0">
        {mobileLayout === "left-only" && (
          <div className="flex-1 overflow-hidden flex flex-col">
            {leftPane}
          </div>
        )}

        {mobileLayout === "stack" && (
          <div className="flex-1 overflow-y-auto flex flex-col divide-y divide-border/60">
            <div className="shrink-0">{leftPane}</div>
            <div className="shrink-0">{rightPane}</div>
          </div>
        )}

        {mobileLayout === "tabs" && (
          <>
            <div className="shrink-0 px-3 py-2 border-b border-border/70 bg-card/80 flex items-center gap-1.5">
              <div
                role="tablist"
                aria-label="Chuyển giữa đề bài và câu hỏi"
                className="grid grid-cols-2 w-full p-1 rounded-xl bg-muted/70 border border-border/60"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mobileTab === "left"}
                  onClick={() => setMobileTab("left")}
                  className={cn(
                    "py-1.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer min-h-[36px]",
                    mobileTab === "left"
                      ? "bg-background text-foreground shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {mobileLeftLabel}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mobileTab === "right"}
                  onClick={() => setMobileTab("right")}
                  className={cn(
                    "py-1.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer min-h-[36px]",
                    mobileTab === "right"
                      ? "bg-background text-foreground shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {mobileRightLabel}
                </button>
              </div>
            </div>

            {/* Giữ nguyên DOM bằng hidden để không mất vị trí cuộn hoặc ngắt audio */}
            <div
              className={cn(
                "flex-1 overflow-hidden flex-col",
                mobileTab === "left" ? "flex" : "hidden"
              )}
            >
              {leftPane}
            </div>
            <div
              className={cn(
                "flex-1 overflow-hidden flex-col",
                mobileTab === "right" ? "flex" : "hidden"
              )}
            >
              {rightPane}
            </div>
          </>
        )}
      </div>

      {sidebar}
    </div>
  );
}
