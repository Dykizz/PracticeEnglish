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
import { EssayDetailDto } from "@/types/essay";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface EssayHeaderProps {
  essay: EssayDetailDto;
}

export function EssayHeader({ essay }: EssayHeaderProps) {
  // Trạng thái thu gọn / mở rộng khối đề bài
  const [showPrompt, setShowPrompt] = useState(true);

  return (
    <div className="space-y-4">
      {/* Thanh điều hướng quay lại và thông tin chủ đề */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          render={<Link href="/essays" />}
          variant="ghost"
          size="sm"
          className="gap-2 text-muted-foreground hover:text-foreground -ml-2 rounded-lg"
        >
          <ArrowLeft className="size-4" />
          <span>Danh sách bài luận</span>
        </Button>

        <div className="flex items-center gap-2">
          {essay.topicName && (
            <Badge
              variant="outline"
              className="border-primary/25 bg-primary/5 text-primary"
            >
              {essay.topicName}
            </Badge>
          )}
          <Badge
            variant="secondary"
            className="bg-muted text-muted-foreground gap-1"
          >
            <Layers className="size-3" />
            {essay.totalSentences} câu
          </Badge>
        </div>
      </div>

      {/* Thẻ hiển thị tiêu đề và đề bài song ngữ */}
      <Card className="rounded-2xl border-border/70 shadow-xs overflow-hidden">
        <CardHeader className="pb-3 space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="text-2xl sm:text-3xl font-bold tracking-tight">
              {essay.title}
            </CardTitle>
            <Button
              render={<Link href={`/essays/${essay.id}/practice`} />}
              variant="default"
              className="gap-2 rounded-xl font-semibold shrink-0 shadow-sm"
            >
              <PenLine className="size-4" />
              <span>Luyện dịch câu</span>
            </Button>
          </div>

          {/* Nút bật/tắt hiển thị đề bài chi tiết */}
          <button
            onClick={() => setShowPrompt(!showPrompt)}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors pt-1 cursor-pointer w-fit"
          >
            <span>{showPrompt ? "Thu gọn đề bài" : "Xem đề bài chi tiết"}</span>
            {showPrompt ? (
              <ChevronUp className="size-3.5" />
            ) : (
              <ChevronDown className="size-3.5" />
            )}
          </button>
        </CardHeader>

        {/* Khối nội dung đề bài tiếng Anh và tiếng Việt */}
        {showPrompt && (
          <CardContent className="pt-0 space-y-2.5">
            <div className="rounded-xl bg-muted/40 p-4 space-y-2 border border-border/40">
              <div className="flex items-start gap-2">
                <Badge
                  variant="outline"
                  className="text-[10px] uppercase font-bold shrink-0 mt-0.5"
                >
                  EN
                </Badge>
                <p className="text-base font-medium text-foreground leading-relaxed">
                  {essay.englishPrompt}
                </p>
              </div>
              <div className="flex items-start gap-2 pt-1 border-t border-border/40">
                <Badge
                  variant="outline"
                  className="text-[10px] uppercase font-bold shrink-0 mt-0.5"
                >
                  VI
                </Badge>
                <p className="text-base text-muted-foreground leading-relaxed">
                  {essay.vietnamesePrompt}
                </p>
              </div>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
