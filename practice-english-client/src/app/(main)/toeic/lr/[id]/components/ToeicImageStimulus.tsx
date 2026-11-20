"use client";

/* eslint-disable @next/next/no-img-element */
import { ToeicEvidenceRegionDto } from "@/types/toeic-dto";
import { cn } from "@/lib/utils";
import {
  EvidenceRef,
  getEvidenceColor,
  pickEvidenceForSentence,
} from "../constants/evidence-colors";

interface ToeicImageStimulusProps {
  imageUrl: string;
  imageAlt?: string | null;
  evidenceRegions?: ToeicEvidenceRegionDto[];
  evidenceMap?: Record<string, EvidenceRef[]>;
  focusedEvidenceQNum?: number | null;
  showEvidence?: boolean;
  onSelectQuestion?: (questionNumber: number) => void;
  className?: string;
}

export default function ToeicImageStimulus({
  imageUrl,
  imageAlt = "Reference graphic",
  evidenceRegions = [],
  evidenceMap = {},
  focusedEvidenceQNum = null,
  showEvidence = false,
  onSelectQuestion,
  className,
}: ToeicImageStimulusProps) {
  return (
    <div className={cn("relative max-w-lg mx-auto", className)}>
      {imageUrl && <img
        src={imageUrl}
        alt={imageAlt || "Reference graphic"}
        className="w-full object-contain block"
      />}

      {showEvidence &&
        evidenceRegions.map((region) => {
          const evInfo = pickEvidenceForSentence(
            evidenceMap[region.sentenceId],
            focusedEvidenceQNum
          );
          if (!evInfo) return null;
          const evColor = getEvidenceColor(evInfo.primary.colorIndex);

          return (
            <button
              key={`${region.sentenceId}-${region.x}-${region.y}`}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectQuestion?.(evInfo.primary.questionNumber);
              }}
              title={`Dẫn chứng câu ${evInfo.allRefs
                .map((r) => r.questionNumber)
                .join(", ")}`}
              style={{
                left: `${region.x}%`,
                top: `${region.y}%`,
                width: `${region.w}%`,
                height: `${region.h}%`,
              }}
              className={cn(
                "absolute rounded-md border-2 transition-all cursor-pointer",
                evInfo.isFocused
                  ? cn(evColor.highlightActive, "ring-2 ring-offset-1 ring-primary/60")
                  : evColor.highlight
              )}
            >
              {region.label && (
                <span
                  className={cn(
                    "absolute -top-2.5 -left-1 px-1.5 py-0.5 rounded text-[10px] font-bold text-white shadow-xs",
                    evColor.dot
                  )}
                >
                  {region.label}
                </span>
              )}
            </button>
          );
        })}
    </div>
  );
}
