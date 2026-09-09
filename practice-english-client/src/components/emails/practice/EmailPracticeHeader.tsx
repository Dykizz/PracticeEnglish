"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Mail,
  User,
  Send,
  ListOrdered,
  HelpCircle,
} from "lucide-react";
import { EmailPracticeDetailDto } from "@/types/email-practice";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface EmailPracticeHeaderProps {
  email: EmailPracticeDetailDto;
  currentIndex: number;
  completedCount: number;
  onSelectSentence: (index: number) => void;
}

export function EmailPracticeHeader({
  email,
  currentIndex,
  completedCount,
  onSelectSentence,
}: EmailPracticeHeaderProps) {
  const [showPrompt, setShowPrompt] = useState(false);

  const percent =
    email.totalSentences > 0
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round((completedCount / email.totalSentences) * 100),
          ),
        )
      : 0;

  return (
    <div className="space-y-3.5 border-b border-border/70 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-3">
          <Button
            render={<Link href={`/emails/${email.id}`} />}
            variant="ghost"
            size="sm"
            className="gap-2 text-muted-foreground hover:text-foreground -ml-2 rounded-xl"
          >
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">Chi tiết email</span>
          </Button>

          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-foreground line-clamp-1 max-w-xs sm:max-w-md">
              {email.title}
            </h2>

            <button
              onClick={() => setShowPrompt(!showPrompt)}
              className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer border border-border/50"
              title="Xem thư đến và các chỉ dẫn phản hồi"
            >
              <HelpCircle className="size-3.5 text-primary" />
              <span className="hidden md:inline font-medium">Ngữ cảnh thư</span>
              {showPrompt ? (
                <ChevronUp className="size-3" />
              ) : (
                <ChevronDown className="size-3" />
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 text-sm font-semibold">
          <span className="text-muted-foreground">
            Câu <span className="text-foreground">{currentIndex}</span>/
            {email.totalSentences}
          </span>
          <span className="inline-flex items-center gap-1 text-primary bg-primary/10 px-2.5 py-1 rounded-lg text-xs font-bold">
            <CheckCircle2 className="size-3.5" />
            {percent}%
          </span>
        </div>
      </div>

      {/* Khối hiển thị ngữ cảnh email chi tiết (khi mở rộng) */}
      {showPrompt && (
        <div className="rounded-2xl bg-muted/30 border border-border/60 p-4 sm:p-5 space-y-3.5 animate-in fade-in-50 duration-200 shadow-2xs">
          <div className="flex items-center justify-between border-b border-border/40 pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
              <Mail className="size-3.5" />
              Ngữ cảnh email & Yêu cầu bài tập
            </span>
            <button
              onClick={() => setShowPrompt(false)}
              className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Thu gọn
            </button>
          </div>

          {/* Siêu dữ liệu email */}
          <div className="flex flex-wrap gap-y-1.5 gap-x-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <User className="size-3.5" />
              <span className="font-semibold text-foreground">Từ:</span>
              <span>{email.sender}</span>
            </div>
            <div className="flex items-center gap-1">
              <Send className="size-3.5" />
              <span className="font-semibold text-foreground">Đến:</span>
              <span>{email.recipient}</span>
            </div>
            <div className="flex items-center gap-1">
              <Mail className="size-3.5 text-primary" />
              <span className="font-semibold text-foreground">Chủ đề:</span>
              <span className="font-medium text-foreground">{email.subject}</span>
            </div>
          </div>

          {/* Thư đến */}
          <div className="rounded-xl bg-background/70 p-3.5 border border-border/40 space-y-2 text-xs sm:text-sm text-foreground leading-relaxed italic" style={{ tabSize: 4 }}>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground not-italic block">
              Nội dung thư nhận được:
            </span>
            {email.incomingEmail
              .split(/\r?\n\s*\r?\n/)
              .filter(Boolean)
              .map((para, idx) => (
                <p key={idx} className="whitespace-pre-wrap">
                  {para}
                </p>
              ))}
          </div>

          {/* Chỉ dẫn phản hồi */}
          {email.directions && email.directions.length > 0 && (
            <div className="rounded-xl bg-primary/5 p-3 border border-primary/20 space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary flex items-center gap-1">
                <ListOrdered className="size-3" />
                Yêu cầu cần phản hồi (Directions):
              </span>
              <ul className="space-y-1 text-xs text-foreground/90 list-disc list-inside">
                {email.directions.map((dir, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {dir}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <Progress value={percent} className="h-2 rounded-full" />

      {/* Thanh chọn câu tương tác */}
      <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-1 [scrollbar-width:none]">
        {Array.from({ length: email.totalSentences }).map((_, i) => {
          const sIndex = i + 1;
          const isCurrent = sIndex === currentIndex;
          const isDone = sIndex <= completedCount;
          // Chỉ được phép chọn những câu đã làm HOẶC câu tiếp theo liền kề
          const isAllowed = sIndex <= completedCount + 1;

          return (
            <button
              key={sIndex}
              disabled={!isAllowed}
              onClick={() => isAllowed && onSelectSentence(sIndex)}
              title={
                !isAllowed
                  ? `Hoàn thành câu ${completedCount + 1} để mở khóa câu này`
                  : isDone
                  ? `Xem lại câu ${sIndex}`
                  : `Làm câu ${sIndex}`
              }
              className={`size-7 rounded-lg text-xs font-bold shrink-0 transition-all ${
                isCurrent
                  ? "bg-primary text-primary-foreground shadow-xs ring-2 ring-primary/30 cursor-pointer"
                  : isDone
                  ? "bg-primary/15 text-primary hover:bg-primary/25 cursor-pointer"
                  : isAllowed
                  ? "bg-muted text-foreground hover:bg-muted/80 cursor-pointer border border-border/60"
                  : "bg-muted/30 text-muted-foreground/40 cursor-not-allowed border border-dashed border-border/40"
              }`}
            >
              {sIndex}
            </button>
          );
        })}
      </div>
    </div>
  );
}
