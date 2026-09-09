"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Layers,
  PenLine,
  Mail,
  User,
  Send,
  ListOrdered,
} from "lucide-react";
import { EmailPracticeDetailDto } from "@/types/email-practice";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface EmailHeaderProps {
  email: EmailPracticeDetailDto;
}

export function EmailHeader({ email }: EmailHeaderProps) {
  const [showPrompt, setShowPrompt] = useState(true);

  return (
    <div className="space-y-4">
      {/* Thanh điều hướng quay lại */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          render={<Link href="/emails" />}
          variant="ghost"
          size="sm"
          className="gap-2 text-muted-foreground hover:text-foreground -ml-2 rounded-lg"
        >
          <ArrowLeft className="size-4" />
          <span>Danh sách bài luyện email</span>
        </Button>

        <div className="flex items-center gap-2">
          <Badge
            variant="secondary"
            className="bg-muted text-muted-foreground gap-1"
          >
            <Layers className="size-3" />
            {email.totalSentences} câu
          </Badge>
        </div>
      </div>

      {/* Thẻ hiển thị tiêu đề và ngữ cảnh email gửi đến */}
      <Card className="rounded-2xl border-border/70 shadow-xs overflow-hidden">
        <CardHeader className="pb-3 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="text-2xl sm:text-3xl font-bold tracking-tight">
              {email.title}
            </CardTitle>
            <Button
              render={<Link href={`/emails/${email.id}/practice`} />}
              variant="default"
              className="gap-2 rounded-xl font-semibold shrink-0 shadow-sm"
            >
              <PenLine className="size-4" />
              <span>Luyện viết email</span>
            </Button>
          </div>

          {/* Siêu dữ liệu email: Từ, Đến, Chủ đề */}
          <div className="flex flex-wrap gap-y-2 gap-x-5 text-xs sm:text-sm text-muted-foreground bg-muted/30 p-3 rounded-xl border border-border/50">
            <div className="flex items-center gap-1.5">
              <User className="size-4 text-muted-foreground/80 shrink-0" />
              <span className="font-semibold text-foreground">Từ:</span>
              <span>{email.sender}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Send className="size-4 text-muted-foreground/80 shrink-0" />
              <span className="font-semibold text-foreground">Đến:</span>
              <span>{email.recipient}</span>
            </div>
            <div className="flex items-center gap-1.5 w-full pt-1 border-t border-border/40 sm:border-t-0 sm:pt-0 sm:w-auto">
              <Mail className="size-4 text-primary shrink-0" />
              <span className="font-semibold text-foreground">Chủ đề:</span>
              <span className="font-medium text-foreground">{email.subject}</span>
            </div>
          </div>

          {/* Nút bật/tắt hiển thị đề bài chi tiết */}
          <button
            onClick={() => setShowPrompt(!showPrompt)}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors pt-1 cursor-pointer w-fit"
          >
            <span>{showPrompt ? "Thu gọn nội dung email gốc" : "Xem nội dung email gốc & yêu cầu"}</span>
            {showPrompt ? (
              <ChevronUp className="size-3.5" />
            ) : (
              <ChevronDown className="size-3.5" />
            )}
          </button>
        </CardHeader>

        {/* Khối nội dung bức thư đến (Incoming Email) và các chỉ dẫn (Directions) */}
        {showPrompt && (
          <CardContent className="pt-0 space-y-4">
            {/* Nội dung email đến */}
            <div className="rounded-xl bg-muted/40 p-4 space-y-2 border border-border/40">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Mail className="size-3.5 text-primary" />
                <span>NỘI DUNG EMAIL NHẬN ĐƯỢC (INCOMING EMAIL):</span>
              </span>
              <div
                className="bg-background/60 p-3.5 sm:p-4 rounded-lg border border-border/30 space-y-2.5 text-sm sm:text-base text-foreground leading-relaxed italic"
                style={{ tabSize: 4 }}
              >
                {email.incomingEmail
                  ? email.incomingEmail
                      .split(/\r?\n\s*\r?\n/)
                      .filter(Boolean)
                      .map((para, idx) => (
                        <p key={idx} className="whitespace-pre-wrap">
                          {para}
                        </p>
                      ))
                  : null}
              </div>
            </div>

            {/* Các yêu cầu phản hồi (Directions) */}
            {email.directions && email.directions.length > 0 && (
              <div className="rounded-xl bg-primary/5 p-4 space-y-2 border border-primary/20">
                <span className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                  <ListOrdered className="size-3.5" />
                  <span>YÊU CẦU PHẢN HỒI (DIRECTIONS):</span>
                </span>
                <ul className="space-y-1.5 text-xs sm:text-sm text-foreground/90 list-disc list-inside">
                  {email.directions.map((dir, idx) => (
                    <li key={idx} className="leading-relaxed font-medium">
                      {dir}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        )}
      </Card>
    </div>
  );
}
