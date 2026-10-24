"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, ChevronsUpDown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { AnnotatedSentenceViewer } from "@/components/practice/AnnotatedSentenceViewer";
import { SpeakingModelSentenceItem } from "@/components/speaking-practice/SpeakingModelSentenceItem";
import { useEvaluateSpeakingSteps } from "@/hooks/useSpeakingPractice";
import { SpeakingStepsEvaluationResult } from "@/types/speaking-practice";
import { cn } from "@/lib/utils";

interface SpeakingPracticePracticeViewProps {
  userDraftSentences: Record<string, string>;
  setUserDraftSentences: React.Dispatch<
    React.SetStateAction<Record<string, string>>
  >;
  onSwitchToAnalysis: () => void;
  contextTitle?: string;
  contextTopic?: string;
  referenceContext?: string;
  imageUrl?: string;
  evaluationResult: SpeakingStepsEvaluationResult | null;
  setEvaluationResult: React.Dispatch<
    React.SetStateAction<SpeakingStepsEvaluationResult | null>
  >;
  isEditingAfterEvaluation: boolean;
  setIsEditingAfterEvaluation: React.Dispatch<React.SetStateAction<boolean>>;
}

const practiceSteps = [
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
  },
  {
    key: "Conclusion",
    label: "5. Kết luận",
    desc: "Cảm nghĩ chung (Overall, it seems like...)",
  },
];

export function SpeakingPracticePracticeView({
  userDraftSentences,
  setUserDraftSentences,
  onSwitchToAnalysis,
  contextTitle,
  contextTopic,
  referenceContext,
  imageUrl,
  evaluationResult,
  setEvaluationResult,
  isEditingAfterEvaluation,
  setIsEditingAfterEvaluation,
}: SpeakingPracticePracticeViewProps) {
  const evaluateMutation = useEvaluateSpeakingSteps();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeSentenceAudio, setActiveSentenceAudio] = useState<string | null>(null);

  const [expandedSteps, setExpandedSteps] = useState<Record<string, boolean>>({
    Intro: true,
    Subject: true,
    Object: true,
    Background: true,
    Conclusion: true,
  });

  const toggleStep = (key: string) => {
    setExpandedSteps((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const isAllCollapsed = practiceSteps.every((s) => !expandedSteps[s.key]);

  const toggleCollapseAll = () => {
    if (isAllCollapsed) {
      setExpandedSteps({
        Intro: true,
        Subject: true,
        Object: true,
        Background: true,
        Conclusion: true,
      });
    } else {
      setExpandedSteps({
        Intro: false,
        Subject: false,
        Object: false,
        Background: false,
        Conclusion: false,
      });
    }
  };

  const handleEvaluate = async () => {
    const hasAtLeastOne = practiceSteps.some(
      (step) => !!userDraftSentences[step.key]?.trim()
    );

    if (!hasAtLeastOne) {
      toast.error(
        "Vui lòng nhập câu trả lời cho ít nhất 1 bước để AI chấm điểm."
      );
      return;
    }

    try {
      const result = await evaluateMutation.mutateAsync({
        contextTitle,
        contextTopic,
        referenceContext,
        imageUrl,
        userSentences: {
          intro: userDraftSentences.Intro?.trim() || undefined,
          subject: userDraftSentences.Subject?.trim() || undefined,
          object: userDraftSentences.Object?.trim() || undefined,
          background: userDraftSentences.Background?.trim() || undefined,
          conclusion: userDraftSentences.Conclusion?.trim() || undefined,
        },
      });

      setEvaluationResult(result);
      setIsEditingAfterEvaluation(false);
      toast.success("AI đã hoàn thành chấm điểm & sửa lỗi chi tiết 5 bước!");
    } catch {
    }
  };

  const handleCopySentence = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  if (!evaluationResult || isEditingAfterEvaluation) {
    return (
      <div className="space-y-5 animate-in fade-in-50 duration-200">
        <Card className="rounded-2xl border border-border/80 shadow-xs p-6 bg-card space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-4">
            <div>
              <h3 className="font-bold text-lg text-foreground">
                Dựng câu theo sườn 5 bước (30s nói)
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                Ráp câu hoàn chỉnh dựa trên từ khóa bạn đã ghi ở cột bên trái
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              {evaluationResult && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsEditingAfterEvaluation(false)}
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

          <div className="space-y-5">
            {practiceSteps.map((step) => {
              const wordCount = userDraftSentences[step.key]?.trim()
                ? userDraftSentences[step.key].trim().split(/\s+/).length
                : 0;

              return (
                <div key={step.key} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-base sm:text-lg font-bold text-foreground">
                        {step.label}
                      </label>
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
                    placeholder={`Gõ câu ${step.label.toLowerCase()} của bạn...`}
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
                  <span>AI đang chấm điểm 5 bước & sửa lỗi ngữ pháp...</span>
                </>
              ) : (
                <span>
                  {evaluationResult
                    ? "Chấm điểm lại với các câu vừa sửa"
                    : "Chấm điểm 5 bước & Sửa lỗi bằng AI"}
                </span>
              )}
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-in fade-in-50 duration-200">
      <Card className="rounded-2xl border border-border/80 shadow-xs p-5 bg-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-lg text-foreground">
              Chi tiết đánh giá & Sửa lỗi 5 bước
            </h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              So sánh câu gốc của bạn với câu sửa lỗi chuẩn ngữ pháp
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={toggleCollapseAll}
              className="rounded-xl text-xs font-semibold h-9 px-3 cursor-pointer shrink-0 gap-1.5"
            >
              <ChevronsUpDown className="size-3.5" />
              <span>{isAllCollapsed ? "Mở tất cả" : "Gập tất cả"}</span>
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsEditingAfterEvaluation(true)}
              className="rounded-xl text-sm font-semibold h-9 px-3.5 cursor-pointer shrink-0"
            >
              Sửa lại câu & Chấm lại
            </Button>
          </div>
        </div>
      </Card>

      <div className="space-y-3.5">
        {evaluationResult.stepFeedbacks.map((step) => {
          const isNotDone = !step.userSentence?.trim();
          const isExpanded = expandedSteps[step.stepKey] ?? true;

          return (
            <Card
              key={step.stepKey}
              id={`step-${step.stepKey}`}
              className={cn(
                "rounded-2xl border shadow-xs bg-card transition-all overflow-hidden",
                isNotDone
                  ? "border-dashed border-border/80 bg-muted/10"
                  : "border-border/80"
              )}
            >
              <div
                role="button"
                tabIndex={0}
                onClick={() => toggleStep(step.stepKey)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleStep(step.stepKey);
                  }
                }}
                className={cn(
                  "flex items-center justify-between p-4 sm:p-5 cursor-pointer select-none hover:bg-muted/30 transition-colors",
                  isExpanded && "border-b border-border/60"
                )}
              >
                <div className="flex items-center gap-2.5">
                  <Badge
                    variant="outline"
                    className="font-bold text-sm px-2.5 py-0.5"
                  >
                    {step.stepLabel}
                  </Badge>
                  {isNotDone ? (
                    <span className="text-sm font-semibold text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-md border border-border/60">
                      Chưa làm
                    </span>
                  ) : step.isSatisfied ? (
                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      Đạt yêu cầu
                    </span>
                  ) : (
                    <span className="text-sm font-bold text-amber-600 dark:text-amber-400">
                      Cần cải thiện
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-base font-bold font-mono text-foreground">
                    {step.score}
                    <span className="text-sm text-muted-foreground font-normal">
                      /100
                    </span>
                  </span>

                  <div className="size-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors">
                    {isExpanded ? (
                      <ChevronUp className="size-4" />
                    ) : (
                      <ChevronDown className="size-4" />
                    )}
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="p-5 sm:p-6 space-y-4.5 animate-in fade-in-50 duration-150">
                  <div className="space-y-1.5">
                    <span className="text-sm font-semibold text-muted-foreground block">
                      Câu bạn đã viết:
                    </span>
                    {isNotDone ? (
                      <p className="text-sm italic text-muted-foreground bg-muted/20 px-3 py-2 rounded-xl border border-dashed border-border/60">
                        (Bạn chưa nhập câu cho bước này)
                      </p>
                    ) : (
                      <AnnotatedSentenceViewer
                        text={step.userSentence}
                        issues={step.issues}
                        hideEmptyMessage={!step.isSatisfied || step.score < 80}
                      />
                    )}
                  </div>

                  <div className="space-y-3">
                    <SpeakingModelSentenceItem
                      variant="success"
                      section={{
                        type: step.stepKey,
                        label: isNotDone
                          ? "Gợi ý câu mẫu chuẩn"
                          : "Câu sửa lỗi chuẩn ngữ pháp",
                        english: step.correctedSentence,
                        vietnamese: step.correctedSentenceVi,
                        ipa: step.correctedSentenceIpa,
                      }}
                      isActiveAudio={
                        activeSentenceAudio === `corr-${step.stepKey}`
                      }
                      onToggleAudio={() =>
                        setActiveSentenceAudio(
                          activeSentenceAudio === `corr-${step.stepKey}`
                            ? null
                            : `corr-${step.stepKey}`
                        )
                      }
                      headerRight={
                        <button
                          type="button"
                          onClick={() =>
                            handleCopySentence(
                              step.correctedSentence,
                              `corr-${step.stepKey}`
                            )
                          }
                          className="text-xs text-muted-foreground hover:text-foreground font-medium cursor-pointer"
                        >
                          {copiedKey === `corr-${step.stepKey}`
                            ? "Đã chép"
                            : "Chép câu"}
                        </button>
                      }
                    />

                    {step.betterAlternative &&
                      step.betterAlternative.trim() !==
                        step.correctedSentence?.trim() && (
                        <SpeakingModelSentenceItem
                          variant="muted"
                          section={{
                            label: "Cách diễn đạt tự nhiên hơn",
                            english: step.betterAlternative,
                            vietnamese: step.betterAlternativeVi,
                            ipa: step.betterAlternativeIpa,
                          }}
                          isActiveAudio={
                            activeSentenceAudio === `alt-${step.stepKey}`
                          }
                          onToggleAudio={() =>
                            setActiveSentenceAudio(
                              activeSentenceAudio === `alt-${step.stepKey}`
                                ? null
                                : `alt-${step.stepKey}`
                            )
                          }
                          headerRight={
                            <button
                              type="button"
                              onClick={() =>
                                handleCopySentence(
                                  step.betterAlternative,
                                  `alt-${step.stepKey}`
                                )
                              }
                              className="text-xs text-muted-foreground hover:text-foreground font-medium cursor-pointer"
                            >
                              {copiedKey === `alt-${step.stepKey}`
                                ? "Đã chép"
                                : "Chép câu"}
                            </button>
                          }
                        />
                      )}
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
