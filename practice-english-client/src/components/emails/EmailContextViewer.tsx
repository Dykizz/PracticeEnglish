"use client";

import { Mail, User, Send, ListOrdered } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmailContextViewerProps {
  sender: string;
  recipient: string;
  subject: string;
  incomingEmail: string;
  directions?: string[];
  className?: string;
  variant?: "default" | "compact";
}

export function EmailContextViewer({
  sender,
  recipient,
  subject,
  incomingEmail,
  directions,
  className,
  variant = "default",
}: EmailContextViewerProps) {
  const isCompact = variant === "compact";

  return (
    <div className={cn("space-y-3.5", className)}>
      <div className="flex flex-wrap gap-y-1.5 gap-x-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <User className="size-3.5" />
          <span className="font-semibold text-foreground">Từ:</span>
          <span>{sender}</span>
        </div>
        <div className="flex items-center gap-1">
          <Send className="size-3.5" />
          <span className="font-semibold text-foreground">Đến:</span>
          <span>{recipient}</span>
        </div>
        <div className="flex items-center gap-1">
          <Mail className="size-3.5 text-primary" />
          <span className="font-semibold text-foreground">Chủ đề:</span>
          <span className="font-medium text-foreground">{subject}</span>
        </div>
      </div>

      <div
        className={cn(
          "rounded-xl bg-background/70 border border-border/40 space-y-2 text-foreground leading-relaxed italic",
          isCompact ? "p-3 text-sm" : "p-3.5 sm:p-4 text-sm md:text-base"
        )}
        style={{ tabSize: 4 }}
      >
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground not-italic block">
          Nội dung thư nhận được:
        </span>
        {incomingEmail
          .split(/\r?\n\s*\r?\n/)
          .filter(Boolean)
          .map((para, idx) => (
            <p key={idx} className="whitespace-pre-wrap">
              {para}
            </p>
          ))}
      </div>

      {directions && directions.length > 0 && (
        <div
          className={cn(
            "rounded-xl bg-primary/5 border border-primary/20 space-y-1.5",
            isCompact ? "p-2.5" : "p-3 sm:p-3.5"
          )}
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-primary flex items-center gap-1 font-semibold">
            <ListOrdered className="size-3.5" />
            Yêu cầu cần phản hồi:
          </span>
          <ul className="space-y-1 text-sm md:text-base text-foreground/90 list-disc list-inside">
            {directions.map((dir, idx) => (
              <li key={idx} className="leading-relaxed">
                {dir}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
