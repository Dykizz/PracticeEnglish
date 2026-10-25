"use client";

import{ useState, useMemo, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  Mic,
  Square,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AudioPlayer } from "@/components/common/AudioPlayer";
import { useSpeakingTimer } from "@/hooks/useSpeakingTimer";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import { useLiveSpeechRecognition } from "@/hooks/useLiveSpeechRecognition";
import { SpeakingPracticeDetailDto } from "@/types/speaking-practice";
import { playCountdownBeep } from "@/lib/audio-utils";
import { PrepCountdownBanner } from "./PrepCountdownBanner";
import { LiveSpeechWaveformBox } from "./LiveSpeechWaveformBox";
import { RecordedSpeechResultBox } from "./RecordedSpeechResultBox";

export interface SpeakingPracticeMediaCardProps {
  practice: SpeakingPracticeDetailDto;
  onEvaluateSpeech?: (audioBlob: Blob) => void;
  isEvaluatingSpeech?: boolean;
}

export function SpeakingPracticeMediaCard({
  practice,
  onEvaluateSpeech,
  isEvaluatingSpeech = false,
}: SpeakingPracticeMediaCardProps) {
  const [showFullAudioPlayer, setShowFullAudioPlayer] = useState(false);

  // Hook thu âm audio
  const {
    isRecording,
    recordedAudioUrl,
    recordedAudioBlob,
    startRecording,
    stopRecording,
    clearRecording,
  } = useAudioRecorder();

  // Nhận diện giọng nói và gõ chữ trực tiếp theo thời gian thực
  const {
    isListening: isLiveListening,
    liveText,
    committedText: liveCommittedText,
    interimText: liveInterimText,
    startLive,
    stopLive,
    clearLiveText,
  } = useLiveSpeechRecognition();

  // Đếm ngược 3 giây chuẩn bị trước khi bắt đầu thu âm
  const [prepCountdown, setPrepCountdown] = useState<number | null>(null);
  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);

  const cancelCountdown = useCallback(() => {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setPrepCountdown(null);
  }, []);

  useEffect(() => {
    return () => {
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
      }
    };
  }, []);

  const startCountdownAndRecord = useCallback(() => {
    cancelCountdown();
    clearLiveText();
    clearRecording();
    setPrepCountdown(3);
    playCountdownBeep(480, 0.1);

    let count = 3;
    countdownTimerRef.current = setInterval(() => {
      count -= 1;
      if (count > 0) {
        setPrepCountdown(count);
        playCountdownBeep(480, 0.1);
      } else {
        cancelCountdown();
        playCountdownBeep(880, 0.25);
        startRecording();
      }
    }, 1000);
  }, [cancelCountdown, clearLiveText, clearRecording, startRecording]);

  // Bộ đếm thời gian chuẩn bị & thời gian nói (đồng bộ với trình thu âm)
  const {
    timerPhase,
    timeLeft,
    isTimerRunning,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
  } = useSpeakingTimer({
    prepDuration: practice.prepTimeTotal ?? 45,
    speakDuration: practice.speakTimeTotal ?? 30,
    onStartSpeakPhase: () => {
      startCountdownAndRecord();
    },
    onEndSpeakPhase: () => {
      cancelCountdown();
      stopRecording();
    },
  });

  // Đồng bộ trạng thái nhận diện giọng nói theo trạng thái thu âm
  useEffect(() => {
    if (isRecording && !isLiveListening) {
      startLive();
    } else if (!isRecording && isLiveListening) {
      stopLive();
    }
  }, [isRecording, isLiveListening, startLive, stopLive]);

  const handleToggleRecording = useCallback(() => {
    if (prepCountdown !== null) {
      cancelCountdown();
    } else if (!isRecording) {
      startCountdownAndRecord();
    } else {
      stopRecording();
    }
  }, [cancelCountdown, isRecording, prepCountdown, startCountdownAndRecord, stopRecording]);

  const handleClearAll = useCallback(() => {
    cancelCountdown();
    clearLiveText();
    clearRecording();
  }, [cancelCountdown, clearLiveText, clearRecording]);

  const fullScript = useMemo(() => {
    return (
      practice.modelAnswer?.sections?.map((s) => s.english).join(" ") || ""
    );
  }, [practice]);

  const fullAudioUrl = practice.modelAnswer?.fullAudioUrl;

  return (
    <Card className="rounded-2xl border-border/70 shadow-xs p-4 sm:p-5 bg-card space-y-3.5">
      {/* Tiêu đề & Bộ đếm thời gian chuẩn bị / nói */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-foreground">
          Tranh đề bài
        </span>

        <div className="flex items-center gap-2">
          {timerPhase !== "idle" && (
            <span className="text-sm font-mono font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-md animate-pulse">
              {timeLeft}s {timerPhase === "prep" ? "chuẩn bị" : "nói"}
            </span>
          )}
          {timerPhase === "idle" ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => startTimer("prep")}
              className="rounded-xl text-sm font-semibold cursor-pointer h-9 px-3.5 hover:bg-muted"
            >
              {practice.prepTimeTotal ?? 45}s Chuẩn bị
            </Button>
          ) : isTimerRunning ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={pauseTimer}
              className="rounded-xl size-9 p-0 cursor-pointer"
              title="Tạm dừng"
            >
              <Pause className="size-4" />
            </Button>
          ) : (
            <Button
              size="sm"
              variant="ghost"
              onClick={resumeTimer}
              className="rounded-xl size-9 p-0 cursor-pointer text-primary"
              title="Tiếp tục"
            >
              <Play className="size-4 fill-current" />
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={resetTimer}
            className="rounded-xl size-9 p-0 cursor-pointer text-muted-foreground"
            title="Đặt lại"
          >
            <RotateCcw className="size-4" />
          </Button>
        </div>
      </div>

      {/* Khung hiển thị tranh đề bài */}
      <div className="relative w-full aspect-16/10 rounded-xl overflow-hidden bg-muted/20 border border-border/60 shadow-2xs">
        <Image
          src={practice.imageUrl}
          alt={practice.title || "TOEIC Speaking Picture"}
          fill
          priority
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px"
        />
      </div>

      {/* Các nút thao tác chính: Nghe bài mẫu & Bắt đầu/Dừng thu âm */}
      <div className="pt-1 flex items-center justify-between gap-2">
        <Button
          size="sm"
          variant={showFullAudioPlayer ? "default" : "ghost"}
          onClick={() => setShowFullAudioPlayer(!showFullAudioPlayer)}
          className="text-xs sm:text-sm gap-1.5 rounded-xl h-9 px-3 cursor-pointer"
        >
          <Volume2 className="size-4" />
          <span>
            {showFullAudioPlayer
              ? "Ẩn bài mẫu"
              : `Nghe bài mẫu (${practice.speakTimeTotal ?? 30}s)`}
          </span>
        </Button>

        {prepCountdown !== null ? (
          <Button
            size="sm"
            variant="outline"
            onClick={handleToggleRecording}
            className="text-xs sm:text-sm font-semibold gap-2 rounded-xl h-9 px-4 border-amber-500/50 bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 cursor-pointer shadow-xs animate-pulse"
          >
            <span className="size-2 rounded-full bg-amber-500 animate-ping" />
            <span>Chuẩn bị: {prepCountdown}s (Hủy)</span>
          </Button>
        ) : !isRecording ? (
          <Button
            size="sm"
            variant="default"
            onClick={handleToggleRecording}
            className="text-xs sm:text-sm font-semibold gap-1.5 rounded-xl h-9 px-4 bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer shadow-xs transition-all"
          >
            <Mic className="size-4 text-primary-foreground" />
            <span>Bắt đầu thu âm</span>
          </Button>
        ) : (
          <Button
            size="sm"
            variant="destructive"
            onClick={handleToggleRecording}
            className="text-xs sm:text-sm font-semibold gap-1.5 rounded-xl h-9 px-4 animate-pulse cursor-pointer shadow-xs"
          >
            <Square className="size-4 fill-current" />
            <span>Dừng thu</span>
          </Button>
        )}
      </div>

      {/* Banner đếm ngược 3 giây chuẩn bị */}
      {prepCountdown !== null && (
        <PrepCountdownBanner
          countdown={prepCountdown}
          onCancel={cancelCountdown}
        />
      )}

      {/* Trình phát bài mẫu hoàn chỉnh (Ẩn/Hiện) */}
      {showFullAudioPlayer && (
        <div className="pt-1 animate-in fade-in slide-in-from-top-2 duration-200">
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

      {/* Khối hiển thị khi đang thu âm (Sóng âm & Gõ chữ realtime) */}
      {isRecording && (
        <LiveSpeechWaveformBox
          liveText={liveText}
          committedText={liveCommittedText}
          interimText={liveInterimText}
        />
      )}

      {/* Khối hiển thị kết quả sau khi thu âm (Bản thu & Lời thoại) */}
      {!isRecording && (recordedAudioUrl || liveText) && (
        <RecordedSpeechResultBox
          recordedAudioUrl={recordedAudioUrl}
          recordedAudioBlob={recordedAudioBlob}
          liveText={liveText}
          onClearAll={handleClearAll}
          onEvaluateSpeech={onEvaluateSpeech}
          isEvaluatingSpeech={isEvaluatingSpeech}
        />
      )}
    </Card>
  );
}
