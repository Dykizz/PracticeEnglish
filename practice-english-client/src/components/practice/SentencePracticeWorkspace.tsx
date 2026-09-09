"use client";

import { SentencePromptCard } from "./SentencePromptCard";
import { TranslationInput } from "./TranslationInput";
import { EvaluationResultCard } from "./EvaluationResultCard";
import { PracticeHintsSidebar } from "./PracticeHintsSidebar";
import { VocabularyHint, GrammarHint, SentenceEvaluationResult } from "@/types/practice";

interface SentencePracticeWorkspaceProps {
  currentSentence: {
    id: string;
    vietnameseText: string;
    vocabularyHints?: VocabularyHint[];
    grammarHints?: GrammarHint[];
  };
  totalSentences: number;
  currentIndex: number;
  inputText: string;
  onInputChange: (value: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  evaluationResult: SentenceEvaluationResult | null;
  onRetry: () => void;
  onNext: () => void;
}

export function SentencePracticeWorkspace({
  currentSentence,
  totalSentences,
  currentIndex,
  inputText,
  onInputChange,
  onSubmit,
  isSubmitting,
  evaluationResult,
  onRetry,
  onNext,
}: SentencePracticeWorkspaceProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Không gian luyện dịch câu */}
      <div className="lg:col-span-7 xl:col-span-8 space-y-5">
        <SentencePromptCard vietnameseText={currentSentence.vietnameseText} />

        {!evaluationResult ? (
          <TranslationInput
            value={inputText}
            onChange={onInputChange}
            onSubmit={onSubmit}
            isSubmitting={isSubmitting}
          />
        ) : (
          <EvaluationResultCard
            result={evaluationResult}
            onRetry={onRetry}
            onNext={onNext}
            isLastSentence={currentIndex >= totalSentences}
          />
        )}
      </div>

      {/* Thanh bên gợi ý từ vựng & ngữ pháp */}
      <div className="lg:col-span-5 xl:col-span-4 space-y-4 lg:sticky lg:top-20">
        <PracticeHintsSidebar
          vocabularyHints={currentSentence.vocabularyHints}
          grammarHints={currentSentence.grammarHints}
        />
      </div>
    </div>
  );
}
