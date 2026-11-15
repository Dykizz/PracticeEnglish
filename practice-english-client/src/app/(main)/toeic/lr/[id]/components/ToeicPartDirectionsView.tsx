"use client";

import { useState } from "react";
import Image from "next/image";
import {
  TOEIC_PART_DIRECTIONS,
  ToeicPartDirection,
} from "@/data/toeic-part-directions";
import { ToeicPartNumber, ToeicSectionType } from "@/types/toeic";
import { Image as ImageIcon, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import ToeicAudioPlayer from "./ToeicAudioPlayer";

interface ToeicPartDirectionsViewProps {
  partNumber: ToeicPartNumber;
  onStartPart?: () => void;
  isContinuousSimulation?: boolean;
  audioVolume?: number;
}

export default function ToeicPartDirectionsView({
  partNumber,
  onStartPart,
  isContinuousSimulation = false,
  audioVolume = 0.8,
}: ToeicPartDirectionsViewProps) {
  const [imgError, setImgError] = useState<boolean>(false);

  const direction: ToeicPartDirection =
    TOEIC_PART_DIRECTIONS[partNumber] || TOEIC_PART_DIRECTIONS[ToeicPartNumber.Part1];
  const isListening = direction.section === ToeicSectionType.Listening;
  const sample = direction.sampleQuestion;

  return (
    <div className="h-full flex flex-col bg-card/30 overflow-hidden select-none font-sans text-foreground">
      <div className="flex-1 overflow-y-auto p-3 sm:p-5 lg:p-6 space-y-5">
        <div className="flex items-center justify-between text-xs text-muted-foreground pb-2 border-b border-border/60">
          <span className="font-semibold text-foreground/90">
            {direction.titleEn}
          </span>
          <span>
            {direction.questionRange} ({direction.questionCount} Questions) • {isListening ? "Listening" : "Reading"}
          </span>
        </div>

        {direction.directionAudioUrl && (
          <ToeicAudioPlayer
            audioUrl={direction.directionAudioUrl}
            isContinuousSimulation={isContinuousSimulation}
            autoPlay={isContinuousSimulation}
            volume={audioVolume}
            onEnded={isContinuousSimulation ? onStartPart : undefined}
          />
        )}

        <div className="space-y-2">
          <h3 className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-muted-foreground">
            Directions
          </h3>
          <p className="text-[14.5px] sm:text-[15.5px] leading-relaxed text-foreground/90 whitespace-pre-line">
            {direction.officialDirectionsEn}
          </p>
        </div>

        {sample && (
          <div className="space-y-4 pt-4 border-t border-border/60">
            <h3 className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-muted-foreground">
              {sample.title || "Sample Question"}
            </h3>

            {partNumber === 1 && (
              <div className="relative w-full max-w-sm mx-auto aspect-[4/3] rounded-lg overflow-hidden border border-border bg-muted/30 flex items-center justify-center">
                {sample.imageUrl && !imgError ? (
                  <Image
                    src={sample.imageUrl}
                    alt={sample.imageAlt || "Sample Question Photo"}
                    fill
                    className="object-contain"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <div className="text-center p-4 space-y-1.5 text-muted-foreground">
                    <ImageIcon className="size-8 mx-auto stroke-1" />
                    <p className="text-xs font-medium">Sample Photograph</p>
                  </div>
                )}
              </div>
            )}

            {sample.audioPromptText && (
              <p className="text-[14.5px] sm:text-[15.5px] text-foreground/85 whitespace-pre-line">
                {sample.audioPromptText}
              </p>
            )}

            {sample.options && sample.options.length > 0 && (
              <div className="space-y-1.5">
                {sample.options.map((opt) => (
                  <div
                    key={opt.key}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg text-sm sm:text-[14.5px] transition-colors border",
                      opt.isCorrect
                        ? "bg-teal-500/10 border-teal-500/30 text-teal-800 dark:text-teal-200 font-medium"
                        : "bg-background border-border/60 text-foreground/80"
                    )}
                  >
                    <span className="font-semibold w-5 text-center shrink-0">
                      ({opt.key})
                    </span>
                    <span className="flex-1">{opt.text}</span>
                    {opt.isCorrect && (
                      <span className="text-xs text-teal-600 dark:text-teal-400 font-medium shrink-0">
                        Correct
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            <p className="text-[13.5px] sm:text-[14.5px] text-muted-foreground leading-relaxed pt-1">
              {sample.explanationEn}
            </p>
          </div>
        )}
      </div>

      {onStartPart && (
        <div className="p-3.5 sm:p-4 border-t border-border/80 bg-card/90 backdrop-blur-xs flex items-center justify-between gap-3 shrink-0">
          <span className="text-xs sm:text-[13px] text-muted-foreground hidden sm:inline">
            Click Continue or press <strong>Next (→)</strong> to start.
          </span>
          <Button
            onClick={onStartPart}
            className="h-9 px-4 sm:px-5 rounded-xl font-semibold text-[13px] shadow-xs gap-2 cursor-pointer transition-all hover:scale-105 active:scale-95 ml-auto"
          >
            <span>Continue to Part {partNumber}</span>
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      )}
    </div>
  );
}
