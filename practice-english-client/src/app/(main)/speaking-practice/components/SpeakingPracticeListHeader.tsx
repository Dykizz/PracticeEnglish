"use client";

import { Mic, Clock, Sparkles, AudioLines } from "lucide-react";

export function SpeakingPracticeListHeader() {
  return (
    <div className="space-y-2 sm:space-y-4">
      <div className="space-y-1.5 sm:space-y-2">
        <h1 className="text-xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
          Luyện nói miêu tả tranh
        </h1>
        <p className="hidden sm:block text-muted-foreground text-sm sm:text-base leading-relaxed max-w-3xl">
          Rèn luyện phản xạ miêu tả hình ảnh trực quan với 45 giây chuẩn bị và 30 giây trả lời.
          Hệ thống cung cấp sườn bài mẫu 5 bước chuẩn mực, audio phát âm bản xứ và công nghệ AI chấm điểm, sửa lỗi phát âm chi tiết.
        </p>
      </div>

      <div className="hidden sm:flex flex-wrap items-center gap-2.5 pt-1">
        <div className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-card border border-border/70 text-foreground shadow-2xs">
          <Clock className="size-3.5 text-amber-500" />
          <span>45s Chuẩn bị ý tưởng</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-card border border-border/70 text-foreground shadow-2xs">
          <Mic className="size-3.5 text-rose-500" />
          <span>30s Thu âm trả lời</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-card border border-border/70 text-foreground shadow-2xs">
          <Sparkles className="size-3.5 text-primary" />
          <span>Sườn 5 bước chuẩn TOEIC</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-card border border-border/70 text-foreground shadow-2xs">
          <AudioLines className="size-3.5 text-emerald-500" />
          <span>AI Chấm điểm & Ngữ điệu</span>
        </div>
      </div>
    </div>
  );
}
