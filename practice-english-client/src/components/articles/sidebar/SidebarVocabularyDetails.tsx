"use client";

import React, { useState, useRef, useEffect } from "react";
import { Volume2, Lightbulb, Bookmark } from "lucide-react";
import { VocabularyItem } from "@/types/vocabulary";
import { speakWord, stopSpeech } from "@/lib/speech";
import { SaveToDeckModal } from "@/components/decks/dialogs/SaveToDeckModal";
import { cn } from "@/lib/utils";

interface SidebarVocabularyDetailsProps {
  item: VocabularyItem;
  hideSaveToDeck?: boolean;
}

// Biến singleton đảm bảo không phát đè 2 audio câu ví dụ cùng lúc khi chuyển thẻ
let activeExampleAudio: HTMLAudioElement | null = null;

export function SidebarVocabularyDetails({
  item,
  hideSaveToDeck = false,
}: SidebarVocabularyDetailsProps) {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const exampleText = (item.example || "").trim();
  const exampleViText = (item.exampleVi || "").trim();

  const audioUrl = item.exampleAudioUrl || item.audioUrl;

  useEffect(() => {
    return () => {
      if (activeExampleAudio === audioRef.current) {
        activeExampleAudio = null;
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      stopSpeech();
    };
  }, []);

  const handlePlayAudio = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (isPlayingAudio) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      if (activeExampleAudio === audioRef.current) {
        activeExampleAudio = null;
      }
      stopSpeech();
      setIsPlayingAudio(false);
      return;
    }

    // Dừng âm thanh đang phát ở thẻ khác nếu có
    if (activeExampleAudio) {
      activeExampleAudio.pause();
      activeExampleAudio.currentTime = 0;
      activeExampleAudio = null;
    }
    stopSpeech();

    if (audioUrl) {
      if (!audioRef.current) {
        audioRef.current = new Audio(audioUrl);
      } else {
        audioRef.current.src = audioUrl;
      }
      activeExampleAudio = audioRef.current;
      audioRef.current.onended = () => {
        setIsPlayingAudio(false);
        activeExampleAudio = null;
      };
      audioRef.current.onerror = () => {
        setIsPlayingAudio(false);
        activeExampleAudio = null;
      };
      audioRef.current
        .play()
        .then(() => setIsPlayingAudio(true))
        .catch(() => {
          setIsPlayingAudio(false);
          activeExampleAudio = null;
        });
    } else if (exampleText) {
      setIsPlayingAudio(true);
      speakWord(exampleText).finally(() => {
        setIsPlayingAudio(false);
      });
    }
  };

  return (
    <div
      className="mt-2 space-y-2 pt-1 text-xs animate-in fade-in-0 slide-in-from-top-1 duration-200"
      onClick={(e) => e.stopPropagation()}
    >
      {exampleText && (
        <div className="p-2.5 rounded-xl bg-muted/40 border border-border/60 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1.5">
              <span>Ví dụ:</span>
              {audioUrl && (
                <span
                  className="size-1.5 rounded-full bg-emerald-500 inline-block"
                  title="Có audio AI Kokoro"
                />
              )}
            </span>
            <button
              type="button"
              onClick={handlePlayAudio}
              title={isPlayingAudio ? "Dừng phát" : "Phát âm câu ví dụ"}
              className={cn(
                "size-6 rounded-md flex items-center justify-center transition-all cursor-pointer shrink-0",
                isPlayingAudio
                  ? "bg-primary text-primary-foreground scale-105"
                  : "bg-muted/80 hover:bg-primary/15 hover:text-primary text-muted-foreground"
              )}
            >
              <Volume2
                className={cn("size-3", isPlayingAudio && "animate-pulse")}
              />
            </button>
          </div>
          <div className="text-foreground/90 italic leading-relaxed text-xs">
            &quot;{exampleText}&quot;
          </div>
          {exampleViText && (
            <div className="text-muted-foreground text-[11px] leading-relaxed">
              {exampleViText}
            </div>
          )}
        </div>
      )}

      {item.collocations && item.collocations.length > 0 && (
        <div className="space-y-1">
          <div className="text-[10px] uppercase font-bold text-muted-foreground">
            Cụm từ hay dùng (Collocations):
          </div>
          <div className="flex flex-wrap gap-1">
            {item.collocations.map((coll, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground text-[11px] font-medium"
              >
                {coll}
              </span>
            ))}
          </div>
        </div>
      )}

      {item.mnemonic && (
        <div className="flex items-start gap-2 p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-900 dark:text-amber-200">
          <Lightbulb className="size-3.5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
          <div>
            <div className="font-bold text-[11px] text-amber-700 dark:text-amber-300">
              Mẹo ghi nhớ:
            </div>
            <div className="text-[11px] leading-relaxed">
              {item.mnemonic}
            </div>
          </div>
        </div>
      )}

      {!hideSaveToDeck && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsSaveModalOpen(true);
            }}
            className={cn(
              "w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg border text-xs font-medium transition-all cursor-pointer",
              isSaved
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold"
                : "border-border/80 bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground hover:border-amber-500/40 hover:text-amber-600 dark:hover:text-amber-400"
            )}
          >
            <Bookmark className={cn("size-3.5", isSaved ? "fill-emerald-500 text-emerald-600 dark:text-emerald-400" : "text-amber-500")} />
            <span>{isSaved ? "Đã lưu vào Bộ thẻ SRS" : "Lưu vào Bộ thẻ SRS"}</span>
          </button>

          {isSaveModalOpen && (
            <SaveToDeckModal
              isOpen={isSaveModalOpen}
              onClose={() => setIsSaveModalOpen(false)}
              vocabulary={item}
              onSuccess={() => setIsSaved(true)}
            />
          )}
        </>
      )}
    </div>
  );
}

