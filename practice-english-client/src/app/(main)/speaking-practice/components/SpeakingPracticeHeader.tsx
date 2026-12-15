"use client";

import Link from "next/link";
import { ArrowLeft, Eye, PenTool, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ReportContentButton } from "@/components/common/ReportContentButton";
import { cn } from "@/lib/utils";

interface SpeakingPracticeHeaderProps {
  title: string;
  viewMode: "analysis" | "practice";
  setViewMode: (mode: "analysis" | "practice") => void;
  onCopyScript: () => void;
  isCopied: boolean;
}

export function SpeakingPracticeHeader({
  title,
  viewMode,
  setViewMode,
  onCopyScript,
  isCopied,
}: SpeakingPracticeHeaderProps) {
  return (
    <div className="space-y-4 border-b border-border/70 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-3">
          <Button
            render={<Link href="/speaking-practice" />}
            variant="ghost"
            size="sm"
            className="gap-2 text-muted-foreground hover:text-foreground -ml-2 rounded-xl text-sm cursor-pointer"
          >
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">Trở về</span>
          </Button>

          <div className="flex items-center gap-2.5">
            <h2 className="text-lg sm:text-xl font-bold text-foreground line-clamp-1 max-w-xs sm:max-w-md">
              {title}
            </h2>

            <Badge
              variant="outline"
              className="text-xs font-semibold border-primary/25 bg-primary/5 text-primary hidden sm:inline-flex px-2.5 py-0.5"
            >
              TOEIC Speaking Q3-4
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="grid grid-cols-2 sm:inline-flex flex-1 sm:flex-initial items-center bg-muted/60 p-1 rounded-xl border border-border/60 text-sm">
            <button
              type="button"
              onClick={() => setViewMode("analysis")}
              className={cn(
                "flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg font-semibold transition-all cursor-pointer text-xs sm:text-sm whitespace-nowrap",
                viewMode === "analysis"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Eye className="size-3.5 sm:size-4 text-primary shrink-0" />
              <span>Bài mẫu &amp; Gợi ý</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("practice")}
              className={cn(
                "flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg font-semibold transition-all cursor-pointer text-xs sm:text-sm whitespace-nowrap",
                viewMode === "practice"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <PenTool className="size-3.5 sm:size-4 text-primary shrink-0" />
              <span>Tự thực hành</span>
            </button>
          </div>

          <ReportContentButton
            contextLabel={`Luyện Speaking: ${title}`}
            title="Báo lỗi bài luyện nói"
            className="h-9 w-9"
          />

          <Button
            variant="outline"
            size="sm"
            onClick={onCopyScript}
            className="rounded-xl gap-1.5 text-xs sm:text-sm font-semibold h-9 cursor-pointer shrink-0"
          >
            {isCopied ? (
              <Check className="size-4 text-primary" />
            ) : (
              <Copy className="size-4 text-muted-foreground" />
            )}
            <span className="hidden sm:inline">
              {isCopied ? "Đã chép" : "Chép bài mẫu"}
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
}
