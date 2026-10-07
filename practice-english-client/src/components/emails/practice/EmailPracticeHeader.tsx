"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Mail,
  HelpCircle,
} from "lucide-react";
import { EmailPracticeDetailDto } from "@/types/email-practice";
import { Button } from "@/components/ui/button";
import { EmailContextViewer } from "@/components/emails/EmailContextViewer";
import { SentenceProgressSelector } from "@/components/practice/SentenceProgressSelector";

interface EmailPracticeHeaderProps {
  email: EmailPracticeDetailDto;
  currentIndex: number;
  completedCount: number;
  onSelectSentence: (index: number) => void;
  isFullMode?: boolean;
}

export function EmailPracticeHeader({
  email,
  currentIndex,
  completedCount,
  onSelectSentence,
  isFullMode = false,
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
            <span className="hidden sm:inline">Trở về bài email</span>
          </Button>

          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-foreground line-clamp-1 max-w-xs sm:max-w-md">
              {email.title}
            </h2>

            <button
              onClick={() => setShowPrompt(!showPrompt)}
              className="inline-flex items-center gap-1.5 text-sm px-2.5 py-1 rounded-lg bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer border border-border/50"
              title="Xem thư đến và các chỉ dẫn phản hồi"
            >
              <HelpCircle className="size-4 text-primary" />
              <span className="hidden md:inline font-medium">Ngữ cảnh thư</span>
              {showPrompt ? (
                <ChevronUp className="size-3.5" />
              ) : (
                <ChevronDown className="size-3.5" />
              )}
            </button>
          </div>
        </div>

        {!isFullMode && (
          <div className="flex items-center gap-3 text-sm md:text-base font-semibold">
            <span className="text-muted-foreground">
              Câu <span className="text-foreground">{currentIndex}</span>/
              {email.totalSentences}
            </span>
            <span className="inline-flex items-center gap-1 text-primary bg-primary/10 px-2.5 py-1 rounded-lg text-sm font-bold">
              <CheckCircle2 className="size-4" />
              {percent}%
            </span>
          </div>
        )}
      </div>

      {showPrompt && (
        <div className="rounded-2xl bg-muted/30 border border-border/60 p-4 sm:p-5 space-y-3.5 animate-in fade-in-50 duration-200 shadow-2xs">
          <div className="flex items-center justify-between border-b border-border/40 pb-2">
            <span className="text-sm md:text-base font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
              <Mail className="size-4" />
              Ngữ cảnh email & Yêu cầu bài tập
            </span>
            <button
              onClick={() => setShowPrompt(false)}
              className="text-sm text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Thu gọn
            </button>
          </div>

          <EmailContextViewer
            sender={email.sender}
            recipient={email.recipient}
            subject={email.subject}
            incomingEmail={email.incomingEmail}
            directions={email.directions}
          />
        </div>
      )}

      {!isFullMode && (
        <SentenceProgressSelector
          totalSentences={email.totalSentences}
          currentIndex={currentIndex}
          completedCount={completedCount}
          onSelectSentence={onSelectSentence}
        />
      )}
    </div>
  );
}
