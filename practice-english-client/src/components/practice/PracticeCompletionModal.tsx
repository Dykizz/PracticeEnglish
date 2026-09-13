"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { Trophy, ArrowLeft, RotateCcw, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface PracticeCompletionModalProps {
  title: string;
  totalSentences: number;
  itemTypeLabel: string; // e.g. "bài luận", "bài email", "bộ đề"
  detailHref?: string;
  listHref: string;
  detailLabel?: string;
  listLabel?: string;
  restartLabel?: string;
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
  restartLabel = "Luyện lại từ đầu",
  detailIcon,
  onRestart,
}: PracticeCompletionModalProps) {
  const finalDetailLabel = detailLabel ?? `Xem lại toàn ${itemTypeLabel}`;
  const finalListLabel = listLabel ?? `Về danh sách ${itemTypeLabel}`;

  return (
    <Dialog open={true}>
      <DialogContent
        showCloseButton={false}
        className="max-w-md w-full rounded-3xl border-border/80 shadow-2xl p-6 sm:p-8 text-center space-y-6"
      >
        <div className="mx-auto flex size-20 items-center justify-center rounded-3xl bg-primary/10 text-primary shadow-inner">
          <Trophy className="size-10 text-primary animate-bounce" />
        </div>

        <DialogHeader className="space-y-2 text-center">
          <DialogTitle className="text-2xl font-bold tracking-tight text-foreground text-center">
            Chúc mừng bạn đã hoàn thành!
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm leading-relaxed text-center">
            Bạn đã xuất sắc hoàn thành toàn bộ{" "}
            <strong className="text-foreground">{totalSentences} câu</strong>{" "}
            trong {itemTypeLabel}:
          </DialogDescription>
          <p className="text-sm font-semibold text-primary italic pt-1">
            &ldquo;{title}&rdquo;
          </p>
        </DialogHeader>

        <div className="space-y-2.5 pt-2">
          {detailHref ? (
            <>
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
                <span>{restartLabel}</span>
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
            </>
          ) : (
            <>
              <Button
                onClick={onRestart}
                variant="default"
                size="default"
                className="w-full gap-2 rounded-xl text-sm font-semibold h-11 shadow-sm"
              >
                <RotateCcw className="size-4" />
                <span>{restartLabel}</span>
              </Button>

              <Button
                render={<Link href={listHref} />}
                variant="outline"
                size="default"
                className="w-full gap-2 rounded-xl text-sm font-semibold h-11"
              >
                <ArrowLeft className="size-4" />
                <span>{finalListLabel}</span>
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
