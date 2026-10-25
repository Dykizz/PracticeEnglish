"use client";

import React from "react";
import { SpeakingStepsEvaluationResult } from "@/types/speaking-practice";
import { SpeakingPracticeDraftForm } from "./SpeakingPracticeDraftForm";
import { SpeakingPracticeStepFeedbackList } from "./SpeakingPracticeStepFeedbackList";

export interface SpeakingPracticePracticeViewProps {
  practiceId: string;
  userDraftSentences: Record<string, string>;
  setUserDraftSentences: React.Dispatch<
    React.SetStateAction<Record<string, string>>
  >;
  onSwitchToAnalysis: () => void;
  evaluationResult: SpeakingStepsEvaluationResult | null;
  setEvaluationResult: React.Dispatch<
    React.SetStateAction<SpeakingStepsEvaluationResult | null>
  >;
  isEditingAfterEvaluation: boolean;
  setIsEditingAfterEvaluation: React.Dispatch<React.SetStateAction<boolean>>;
}

/**
 * Container điều hướng giữa Màn hình Soạn thảo câu (DraftForm)
 * và Màn hình Xem kết quả đánh giá 5 bước (StepFeedbackList).
 */
export function SpeakingPracticePracticeView({
  practiceId,
  userDraftSentences,
  setUserDraftSentences,
  onSwitchToAnalysis,
  evaluationResult,
  setEvaluationResult,
  isEditingAfterEvaluation,
  setIsEditingAfterEvaluation,
}: SpeakingPracticePracticeViewProps) {
  if (!evaluationResult || isEditingAfterEvaluation) {
    return (
      <SpeakingPracticeDraftForm
        practiceId={practiceId}
        userDraftSentences={userDraftSentences}
        setUserDraftSentences={setUserDraftSentences}
        onSwitchToAnalysis={onSwitchToAnalysis}
        hasEvaluatedBefore={Boolean(evaluationResult)}
        onViewResults={() => setIsEditingAfterEvaluation(false)}
        onEvaluationSuccess={(result) => {
          setEvaluationResult(result);
          setIsEditingAfterEvaluation(false);
        }}
      />
    );
  }

  return (
    <SpeakingPracticeStepFeedbackList
      evaluationResult={evaluationResult}
      onEditAndReEvaluate={() => setIsEditingAfterEvaluation(true)}
    />
  );
}
