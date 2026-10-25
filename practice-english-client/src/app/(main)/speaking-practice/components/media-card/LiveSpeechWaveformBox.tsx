"use client";

import React from "react";
import { Radio } from "lucide-react";

interface LiveSpeechWaveformBoxProps {
  liveText: string;
  committedText: string;
  interimText: string;
}

const WAVE_BAR_HEIGHTS = [35, 75, 45, 95, 60, 100, 40, 80, 55, 90, 70, 35];

export function LiveSpeechWaveformBox({
  liveText,
  committedText,
  interimText,
}: LiveSpeechWaveformBoxProps) {
  return (
    <div className="p-3 bg-muted/40 rounded-xl border border-primary/30 space-y-2 animate-in fade-in duration-200">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs text-rose-500 font-semibold animate-pulse">
          <span className="size-2 rounded-full bg-rose-500" /> Đang thu âm & gõ chữ trực tiếp...
        </span>

        {/* Hoạt ảnh sóng âm micro chuyển động trực tiếp */}
        <div className="flex items-center gap-0.5 sm:gap-1 h-3.5 pr-1" title="Đang ghi nhận sóng âm micro">
          {WAVE_BAR_HEIGHTS.map((h, i) => (
            <span
              key={i}
              className="w-0.5 sm:w-1 bg-rose-500 rounded-full animate-pulse"
              style={{
                height: `${h}%`,
                animationDuration: `${0.35 + (i % 4) * 0.15}s`,
                animationDelay: `${(i % 3) * 0.1}s`,
              }}
            />
          ))}
        </div>
      </div>

      <div className="text-xs sm:text-sm leading-relaxed min-h-[48px]">
        {liveText ? (
          <div>
            {committedText && (
              <span className="text-foreground font-medium">
                {committedText}
              </span>
            )}
            {interimText && (
              <span className="text-emerald-600 dark:text-emerald-400 font-medium ml-1">
                {interimText}
              </span>
            )}
            <span className="inline-block w-1.5 h-3.5 bg-emerald-500 ml-1 animate-pulse align-middle" />
          </div>
        ) : (
          <span className="text-muted-foreground italic flex items-center gap-1.5">
            <Radio className="size-3.5 text-emerald-500 animate-pulse" /> Hãy nói vào micro, chữ sẽ tự động gõ ra theo giọng bạn...
          </span>
        )}
      </div>
    </div>
  );
}
