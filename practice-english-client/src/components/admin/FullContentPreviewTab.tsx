"use client";

import { useState, useMemo } from "react";
import { Columns2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  BilingualParagraphViewer,
  splitParagraphs,
} from "@/components/practice/BilingualParagraphViewer";
import { cn } from "@/lib/utils";

interface FullContentPreviewTabProps {
  englishText: string;
  vietnameseText: string;
  description?: string;
  paragraphClassName?: string;
}

export function FullContentPreviewTab({
  englishText,
  vietnameseText,
  description = "Văn bản hoàn chỉnh (phân chia theo đoạn văn tự nhiên)",
  paragraphClassName,
}: FullContentPreviewTabProps) {
  const [viewMode, setViewMode] = useState<
    "bilingual" | "english" | "vietnamese"
  >("bilingual");

  const englishParagraphs = useMemo(
    () => splitParagraphs(englishText),
    [englishText]
  );

  const vietnameseParagraphs = useMemo(
    () => splitParagraphs(vietnameseText),
    [vietnameseText]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-card border border-border/60 shadow-2xs">
        <span className="text-sm md:text-base font-semibold text-muted-foreground">
          {description}
        </span>

        <div className="flex items-center gap-1.5 text-xs md:text-sm">
          <Button
            variant={viewMode === "bilingual" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("bilingual")}
            className="text-xs md:text-sm h-8.5 rounded-lg gap-1.5"
          >
            <Columns2 className="size-3.5" />
            <span>Song ngữ</span>
          </Button>
          <Button
            variant={viewMode === "english" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("english")}
            className="text-xs md:text-sm h-8.5 rounded-lg"
          >
            Chỉ Tiếng Anh
          </Button>
          <Button
            variant={viewMode === "vietnamese" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setViewMode("vietnamese")}
            className="text-xs md:text-sm h-8.5 rounded-lg"
          >
            Chỉ Tiếng Việt
          </Button>
        </div>
      </div>

      <Card className="rounded-2xl border-border/70 shadow-2xs p-6 md:p-8 bg-card">
        {viewMode === "bilingual" && (
          <BilingualParagraphViewer
            englishText={englishText}
            vietnameseText={vietnameseText}
            showTranslation={true}
            className="space-y-5"
          />
        )}

        {viewMode === "english" && (
          <div className="space-y-6 mx-auto py-2">
            {englishParagraphs.map((para, idx) => (
              <p
                key={idx}
                className={cn(
                  "text-base leading-loose text-foreground",
                  paragraphClassName || "indent-8"
                )}
              >
                {para}
              </p>
            ))}
          </div>
        )}

        {viewMode === "vietnamese" && (
          <div className="space-y-6 mx-auto py-2">
            {vietnameseParagraphs.map((para, idx) => (
              <p
                key={idx}
                className={cn(
                  "text-base leading-loose text-foreground",
                  paragraphClassName || "indent-8"
                )}
              >
                {para}
              </p>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
