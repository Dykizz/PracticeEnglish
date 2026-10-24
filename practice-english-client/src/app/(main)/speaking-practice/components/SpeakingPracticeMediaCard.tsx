"use client";

import { useState } from "react";
import Image from "next/image";
import { Play, Pause, RotateCcw, Volume2, Mic, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AudioPlayer } from "@/components/common/AudioPlayer";
import { SpeakingTimerPhase } from "@/hooks/useSpeakingTimer";

interface SpeakingPracticeMediaCardProps {
  imageUrl: string;
  imageAlt?: string;
  fullScript: string;
  fullAudioUrl?: string;
  timerPhase: SpeakingTimerPhase;
  timeLeft: number;
  isTimerRunning: boolean;
  onStartTimer: (phase?: SpeakingTimerPhase) => void;
  onPauseTimer: () => void;
  onResumeTimer: () => void;
  onResetTimer: () => void;
  isRecording: boolean;
  recordedAudioUrl: string | null;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onClearRecording: () => void;
}

export function SpeakingPracticeMediaCard({
  imageUrl,
  imageAlt = "TOEIC Speaking Picture",
  fullScript,
  fullAudioUrl,
  timerPhase,
  timeLeft,
  isTimerRunning,
  onStartTimer,
  onPauseTimer,
  onResumeTimer,
  onResetTimer,
  isRecording,
  recordedAudioUrl,
  onStartRecording,
  onStopRecording,
  onClearRecording,
}: SpeakingPracticeMediaCardProps) {
  const [showFullAudioPlayer, setShowFullAudioPlayer] = useState(false);

  return (
    <Card className="rounded-2xl border-border/70 shadow-xs p-4 sm:p-5 bg-card space-y-3.5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-foreground">
          Tranh đề bài
        </span>

        <div className="flex items-center gap-2">
          {timerPhase !== "idle" && (
            <span className="text-sm font-mono font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-md">
              {timeLeft}s {timerPhase === "prep" ? "chuẩn bị" : "nói"}
            </span>
          )}
          {timerPhase === "idle" ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onStartTimer("prep")}
              className="rounded-xl text-sm font-semibold cursor-pointer h-9 px-3.5"
            >
              45s Chuẩn bị
            </Button>
          ) : isTimerRunning ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={onPauseTimer}
              className="rounded-xl size-9 p-0 cursor-pointer"
              title="Tạm dừng"
            >
              <Pause className="size-4" />
            </Button>
          ) : (
            <Button
              size="sm"
              variant="ghost"
              onClick={onResumeTimer}
              className="rounded-xl size-9 p-0 cursor-pointer text-primary"
              title="Tiếp tục"
            >
              <Play className="size-4 fill-current" />
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={onResetTimer}
            className="rounded-xl size-9 p-0 cursor-pointer text-muted-foreground"
            title="Đặt lại"
          >
            <RotateCcw className="size-4" />
          </Button>
        </div>
      </div>

      <div className="relative w-full aspect-16/10 rounded-xl overflow-hidden bg-muted/20 border border-border/60 shadow-2xs">
        <Image
          src={imageUrl}
          alt={imageAlt}
          fill
          priority
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px"
        />
      </div>

      <div className="pt-2 border-t border-border/50 flex items-center justify-between gap-2">
        <Button
          size="sm"
          variant={showFullAudioPlayer ? "default" : "ghost"}
          onClick={() => setShowFullAudioPlayer(!showFullAudioPlayer)}
          className="text-sm gap-1.5 rounded-xl h-9 px-3 cursor-pointer"
        >
          <Volume2 className="size-4" />
          <span>{showFullAudioPlayer ? "Ẩn player toàn bài" : "Nghe toàn bài (30s)"}</span>
        </Button>

        {!isRecording ? (
          <Button
            size="sm"
            variant="outline"
            onClick={onStartRecording}
            className="text-sm text-muted-foreground hover:text-foreground gap-1.5 rounded-xl h-9 px-3 cursor-pointer"
          >
            <Mic className="size-4 text-rose-500" />
            <span>Thu âm thử</span>
          </Button>
        ) : (
          <Button
            size="sm"
            variant="destructive"
            onClick={onStopRecording}
            className="text-sm gap-1.5 rounded-xl animate-pulse h-9 px-3 cursor-pointer"
          >
            <Square className="size-4 fill-current" />
            <span>Dừng thu</span>
          </Button>
        )}
      </div>

      {showFullAudioPlayer && (
        <div className="pt-2 border-t border-border/50 animate-in fade-in slide-in-from-top-2 duration-200">
          <AudioPlayer
            src={fullAudioUrl || null}
            text={fullScript}
            variant="full"
            autoPlay
            showSpeedControl
            onClose={() => setShowFullAudioPlayer(false)}
          />
        </div>
      )}

      {recordedAudioUrl && (
        <div className="pt-2 border-t border-border/50 space-y-2 animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <Mic className="size-3.5 text-rose-500" /> Bản thu của bạn
            </span>
            <Button
              size="xs"
              variant="ghost"
              onClick={onClearRecording}
              className="text-xs text-muted-foreground hover:text-foreground h-6 px-2 cursor-pointer"
            >
              Xóa
            </Button>
          </div>
          <AudioPlayer
            src={recordedAudioUrl}
            variant="inline"
            showSpeedControl
            title="Bản thu âm của bạn"
          />
        </div>
      )}
    </Card>
  );
}
