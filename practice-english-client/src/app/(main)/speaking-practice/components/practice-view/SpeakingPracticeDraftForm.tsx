"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useEvaluateSpeakingSteps } from "@/hooks/useSpeakingPractice";
import { SpeakingStepsEvaluationResult } from "@/types/speaking-practice";
import { countWords } from "@/lib/utils";

export interface PracticeStepConfig {
  key: string;
  label: string;
  desc: string;
  optional?: boolean;
}

export const PRACTICE_STEPS: PracticeStepConfig[] = [
  {
    key: "Intro",
    label: "1. Khái quát",
    desc: "Bối cảnh chung (This picture was taken in / shows...)",
  },
  {
    key: "Subject",
    label: "2. Người chính",
    desc: "Hành động & trang phục người nổi bật nhất",
  },
  {
    key: "Object",
    label: "3. Đồ vật",
    desc: "Vật dụng, thiết bị xung quanh người hoặc trên bàn",
  },
  {
    key: "Background",
    label: "4. Hậu cảnh",
    desc: "Không gian phía sau (In the background / On the right...)",
    optional: true,
  },
  {
    key: "Conclusion",
    label: "5. Kết luận",
    desc: "Cảm nghĩ chung (Overall, it seems like...)",
    optional: true,
  },
];

interface SpeakingPracticeDraftFormProps {
  practiceId: string;
  userDraftSentences: Record<string, string>;
  setUserDraftSentences: React.Dispatch<
    React.SetStateAction<Record<string, string>>
  >;
  onSwitchToAnalysis: () => void;
  hasEvaluatedBefore: boolean;
  onViewResults?: () => void;
  onEvaluationSuccess: (result: SpeakingStepsEvaluationResult) => void;
}

export function SpeakingPracticeDraftForm({
  practiceId,
  userDraftSentences,
  setUserDraftSentences,
  onSwitchToAnalysis,
  hasEvaluatedBefore,
  onViewResults,
  onEvaluationSuccess,
}: SpeakingPracticeDraftFormProps) {
  const evaluateMutation = useEvaluateSpeakingSteps();

  const handleEvaluate = async () => {
    const hasAtLeastOne = PRACTICE_STEPS.some(
      (step) => !!userDraftSentences[step.key]?.trim()
    );

    if (!hasAtLeastOne) {
      toast.error(
        "Vui lòng nhập nội dung cho ít nhất 1 phần để AI chấm điểm."
      );
      return;
    }

    try {
      const result = await evaluateMutation.mutateAsync({
        practiceId,
        userSentences: {
          intro: userDraftSentences.Intro?.trim() || undefined,
          subject: userDraftSentences.Subject?.trim() || undefined,
          object: userDraftSentences.Object?.trim() || undefined,
          background: userDraftSentences.Background?.trim() || undefined,
          conclusion: userDraftSentences.Conclusion?.trim() || undefined,
        },
      });

      onEvaluationSuccess(result);
      toast.success("AI đã hoàn thành chấm điểm & sửa lỗi chi tiết 5 phần!");
    } catch {
      // Lỗi đã được xử lý bởi onError của mutation
    }
  };

  return (
    <div className="space-y-5 animate-in fade-in-50 duration-200">
      <Card className="rounded-2xl border border-border/80 shadow-xs p-6 bg-card space-y-6">
        {/* Tiêu đề & Nút chuyển chế độ */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-4">
          <div>
            <h3 className="font-bold text-lg text-foreground">
              Soạn nội dung theo sườn miêu tả tranh (30s nói)
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              Soạn bài theo 5 phần (mỗi phần có thể gồm một hoặc nhiều câu; trong 30s thi thật, bạn có thể chọn nói 3-4 phần cốt lõi)
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {hasEvaluatedBefore && onViewResults && (
              <Button
                size="sm"
                variant="ghost"
                onClick={onViewResults}
                className="rounded-xl text-sm font-semibold h-9 cursor-pointer text-muted-foreground hover:text-foreground"
              >
                Xem kết quả AI
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={onSwitchToAnalysis}
              className="rounded-xl text-sm font-semibold h-9 px-3.5 cursor-pointer"
            >
              Xem bài mẫu
            </Button>
          </div>
        </div>

        {/* Danh sách 5 phần soạn thảo */}
        <div className="space-y-5">
          {PRACTICE_STEPS.map((step) => {
            const wordCount = countWords(userDraftSentences[step.key]);

            return (
              <div key={step.key} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-base sm:text-lg font-bold text-foreground">
                      {step.label}
                    </label>
                    {step.optional && (
                      <span className="text-xs font-semibold text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-md ml-2 border border-border/50">
                        Tùy chọn
                      </span>
                    )}
                    <span className="text-sm sm:text-base text-muted-foreground ml-2 hidden sm:inline">
                      — {step.desc}
                    </span>
                  </div>
                  {wordCount > 0 && (
                    <span className="text-xs font-semibold text-emerald-600 bg-emerald-500/10 px-2.5 py-0.5 rounded-md">
                      {wordCount} từ
                    </span>
                  )}
                </div>

                <Textarea
                  placeholder={`Nhập nội dung ${step.label.toLowerCase()} của bạn (có thể gồm một hoặc nhiều câu)...`}
                  value={userDraftSentences[step.key] || ""}
                  onChange={(e) =>
                    setUserDraftSentences((prev) => ({
                      ...prev,
                      [step.key]: e.target.value,
                    }))
                  }
                  rows={2}
                  className="rounded-xl text-base sm:text-lg md:text-lg bg-muted/20 p-4 leading-relaxed focus:bg-background transition-colors min-h-[80px]"
                />
              </div>
            );
          })}
        </div>

        {/* Nút gửi AI chấm điểm 5 phần */}
        <div className="pt-2">
          <Button
            type="button"
            onClick={handleEvaluate}
            disabled={evaluateMutation.isPending}
            className="w-full rounded-xl h-12 text-base font-bold cursor-pointer bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-700 hover:to-cyan-700 text-white shadow-xs transition-all"
          >
            {evaluateMutation.isPending ? (
              <>
                <Loader2 className="size-5 animate-spin mr-2" />
                <span>AI đang chấm điểm 5 phần & sửa lỗi ngữ pháp...</span>
              </>
            ) : (
              <span>
                {hasEvaluatedBefore
                  ? "Chấm điểm lại với nội dung vừa sửa"
                  : "Chấm điểm 5 phần & Sửa lỗi bằng AI"}
              </span>
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
}
