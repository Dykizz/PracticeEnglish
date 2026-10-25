"use client";

import { Button } from "@/components/ui/button";

interface PrepCountdownBannerProps {
  countdown: number;
  onCancel: () => void;
}

export function PrepCountdownBanner({
  countdown,
  onCancel,
}: PrepCountdownBannerProps) {
  return (
    <div className="p-3.5 sm:p-4 bg-amber-500/10 rounded-2xl border border-amber-500/30 flex items-center justify-between animate-in zoom-in-95 duration-150">
      <div className="flex items-center gap-3">
        <div className="size-9 sm:size-10 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold text-lg font-mono animate-bounce shadow-sm shrink-0">
          {countdown}
        </div>
        <div>
          <p className="text-sm font-bold text-foreground">
            Chuẩn bị nói trong {countdown} giây...
          </p>
          <p className="text-xs text-muted-foreground">
            Hít sâu một hơi và sẵn sàng nói khi có tiếng Beep!
          </p>
        </div>
      </div>
      <Button
        size="xs"
        variant="ghost"
        onClick={onCancel}
        className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
      >
        Hủy
      </Button>
    </div>
  );
}
