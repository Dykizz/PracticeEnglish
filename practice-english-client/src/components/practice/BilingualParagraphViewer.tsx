"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";

export function splitParagraphs(text?: string | null): string[] {
  if (!text || !text.trim()) return [];

  const doubleBreak = text.split(/\r?\n\s*\r?\n/).map((p) => p.trim()).filter(Boolean);
  if (doubleBreak.length > 1) {
    return doubleBreak;
  }

  const singleBreak = text.split(/\r?\n/).map((p) => p.trim()).filter(Boolean);
  return singleBreak.length > 0 ? singleBreak : [text.trim()];
}

interface BilingualParagraphViewerProps {
  englishText: string;
  vietnameseText?: string;
  showTranslation?: boolean;
  className?: string;
  paragraphClassName?: string;
  englishClassName?: string;
  vietnameseClassName?: string;
}

export function BilingualParagraphViewer({
  englishText,
  vietnameseText,
  showTranslation = true,
  className,
  paragraphClassName,
  englishClassName,
  vietnameseClassName,
}: BilingualParagraphViewerProps) {
  const enParagraphs = useMemo(() => splitParagraphs(englishText), [englishText]);
  const viParagraphs = useMemo(() => splitParagraphs(vietnameseText), [vietnameseText]);

  if (enParagraphs.length === 0) {
    return null;
  }

  return (
    <div className={cn("space-y-6", className)}>
      {enParagraphs.map((enPara, idx) => {
        const viPara = viParagraphs[idx] || (idx === 0 ? vietnameseText : "");

        return (
          <div key={idx} className={cn("space-y-2 group", paragraphClassName)}>
            <p
              className={cn(
                "indent-8 text-base md:text-lg font-normal text-foreground leading-loose",
                englishClassName,
                "leading-loose"
              )}
            >
              {enPara}
            </p>

            {showTranslation && viPara && (
              <p
                className={cn(
                  "border-l-4 border-primary/40 pl-3 indent-8 text-base md:text-lg font-normal text-muted-foreground leading-loose",
                  vietnameseClassName,
                  "leading-loose"
                )}
              >
                {viPara}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
