"use client";

import { useState } from "react";
import Image from "next/image";
import { Image as ImageIcon, KeyRound, HelpCircle } from "lucide-react";
import { Card } from "@/components/ui/card";

interface PicturePromptCardProps {
  orderIndex: number;
  imageUrl: string;
  firstWord: string;
  secondWord: string;
  explanation?: string | null;
}

export function PicturePromptCard({
  orderIndex,
  imageUrl,
  firstWord,
  secondWord,
  explanation,
}: PicturePromptCardProps) {
  const [showHint, setShowHint] = useState(false);

  return (
    <Card className="rounded-2xl border-border/70 shadow-xs p-5 sm:p-6 bg-card space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <ImageIcon className="size-4 text-primary" />
          Tranh miêu tả (Câu {orderIndex})
        </span>
      </div>

      <div className="relative w-full aspect-16/10 rounded-xl overflow-hidden bg-muted/20 border border-border/60">
        <Image
          src={imageUrl}
          alt={`Tranh câu hỏi ${orderIndex}`}
          fill
          priority
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px"
        />
      </div>

      <div className="pt-2 border-t border-border/40 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border/80 bg-muted/40 text-xs sm:text-sm font-semibold text-foreground">
          <KeyRound className="size-3.5 text-primary shrink-0" />
          <span>{firstWord}</span>
          <span className="text-muted-foreground/60 font-normal">/</span>
          <span>{secondWord}</span>
        </div>

        {explanation && (
          <button
            type="button"
            onClick={() => setShowHint(!showHint)}
            className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 cursor-pointer font-medium transition-colors"
          >
            <HelpCircle className="size-3.5 text-primary" />
            <span>{showHint ? "Ẩn gợi ý" : "Gợi ý cấu trúc"}</span>
          </button>
        )}
      </div>

      {showHint && explanation && (
        <div className="p-3 rounded-xl bg-muted/30 border border-border/60 text-xs text-muted-foreground leading-relaxed animate-in fade-in duration-200">
          <div className="flex items-center gap-1.5 font-semibold text-foreground mb-1">
            <HelpCircle className="size-3.5 text-primary" />
            <span>Gợi ý cấu trúc:</span>
          </div>
          <p>{explanation}</p>
        </div>
      )}
    </Card>
  );
}

