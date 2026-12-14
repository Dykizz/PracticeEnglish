"use client";

import { StudyCardDto } from "@/types/deck";
import { CardFront } from "./CardFront";
import { CardBack } from "./CardBack";
import { cn } from "@/lib/utils";

interface FlashcardContainerProps {
  card: StudyCardDto;
  isFlipped: boolean;
  onFlip: () => void;
  onPlayAudio: () => void;
}

export function FlashcardContainer({
  card,
  isFlipped,
  onFlip,
  onPlayAudio,
}: FlashcardContainerProps) {
  const handlePlayAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPlayAudio();
  };

  return (
    <div className="perspective-1000 w-full flex-1 min-h-[260px] sm:max-h-[580px] max-w-2xl mx-auto select-none group">
      <div
        className={cn(
          "relative w-full h-full transform-style-3d transition-transform duration-500 ease-out",
          isFlipped && "rotate-y-180"
        )}
      >
        <div
          onClick={onFlip}
          className={cn(
            "absolute inset-0 w-full h-full backface-hidden rounded-3xl border-2 border-border/80 bg-card shadow-lg hover:shadow-xl hover:border-primary/40 transition-shadow duration-300 overflow-hidden backdrop-blur-md cursor-pointer",
            isFlipped && "pointer-events-none"
          )}
        >
          <div className="absolute -top-16 -right-16 size-48 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 size-48 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />

          <CardFront
            vocabulary={card.vocabulary}
            isAgainInSession={card.isAgainInSession}
            onPlayAudio={handlePlayAudio}
          />
        </div>

        <div
          onClick={onFlip}
          className={cn(
            "absolute inset-0 w-full h-full backface-hidden rotate-y-180 rounded-3xl border-2 border-border/80 bg-card shadow-lg hover:shadow-xl hover:border-primary/40 transition-shadow duration-300 overflow-hidden backdrop-blur-md cursor-pointer",
            !isFlipped && "pointer-events-none"
          )}
        >
          <div className="absolute -top-16 -left-16 size-48 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -right-16 size-48 rounded-full bg-primary/10 blur-3xl pointer-events-none" />

          <CardBack
            vocabulary={card.vocabulary}
            onPlayAudio={handlePlayAudio}
          />
        </div>
      </div>
    </div>
  );
}
