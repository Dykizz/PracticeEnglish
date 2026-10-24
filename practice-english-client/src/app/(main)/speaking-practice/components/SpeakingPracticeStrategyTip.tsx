"use client";

import { useState } from "react";
import { Lightbulb, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";

interface SpeakingPracticeStrategyTipProps {
  strategyTip?: string;
}

export function SpeakingPracticeStrategyTip({
  strategyTip = "Hình từ 2 người trở xuống thì sẽ KỊP THỜI GIAN tả chi tiết từng người.",
}: SpeakingPracticeStrategyTipProps) {
  const [showStrategyTips, setShowStrategyTips] = useState(false);

  return (
    <Card className="rounded-2xl border-border/70 bg-card p-4 shadow-2xs">
      <button
        type="button"
        onClick={() => setShowStrategyTips(!showStrategyTips)}
        className="w-full flex items-center justify-between text-xs sm:text-sm font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground cursor-pointer"
      >
        <span className="flex items-center gap-2">
          <Lightbulb className="size-4 text-amber-500" />
          <span>Bí quyết làm bài (45s & 30s)</span>
        </span>
        <span className="text-xs text-primary font-semibold lowercase">
          {showStrategyTips ? "Thu gọn" : "Xem mẹo"}
        </span>
      </button>

      {showStrategyTips && (
        <div className="pt-3 space-y-2.5 text-xs sm:text-sm text-muted-foreground leading-relaxed border-t border-border/50 mt-3 animate-in fade-in duration-150">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="size-4 text-primary shrink-0 mt-0.5" />
            <span>
              <strong className="text-foreground">Phân bổ chi tiết:</strong>{" "}
              {strategyTip}
            </span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="size-4 text-primary shrink-0 mt-0.5" />
            <span>
              <strong className="text-foreground">Tận dụng 45s:</strong> Ghi nhanh từ khóa theo 3 nhóm (Subject, Object, Place) thay vì cố viết câu hoàn chỉnh.
            </span>
          </div>
        </div>
      )}
    </Card>
  );
}
