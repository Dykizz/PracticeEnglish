"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Layers,
  PenLine,
} from "lucide-react";
import { EmailPracticeDetailDto } from "@/types/email-practice";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmailContextViewer } from "@/components/emails/EmailContextViewer";

interface EmailHeaderProps {
  email: EmailPracticeDetailDto;
}

export function EmailHeader({ email }: EmailHeaderProps) {
  const [showPrompt, setShowPrompt] = useState(true);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          render={<Link href="/emails" />}
          variant="ghost"
          size="sm"
          className="gap-2 text-muted-foreground hover:text-foreground -ml-2 rounded-lg text-sm md:text-base"
        >
          <ArrowLeft className="size-4" />
          <span>Danh sách bài luyện email</span>
        </Button>

        <div className="flex items-center gap-2">
          <Badge
            variant="secondary"
            className="bg-muted text-muted-foreground gap-1.5 text-sm font-semibold px-2.5 py-0.5"
          >
            <Layers className="size-3.5" />
            {email.totalSentences} câu
          </Badge>
        </div>
      </div>

      <Card className="rounded-2xl border-border/70 shadow-xs overflow-hidden">
        <CardHeader className="pb-3 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="text-2xl sm:text-3xl font-bold tracking-tight">
              {email.title}
            </CardTitle>
            <Button
              render={<Link href={`/emails/${email.id}/practice`} />}
              variant="default"
              className="gap-2 rounded-xl font-semibold shrink-0 shadow-sm text-sm md:text-base h-10 px-4"
            >
              <PenLine className="size-4" />
              <span>Luyện viết email</span>
            </Button>
          </div>

          <button
            onClick={() => setShowPrompt(!showPrompt)}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors pt-1 cursor-pointer w-fit"
          >
            <span>{showPrompt ? "Thu gọn nội dung email gốc" : "Xem nội dung email gốc & yêu cầu"}</span>
            {showPrompt ? (
              <ChevronUp className="size-4" />
            ) : (
              <ChevronDown className="size-4" />
            )}
          </button>
        </CardHeader>

        {showPrompt && (
          <CardContent className="pt-0">
            <EmailContextViewer
              sender={email.sender}
              recipient={email.recipient}
              subject={email.subject}
              incomingEmail={email.incomingEmail}
              directions={email.directions}
            />
          </CardContent>
        )}
      </Card>
    </div>
  );
}
