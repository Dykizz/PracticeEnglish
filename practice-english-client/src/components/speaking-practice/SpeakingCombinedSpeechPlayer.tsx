"use client";

import { useState } from "react";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AudioPlayer } from "@/components/common/AudioPlayer";
import { cn } from "@/lib/utils";

export interface SpeakingCombinedSpeechPlayerProps {
  englishText: string;
  vietnameseText?: string | null;
  audioUrl?: string | null;
  defaultExpanded?: boolean;
  autoPlayOnOpen?: boolean;
  buttonLabelCollapsed?: string;
  buttonLabelExpanded?: string;
  className?: string;
}

export function SpeakingCombinedSpeechPlayer({
  englishText,
  vietnameseText,
  audioUrl,
  defaultExpanded = false,
  autoPlayOnOpen = true,
  buttonLabelCollapsed = "Nghe bài nói 30s hoàn chỉnh",
  buttonLabelExpanded = "Ẩn bài đọc hoàn chỉnh",
  className,
}: SpeakingCombinedSpeechPlayerProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  if (!englishText || !englishText.trim()) {
    return null;
  }

  return (
    <div className={cn("space-y-2.5", className)}>
      <Button
        type="button"
        variant="outline"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full rounded-xl h-10 px-4 text-sm font-semibold cursor-pointer gap-2 bg-card border-border/80 shadow-xs"
      >
        <Volume2 className="size-4" />
        <span>{isExpanded ? buttonLabelExpanded : buttonLabelCollapsed}</span>
      </Button>

      {isExpanded && (
        <div className="p-4 rounded-xl bg-card border border-border/80 shadow-xs space-y-3 animate-in fade-in-50 duration-200">
          <AudioPlayer
            src={audioUrl || undefined}
            text={englishText}
            autoPlay={autoPlayOnOpen}
            variant="inline"
          />
          <p className="text-base sm:text-lg text-foreground font-serif italic leading-relaxed">
            &ldquo;{englishText}&rdquo;
          </p>
          {vietnameseText && (
            <p className="text-sm sm:text-base text-muted-foreground italic leading-relaxed pt-2.5 border-t border-border/50">
              {vietnameseText}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
