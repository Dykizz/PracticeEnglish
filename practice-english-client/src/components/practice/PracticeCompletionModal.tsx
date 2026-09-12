"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { Trophy, ArrowLeft, RotateCcw, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface PracticeCompletionModalProps {
  title: string;
  totalSentences: number;
  itemTypeLabel: string; // e.g. "bài luận" or "bài email"
  detailHref: string;
  listHref: string;
  detailLabel?: string;
  listLabel?: string;
  detailIcon?: ReactNode;
  onRestart: () => void;
}

export function PracticeCompletionModal({
  title,
  totalSentences,
  itemTypeLabel,
  detailHref,
  listHref,
  detailLabel,
  listLabel,
  detailIcon,
  onRestart,
}: PracticeCompletionModalProps) {
  const finalDetailLabel = detailLabel ?? `Xem lại toàn ${itemTypeLabel}`;
  const finalListLabel = listLabel ?? `Về danh sách ${itemTypeLabel}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-xs animate-in fade-in-50">
      <Card className="max-w-md w-full rounded-3xl border-border/80 shadow-2xl p-6 sm:p-8 text-center space-y-6 bg-card">
        <div className="mx-auto flex size-20 items-center justify-center rounded-3xl bg-primary/10 text-primary shadow-inner">
          <Trophy className="size-10 text-primary animate-bounce" />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Chúc mừng bạn đã hoàn thành!
          </h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Bạn đã xuất sắc hoàn thành toàn bộ{" "}
            <strong className="text-foreground">{totalSentences} câu</strong>{" "}
            trong {itemTypeLabel}:
          </p>
          <p className="text-sm font-semibold text-primary italic">
            &ldquo;{title}&rdquo;
          </p>
        </div>

        <div className="space-y-2.5 pt-2">
          <Button
            render={<Link href={detailHref} />}
            variant="default"
            size="default"
            className="w-full gap-2 rounded-xl text-sm font-semibold h-11 shadow-sm"
          >
            {detailIcon ?? <BookOpen className="size-4" />}
            <span>{finalDetailLabel}</span>
          </Button>

          <Button
            onClick={onRestart}
            variant="outline"
            size="default"
            className="w-full gap-2 rounded-xl text-sm font-semibold h-11"
          >
            <RotateCcw className="size-4" />
            <span>Luyện dịch lại từ đầu</span>
          </Button>

          <Button
            render={<Link href={listHref} />}
            variant="ghost"
            size="default"
            className="w-full gap-2 rounded-xl text-sm text-muted-foreground hover:text-foreground h-10"
          >
            <ArrowLeft className="size-4" />
            <span>{finalListLabel}</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}
