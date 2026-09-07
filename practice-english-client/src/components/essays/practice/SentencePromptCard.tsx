"use client";

import { Card } from "@/components/ui/card";
import { Languages } from "lucide-react";

interface SentencePromptCardProps {
  vietnameseText: string;
}

export function SentencePromptCard({
  vietnameseText,
}: SentencePromptCardProps) {
  return (
    <Card className="rounded-2xl border-border/70 shadow-xs p-5 sm:p-6 bg-card space-y-2.5">
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
          <Languages className="size-4" />
          Câu tiếng Việt cần dịch
        </span>
      </div>

      <p className="text-lg sm:text-xl font-medium text-foreground leading-relaxed">
        {vietnameseText}
      </p>
    </Card>
  );
}
