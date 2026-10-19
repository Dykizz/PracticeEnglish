"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Mail,
  HelpCircle,
} from "lucide-react";
import { EmailPracticeDetailDto } from "@/types/email-practice";
import { Button } from "@/components/ui/button";
import { EmailContextViewer } from "@/components/emails/EmailContextViewer";
import { PracticeModeTabs, PracticeMode } from "@/components/practice/PracticeModeTabs";

interface EmailPracticeHeaderProps {
  email: EmailPracticeDetailDto;
  mode?: PracticeMode;
  onModeChange?: (mode: PracticeMode) => void;
  // Optional for backward compatibility
  currentIndex?: number;
  completedCount?: number;
  onSelectSentence?: (index: number) => void;
  isFullMode?: boolean;
}

export function EmailPracticeHeader({
  email,
  mode,
  onModeChange,
}: EmailPracticeHeaderProps) {
  const [showPrompt, setShowPrompt] = useState(false);

  return (
    <div className="space-y-4 border-b border-border/70 pb-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap min-w-0">
          <Button
            render={<Link href={`/emails/${email.id}`} />}
            variant="ghost"
            size="sm"
            className="gap-2 text-muted-foreground hover:text-foreground -ml-2 rounded-xl text-xs sm:text-sm font-medium"
          >
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">Trở về bài email</span>
          </Button>

          <div className="flex items-center gap-2 min-w-0">
            <h2
              className="text-base sm:text-lg font-bold text-foreground truncate max-w-[200px] sm:max-w-md"
              title={email.title}
            >
              {email.title}
            </h2>

            <button
              onClick={() => setShowPrompt(!showPrompt)}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm px-2.5 py-1 rounded-lg bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer border border-border/50 shrink-0 font-medium"
              title="Xem thư đến và các chỉ dẫn phản hồi"
            >
              <HelpCircle className="size-3.5 sm:size-4 text-primary" />
              <span>Ngữ cảnh thư</span>
              {showPrompt ? (
                <ChevronUp className="size-3.5" />
              ) : (
                <ChevronDown className="size-3.5" />
              )}
            </button>
          </div>
        </div>

        {mode && onModeChange && (
          <div className="shrink-0">
            <PracticeModeTabs
              mode={mode}
              onModeChange={onModeChange}
              sentenceLabel="Luyện dịch từng câu"
              fullLabel="Tự viết bài phản hồi email"
              hideDescription
              className="border-b-0 pb-0"
            />
          </div>
        )}
      </div>

      {showPrompt && (
        <div className="rounded-2xl bg-muted/30 border border-border/60 p-4 sm:p-5 space-y-3.5 animate-in fade-in-50 duration-200 shadow-2xs">
          <div className="flex items-center justify-between border-b border-border/40 pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
              <Mail className="size-4" />
              Ngữ cảnh email & Yêu cầu bài tập
            </span>
            <button
              onClick={() => setShowPrompt(false)}
              className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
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
    </div>
  );
}
