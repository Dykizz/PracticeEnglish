"use client";

import { useState } from "react";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AudioPlayer } from "@/components/common/AudioPlayer";
import { PhoneticTagItem } from "@/types/speaking-practice";
import { cn } from "@/lib/utils";

export const renderSentenceWithStress = (
  sentence: string,
  stressedWords: string[] = []
) => {
  const cleanWord = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, "");
  const stressedSet = new Set(
    stressedWords
      .flatMap((phrase) => phrase.split(/\s+/))
      .map(cleanWord)
      .filter(Boolean)
  );
  const words = sentence.split(" ");

  return (
    <span className="leading-relaxed">
      {words.map((word, idx) => {
        const isStressed = stressedSet.has(cleanWord(word));
        return (
          <span
            key={idx}
            className={cn(
              "inline-block mr-1.5 transition-colors",
              isStressed
                ? "font-bold text-foreground"
                : "font-normal text-muted-foreground/90"
            )}
          >
            {word}
          </span>
        );
      })}
    </span>
  );
};

export interface SpeakingSentenceDisplayData {
  type?: string;
  label?: string;
  english: string;
  vietnamese?: string;
  ipa?: string;
  stressedWords?: string[];
  phoneticTags?: PhoneticTagItem[];
  audioUrl?: string;
}

interface SpeakingModelSentenceItemProps {
  section: SpeakingSentenceDisplayData;
  isActiveAudio?: boolean;
  onToggleAudio?: () => void;
  showPronunciationGuide?: boolean;
  headerRight?: React.ReactNode;
  variant?: "default" | "success" | "muted";
  className?: string;
}

export function SpeakingModelSentenceItem({
  section,
  isActiveAudio: controlledIsActive,
  onToggleAudio,
  showPronunciationGuide = true,
  headerRight,
  variant = "default",
  className,
}: SpeakingModelSentenceItemProps) {
  const [internalActive, setInternalActive] = useState(false);

  const isAudioActive =
    controlledIsActive !== undefined ? controlledIsActive : internalActive;
  const handleToggle =
    onToggleAudio ?? (() => setInternalActive((prev) => !prev));

  // Loại bỏ hậu tố trong ngoặc tiếng Anh như (Intro), (Subject), (Object)...
  const displayLabel = section.label
    ? section.label.replace(/\s*\([a-zA-Z\s/]+\)$/, "").trim()
    : "";

  return (
    <div
      className={cn(
        "p-4 rounded-xl border space-y-2.5 transition-colors",
        variant === "success"
          ? "border-emerald-500/30 bg-emerald-500/10 hover:border-emerald-500/40"
          : variant === "muted"
          ? "border-border/70 bg-muted/30 hover:border-border"
          : "border-border/60 bg-muted/20 hover:border-border",
        className
      )}
    >
      {/* Tiêu đề bước + Nút nghe + Action phụ */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "font-bold text-xs sm:text-sm uppercase tracking-wider",
            variant === "success"
              ? "text-emerald-800 dark:text-emerald-300"
              : "text-foreground"
          )}
        >
          {displayLabel || section.label}
        </span>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            size="xs"
            variant="ghost"
            onClick={handleToggle}
            className={cn(
              "rounded-lg gap-1.5 text-xs font-semibold h-7 px-2.5 cursor-pointer transition-all",
              isAudioActive
                ? variant === "success"
                  ? "text-emerald-800 bg-emerald-500/20 font-bold border border-emerald-500/30 shadow-2xs"
                  : "text-primary bg-primary/15 font-bold border border-primary/30 shadow-2xs"
                : variant === "success"
                ? "text-emerald-800/80 dark:text-emerald-300/80 hover:text-emerald-950 dark:hover:text-emerald-100 hover:bg-emerald-500/15"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Volume2 className="size-3.5" />
            <span>{isAudioActive ? "Đang nghe" : "Nghe phát âm"}</span>
          </Button>

          {headerRight}
        </div>
      </div>

      {/* CÂU TIẾNG ANH: Thể hiện trọng âm tự nhiên qua font-weight */}
      <div
        className={cn(
          "text-base sm:text-lg leading-relaxed",
          variant === "success"
            ? "text-emerald-950 dark:text-emerald-100 font-semibold"
            : "text-foreground font-medium"
        )}
      >
        {showPronunciationGuide && section.stressedWords?.length ? (
          renderSentenceWithStress(section.english, section.stressedWords)
        ) : (
          <span>{section.english}</span>
        )}
      </div>

      {/* Trình phát Audio có thanh tua vị trí (Scrubber) cho từng câu */}
      {isAudioActive && (
        <div className="pt-1 pb-0.5 animate-in fade-in slide-in-from-top-1 duration-150">
          <AudioPlayer
            src={section.audioUrl || null}
            text={section.english}
            variant="inline"
            autoPlay
            showSpeedControl
            onClose={handleToggle}
          />
        </div>
      )}

      {/* DÒNG PHIÊN ÂM IPA & CÁC ĐIỂM NỐI TỪ */}
      {showPronunciationGuide &&
        (section.ipa ||
          (section.phoneticTags && section.phoneticTags.length > 0)) && (
          <div
            className={cn(
              "space-y-2 pt-1 border-t",
              variant === "success"
                ? "border-emerald-500/20"
                : "border-border/40"
            )}
          >
            {section.ipa && (
              <p
                className={cn(
                  "font-mono text-xs sm:text-sm font-medium tracking-wide",
                  variant === "success"
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-primary/90"
                )}
              >
                {section.ipa}
              </p>
            )}

            {section.phoneticTags && section.phoneticTags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {section.phoneticTags.map((tag, tIdx) => (
                  <span
                    key={tIdx}
                    title={tag.note}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-background border border-border/70 text-xs text-foreground font-medium shadow-2xs"
                  >
                    <span className="size-1.5 rounded-full bg-primary shrink-0" />
                    <span>{tag.label}</span>
                    <span className="text-[11px] text-muted-foreground/80 font-normal hidden sm:inline">
                      ({tag.note})
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

      {/* BẢN DỊCH TIẾNG VIỆT */}
      {section.vietnamese && (
        <p
          className={cn(
            "text-xs sm:text-sm italic leading-relaxed pt-0.5",
            variant === "success"
              ? "text-emerald-800/90 dark:text-emerald-300/90"
              : "text-muted-foreground"
          )}
        >
          {section.vietnamese}
        </p>
      )}
    </div>
  );
}
