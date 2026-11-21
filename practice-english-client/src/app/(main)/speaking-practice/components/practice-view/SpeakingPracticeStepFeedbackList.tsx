"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AnnotatedSentenceViewer } from "@/components/practice/AnnotatedSentenceViewer";
import { SpeakingModelSentenceItem } from "@/components/speaking-practice/SpeakingModelSentenceItem";
import {
  SpeakingStepsEvaluationResult,
  SpeakingStepFeedbackItem,
} from "@/types/speaking-practice";
import { cn } from "@/lib/utils";

interface SpeakingPracticeStepFeedbackListProps {
  evaluationResult: SpeakingStepsEvaluationResult;
  onEditAndReEvaluate: () => void;
}

interface StepFeedbackCardProps {
  step: SpeakingStepFeedbackItem;
  isTranscriptionBased: boolean;
  isExpanded: boolean;
  onToggleExpand: () => void;
  activeSentenceAudio: string | null;
  onToggleSentenceAudio: (audioKey: string) => void;
  copiedKey: string | null;
  onCopySentence: (text: string, key: string) => void;
}

function StepFeedbackCard({
  step,
  isTranscriptionBased,
  isExpanded,
  onToggleExpand,
  activeSentenceAudio,
  onToggleSentenceAudio,
  copiedKey,
  onCopySentence,
}: StepFeedbackCardProps) {
  const isNotDone = !step.userSentence?.trim();

  return (
    <Card
      id={`step-${step.stepKey}`}
      className={cn(
        "rounded-2xl border shadow-xs bg-card transition-all overflow-hidden p-0!",
        isNotDone
          ? "border-dashed border-border/80 bg-muted/10"
          : "border-border/80"
      )}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={onToggleExpand}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggleExpand();
          }
        }}
        className={cn(
          "flex items-center justify-between gap-2 p-3.5 sm:p-5 cursor-pointer select-none hover:bg-muted/30 transition-colors",
          isExpanded && "border-b border-border/60"
        )}
      >
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <Badge variant="outline" className="font-bold text-xs sm:text-sm px-2 sm:px-2.5 py-0.5 shrink-0">
            {step.stepLabel}
          </Badge>
          {isNotDone ? (
            <span className="text-xs sm:text-sm font-semibold text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-md border border-border/60">
              Bỏ qua
            </span>
          ) : step.isSatisfied ? (
            <span className="text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400">
              Đạt yêu cầu
            </span>
          ) : (
            <span className="text-xs sm:text-sm font-bold text-amber-600 dark:text-amber-400">
              Cần cải thiện
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {isNotDone ? (
            <span className="hidden sm:inline-flex text-xs font-semibold text-muted-foreground bg-muted/40 px-2.5 py-1 rounded-md border border-dashed border-border/60">
              Tùy chọn
            </span>
          ) : (
            <span className="text-sm sm:text-base font-bold font-mono text-foreground">
              {step.score}
              <span className="text-xs sm:text-sm text-muted-foreground font-normal">
                /100
              </span>
            </span>
          )}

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
        <div className="p-4 pt-3! sm:p-5 space-y-3.5 animate-in fade-in-50 duration-150">
          {/* Câu gốc của người học */}
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
              {isTranscriptionBased
                ? "Câu bạn đã nói (bóc tách từ bài thu âm):"
                : "Câu bạn đã viết:"}
            </span>
            {isNotDone ? (
              <p className="text-sm italic text-muted-foreground bg-muted/20 px-3 py-2 rounded-xl border border-dashed border-border/60">
                {isTranscriptionBased
                  ? "(Bạn đã bỏ qua bước này trong bài nói — không ảnh hưởng điểm nếu đã miêu tả chi tiết người/vật chính)"
                  : "(Bạn đã bỏ qua bước này — không bắt buộc phải hoàn thành đủ cả 5 bước)"}
              </p>
            ) : (
              <AnnotatedSentenceViewer
                text={step.userSentence}
                issues={step.issues}
                hideEmptyMessage={!step.isSatisfied || step.score < 80}
                showOnlySelectedIssue={true}
              />
            )}
          </div>

          {/* Gợi ý diễn đạt tự nhiên (kèm Audio & IPA để luyện nói) */}
          {(() => {
            const suggestedText = isNotDone
              ? step.correctedSentence
              : step.betterAlternative || step.correctedSentence;
            const suggestedIpa = isNotDone
              ? step.correctedSentenceIpa
              : step.betterAlternative
                ? step.betterAlternativeIpa
                : step.correctedSentenceIpa;
            const suggestedVi = isNotDone
              ? step.correctedSentenceVi
              : step.betterAlternative
                ? step.betterAlternativeVi
                : step.correctedSentenceVi;
            const audioKey = `sugg-${step.stepKey}`;

            if (!suggestedText) return null;

            return (
              <SpeakingModelSentenceItem
                variant="success"
                section={{
                  type: step.stepKey,
                  label: isNotDone
                    ? "Gợi ý câu mẫu tham khảo (nếu muốn nói thêm)"
                    : "Cách diễn đạt tự nhiên hơn",
                  english: suggestedText,
                  vietnamese: suggestedVi,
                  ipa: suggestedIpa,
                }}
                isActiveAudio={activeSentenceAudio === audioKey}
                onToggleAudio={() => onToggleSentenceAudio(audioKey)}
                headerRight={
                  <button
                    type="button"
                    onClick={() => onCopySentence(suggestedText, audioKey)}
                    className="text-xs text-muted-foreground hover:text-foreground font-medium cursor-pointer"
                  >
                    {copiedKey === audioKey ? "Đã chép" : "Chép câu"}
                  </button>
                }
              />
            );
          })()}
        </div>
      )}
    </Card>
  );
}

export function SpeakingPracticeStepFeedbackList({
  evaluationResult,
  onEditAndReEvaluate,
}: SpeakingPracticeStepFeedbackListProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeSentenceAudio, setActiveSentenceAudio] = useState<string | null>(
    null
  );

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

  const isAllCollapsed = evaluationResult.stepFeedbacks.every(
    (s) => !expandedSteps[s.stepKey]
  );

  const toggleCollapseAll = () => {
    const nextState: Record<string, boolean> = {};
    evaluationResult.stepFeedbacks.forEach((s) => {
      nextState[s.stepKey] = isAllCollapsed;
    });
    setExpandedSteps(nextState);
  };

  const handleCopySentence = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleToggleSentenceAudio = (audioKey: string) => {
    setActiveSentenceAudio((prev) => (prev === audioKey ? null : audioKey));
  };

  return (
    <div className="space-y-5 animate-in fade-in-50 duration-200">
      {/* Header điều khiển gập/mở và sửa lại */}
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
              onClick={onEditAndReEvaluate}
              className="rounded-xl text-sm font-semibold h-9 px-3.5 cursor-pointer shrink-0"
            >
              Sửa lại câu & Chấm lại
            </Button>
          </div>
        </div>
      </Card>

      {/* Danh sách các bước đánh giá */}
      <div className="space-y-3.5">
        {evaluationResult.stepFeedbacks.map((step) => (
          <StepFeedbackCard
            key={step.stepKey}
            step={step}
            isTranscriptionBased={Boolean(
              evaluationResult.transcriptionProvider
            )}
            isExpanded={expandedSteps[step.stepKey] ?? true}
            onToggleExpand={() => toggleStep(step.stepKey)}
            activeSentenceAudio={activeSentenceAudio}
            onToggleSentenceAudio={handleToggleSentenceAudio}
            copiedKey={copiedKey}
            onCopySentence={handleCopySentence}
          />
        ))}
      </div>
    </div>
  );
}
