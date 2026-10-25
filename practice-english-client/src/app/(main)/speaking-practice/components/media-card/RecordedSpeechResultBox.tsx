"use client";

import React, { useState } from "react";
import {
  Mic,
  FileText,
  Zap,
  Copy,
  Check,
  Loader2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AudioPlayer } from "@/components/common/AudioPlayer";

interface RecordedSpeechResultBoxProps {
  recordedAudioUrl: string | null;
  recordedAudioBlob: Blob | null;
  liveText: string;
  onClearAll: () => void;
  onEvaluateSpeech?: (audioBlob: Blob) => void;
  isEvaluatingSpeech: boolean;
}

export function RecordedSpeechResultBox({
  recordedAudioUrl,
  recordedAudioBlob,
  liveText,
  onClearAll,
  onEvaluateSpeech,
  isEvaluatingSpeech,
}: RecordedSpeechResultBoxProps) {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = () => {
    if (!liveText) return;
    navigator.clipboard.writeText(liveText);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="space-y-3 pt-1 animate-in fade-in duration-200">
      {/* Trình phát bản thu âm của học viên */}
      {recordedAudioUrl && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <Mic className="size-3.5 text-rose-500" /> Bản thu âm của bạn
            </span>
            <Button
              size="xs"
              variant="ghost"
              onClick={onClearAll}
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

      {/* Khung hiển thị lời thoại nhận diện được */}
      {liveText && (
        <div className="p-3 bg-muted/40 rounded-xl border border-border/70 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <FileText className="size-3.5 text-primary" />
              <span className="text-xs font-bold text-foreground">Lời thoại:</span>
              <Badge
                variant="outline"
                className="text-[10px] h-5 px-1.5 font-semibold bg-primary/10 text-primary border-primary/25 gap-1"
              >
                <Zap className="size-2.5" /> Gõ trực tiếp (Realtime)
              </Badge>
            </div>

            <Button
              size="xs"
              variant="ghost"
              onClick={handleCopy}
              className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground gap-1 cursor-pointer font-semibold"
            >
              {isCopied ? (
                <Check className="size-3 text-emerald-500" />
              ) : (
                <Copy className="size-3" />
              )}
              <span>{isCopied ? "Đã chép" : "Chép lời thoại"}</span>
            </Button>
          </div>

          <p className="text-xs sm:text-sm text-foreground/90 font-medium leading-relaxed bg-background/80 p-2.5 rounded-lg border border-border/50 select-text">
            {liveText}
          </p>
        </div>
      )}

      {/* Nút bấm gửi AI chấm điểm bài nói */}
      {onEvaluateSpeech && (
        <Button
          size="sm"
          variant="default"
          disabled={isEvaluatingSpeech || !recordedAudioBlob}
          onClick={() => {
            if (recordedAudioBlob) {
              onEvaluateSpeech(recordedAudioBlob);
            }
          }}
          className="w-full rounded-xl text-xs sm:text-sm font-bold gap-2 h-10 bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer shadow-xs transition-all"
        >
          {isEvaluatingSpeech ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>AI đang phân tích & chấm điểm phát âm...</span>
            </>
          ) : (
            <>
              <Sparkles className="size-4 fill-primary-foreground/25" />
              <span>Chấm điểm bài nói bằng AI</span>
            </>
          )}
        </Button>
      )}
    </div>
  );
}
