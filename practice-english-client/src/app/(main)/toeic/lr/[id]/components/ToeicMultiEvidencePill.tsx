"use client";

import { cn } from "@/lib/utils";
import {
  EvidenceRef,
  getEvidenceColor,
} from "../constants/evidence-colors";

interface ToeicMultiEvidencePillProps {
  refs: EvidenceRef[];
  focusedEvidenceQNum?: number | null;
  onSelectQuestion?: (qNum: number) => void;
  className?: string;
}

export default function ToeicMultiEvidencePill({
  refs,
  focusedEvidenceQNum,
  onSelectQuestion,
  className,
}: ToeicMultiEvidencePillProps) {
  if (!refs || refs.length === 0) return null;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 mr-1.5 align-middle select-none",
        className
      )}
    >
      {refs.map((ref) => {
        const refColor = getEvidenceColor(ref.colorIndex);
        const isRefFocused = ref.questionNumber === focusedEvidenceQNum;
        return (
          <span
            key={ref.questionNumber}
            onClick={(e) => {
              e.stopPropagation();
              onSelectQuestion?.(ref.questionNumber);
            }}
            title={`Xem dẫn chứng Câu #${ref.questionNumber}`}
            className={cn(
              "inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-md text-[10px] font-bold font-mono transition-transform hover:scale-105 cursor-pointer leading-tight shadow-2xs",
              isRefFocused
                ? cn("text-white shadow-xs", refColor.dot)
                : "bg-background/95 text-foreground/90 border border-border/80 hover:bg-muted"
            )}
          >
            {!isRefFocused && (
              <span
                className={cn("size-1.5 rounded-full inline-block", refColor.dot)}
              />
            )}
            #{ref.questionNumber}
          </span>
        );
      })}
    </span>
  );
}

