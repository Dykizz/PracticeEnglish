"use client";

import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Pause,
  Play,
  Repeat,
  RotateCcw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ToeicTranscriptSentenceDto } from "@/types/toeic-dto";
import { extractDictationTargetText } from "../utils/dictation-diff";
import { SentenceMatchingMask } from "@/components/practice/sentence-practice/SentenceMatchingMask";

interface DictationPlayerCardProps {
  sentences: ToeicTranscriptSentenceDto[];
  activeSentence: ToeicTranscriptSentenceDto;
  activeSentenceIndex: number;
  completedSet: Set<string>;
  audioUrl?: string | null;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  playbackRate: number;
  onChangePlaybackRate: (rate: number) => void;
  isLooping: boolean;
  onToggleLoop: () => void;
  segmentProgress: number;
  userInput: string;
  onChangeUserInput: (value: string) => void;
  showAnswer: boolean;
  onToggleAnswer: () => void;
  onSelectSentence: (sentence: ToeicTranscriptSentenceDto) => void;
  onPlayFromStart: () => void;
  onTogglePlay: () => void;
  onMarkComplete: (finalText: string) => void;
  onPrevSentence: () => void;
  onNextSentence: () => void;
  hasPrev: boolean;
  hasNext: boolean;
}

const SPEED_OPTIONS = [0.75, 0.9, 1, 1.25] as const;

const SENTENCE_PILL_BASE_CLASS =
  "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0";
const SENTENCE_PILL_STYLES = {
  current: "bg-primary text-primary-foreground border-primary shadow-2xs",
  done: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  idle: "bg-muted/40 text-muted-foreground border-border/60 hover:text-foreground",
} as const;

function getSentencePillStatus(isCurrent: boolean, isDone: boolean) {
  if (isCurrent) return "current";
  if (isDone) return "done";
  return "idle";
}

export function DictationPlayerCard({
  sentences,
  activeSentence,
  activeSentenceIndex,
  completedSet,
  audioUrl,
  audioRef,
  isPlaying,
  setIsPlaying,
  playbackRate,
  onChangePlaybackRate,
  isLooping,
  onToggleLoop,
  segmentProgress,
  userInput,
  onChangeUserInput,
  showAnswer,
  onToggleAnswer,
  onSelectSentence,
  onPlayFromStart,
  onTogglePlay,
  onMarkComplete,
  onPrevSentence,
  onNextSentence,
  hasPrev,
  hasNext,
}: DictationPlayerCardProps) {
  const hasTimestamps =
    activeSentence.startSeconds != null &&
    activeSentence.endSeconds != null &&
    activeSentence.endSeconds > activeSentence.startSeconds;

  const isCompleted = completedSet.has(activeSentence.id);
  const targetSentence = extractDictationTargetText(activeSentence.englishText);

  return (
    <div className="bg-card border border-border/70 rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 shadow-xs space-y-3.5 sm:space-y-5">
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          preload="auto"
          onEnded={() => setIsPlaying(false)}
          className="hidden"
        />
      )}

      <div className="flex items-center justify-between gap-2 pb-3 sm:pb-4 border-b border-border/60">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
          <Badge
            variant="secondary"
            className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20 font-semibold px-2.5 py-0.5 rounded-full shrink-0"
          >
            Câu {activeSentenceIndex + 1} / {sentences.length}
          </Badge>

          {isCompleted && (
            <Badge
              variant="secondary"
              className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 gap-1 font-medium px-2 py-0.5 rounded-full shrink-0"
            >
              <CheckCircle2 className="size-3" />
              <span className="hidden sm:inline">Đã hoàn thành</span>
            </Badge>
          )}

          {activeSentence.speaker && (
            <span className="text-xs font-medium text-muted-foreground truncate">
              {activeSentence.speaker}
            </span>
          )}

          {hasTimestamps && (
            <span className="hidden sm:inline text-xs text-muted-foreground tabular-nums">
              • {activeSentence.startSeconds?.toFixed(1)}s –{" "}
              {activeSentence.endSeconds?.toFixed(1)}s
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Button
            type="button"
            variant={showAnswer ? "secondary" : "outline"}
            size="sm"
            onClick={onToggleAnswer}
            className="h-8 rounded-xl px-2.5 gap-1.5 text-xs font-medium cursor-pointer"
          >
            {showAnswer ? (
              <>
                <EyeOff className="size-3.5" />
                <span className="hidden sm:inline">Ẩn đáp án</span>
              </>
            ) : (
              <>
                <Eye className="size-3.5" />
                <span className="hidden sm:inline">Đáp án & dịch</span>
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled={!hasPrev}
            onClick={onPrevSentence}
            title="Câu trước"
            aria-label="Câu trước"
            className="size-8 rounded-xl cursor-pointer"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled={!hasNext}
            onClick={onNextSentence}
            title="Câu tiếp theo"
            aria-label="Câu tiếp theo"
            className="size-8 rounded-xl cursor-pointer"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      {sentences.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] pb-0.5 sm:flex-wrap">
          {sentences.map((s, idx) => {
            const done = completedSet.has(s.id);
            const current = s.id === activeSentence.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectSentence(s)}
                className={`${SENTENCE_PILL_BASE_CLASS} ${SENTENCE_PILL_STYLES[getSentencePillStatus(current, done)]}`}
              >
                <span>Câu {idx + 1}</span>
                {done && <CheckCircle2 className="size-3" />}
              </button>
            );
          })}
        </div>
      )}

      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              disabled={!audioUrl}
              onClick={onTogglePlay}
              className="h-10 sm:h-9 rounded-xl px-4 text-xs font-semibold gap-1.5 cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="size-3.5 fill-current" />
                  <span>Tạm dừng</span>
                </>
              ) : (
                <>
                  <Play className="size-3.5 fill-current" />
                  <span>Nghe câu này</span>
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={!audioUrl}
              onClick={onPlayFromStart}
              title="Nghe lại từ đầu câu"
              aria-label="Nghe lại từ đầu câu"
              className="size-10 sm:size-9 rounded-xl cursor-pointer"
            >
              <RotateCcw className="size-3.5" />
            </Button>

            <Button
              type="button"
              variant={isLooping ? "secondary" : "outline"}
              size="sm"
              onClick={onToggleLoop}
              className={cn(
                "h-10 sm:h-9 rounded-xl gap-1.5 text-xs font-medium cursor-pointer",
                isLooping &&
                  "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
              )}
            >
              <Repeat className="size-3.5" />
              <span>Lặp lại</span>
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden md:inline text-[11px] text-muted-foreground">
              <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border">
                Ctrl
              </kbd>{" "}
              +{" "}
              <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border">
                Space
              </kbd>{" "}
              phát/dừng
            </span>
            <div className="flex items-center gap-0.5 bg-muted/50 rounded-xl p-0.5 border border-border/60">
              {SPEED_OPTIONS.map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => onChangePlaybackRate(rate)}
                  className={cn(
                    "px-2 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer",
                    playbackRate === rate
                      ? "bg-background text-foreground font-semibold shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {rate}x
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
          <div
            className="h-full bg-emerald-500 transition-[width] duration-75"
            style={{ width: `${segmentProgress}%` }}
          />
        </div>
      </div>

      <SentenceMatchingMask
        key={activeSentence.id}
        mode="dictation"
        autoFocus={false}
        targetSentence={targetSentence}
        value={userInput}
        onChange={onChangeUserInput}
        onToggleAudio={onTogglePlay}
        onComplete={onMarkComplete}
        onNext={hasNext ? onNextSentence : undefined}
      />

      {(showAnswer || isCompleted) && (
        <div className="rounded-2xl bg-emerald-500/5 border border-emerald-500/20 p-4 space-y-1">
          <p className="text-sm font-semibold text-foreground leading-relaxed">
            {activeSentence.englishText}
          </p>
          {activeSentence.vietnameseText && (
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {activeSentence.vietnameseText}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
