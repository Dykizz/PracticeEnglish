import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SpeakingStepsEvaluationResult } from "@/types/speaking-practice";
import { SpeakingCombinedSpeechPlayer } from "@/components/speaking-practice/SpeakingCombinedSpeechPlayer";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface SpeakingEvaluationSummaryCardProps {
  result: SpeakingStepsEvaluationResult;
  onEditSentences?: () => void;
  onResetPractice?: () => void;
}

export function SpeakingEvaluationSummaryCard({
  result,
  onEditSentences,
  onResetPractice,
}: SpeakingEvaluationSummaryCardProps) {
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const criteria = [
    { label: "Ngữ pháp", score: result.scores.grammar },
    { label: "Từ vựng", score: result.scores.vocabulary },
    { label: "Hoàn thành 5 bước", score: result.scores.taskCompletion },
    { label: "Mạch lạc & Liên kết", score: result.scores.cohesion },
  ];

  return (
    <Card className="rounded-2xl border border-border/80 bg-card p-5 space-y-4 shadow-xs">
      <div className="flex items-center justify-between border-b border-border/60 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-3xl font-black text-foreground tracking-tight">
              {result.overallScore}
              <span className="text-lg font-normal text-muted-foreground">
                /100
              </span>
            </span>
            {result.estimatedToeicLevel && (
              <Badge className="bg-emerald-600 text-white font-bold text-sm px-2.5 py-0.5 rounded-lg">
                {result.estimatedToeicLevel.includes("/200")
                  ? result.estimatedToeicLevel.replace(/^Level\s*\d+\s*/i, "").replace(/[()]/g, "") + " TOEIC"
                  : result.estimatedToeicLevel}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Đánh giá theo chuẩn ETS TOEIC Speaking
          </p>
        </div>

        {onResetPractice && (
          <>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowResetConfirm(true)}
              className="rounded-xl text-xs font-semibold text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer h-8 px-2.5 gap-1.5 transition-colors"
            >
              <RotateCcw className="size-3.5" />
              <span>Làm lại từ đầu</span>
            </Button>

            <Dialog open={showResetConfirm} onOpenChange={setShowResetConfirm}>
              <DialogContent className="sm:max-w-md p-0 overflow-hidden rounded-2xl border-border/70">
                <div className="p-6 space-y-3">
                  <DialogHeader className="space-y-2">
                    <DialogTitle className="text-lg font-bold text-foreground">
                      Làm lại đề thi từ đầu?
                    </DialogTitle>
                    <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
                      Hành động này sẽ xóa toàn bộ các câu bạn đã viết, ghi chú nháp và kết quả chấm điểm hiện tại để bắt đầu lại đề thi này từ đầu.
                    </DialogDescription>
                  </DialogHeader>
                </div>
                <div className="px-6 py-4 bg-muted/20 border-t border-border/60 flex items-center justify-end gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowResetConfirm(false)}
                    className="rounded-xl h-9 px-4 text-sm font-medium cursor-pointer"
                  >
                    Hủy bỏ
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      setShowResetConfirm(false);
                      onResetPractice();
                    }}
                    className="rounded-xl h-9 px-4 text-sm font-semibold cursor-pointer shadow-xs gap-1.5"
                  >
                    <RotateCcw className="size-3.5" />
                    <span>Xác nhận làm lại</span>
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </>
        )}
      </div>

      <div className="space-y-2.5">
        <span className="text-sm font-bold text-foreground block">
          4 Tiêu chí đánh giá
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          {criteria.map((item, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl bg-muted/30 border border-border/60 flex items-center justify-between"
            >
              <span className="text-sm font-medium text-foreground">
                {item.label}
              </span>
              <span className="text-sm font-bold font-mono text-foreground">
                {item.score}
                <span className="text-xs font-normal text-muted-foreground">
                  /100
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2 text-sm sm:text-base border-t border-border/60 pt-4">
        <h4 className="font-bold text-foreground text-sm sm:text-base">
          Nhận xét tổng quan:
        </h4>
        <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
          {result.overallFeedback}
        </p>
      </div>

      <SpeakingCombinedSpeechPlayer
        englishText={result.combinedSpeech || ""}
        vietnameseText={result.combinedSpeechVi}
        className="pt-2 border-t border-border/60"
      />

      {onEditSentences && (
        <div className="pt-2 border-t border-border/50">
          <Button
            type="button"
            variant="default"
            onClick={onEditSentences}
            className="w-full rounded-xl h-10 text-sm font-bold cursor-pointer"
          >
            Sửa lại câu để chấm lại
          </Button>
        </div>
      )}
    </Card>
  );
}
