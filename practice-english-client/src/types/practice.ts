export interface VocabularyHint {
  word: string;
  meaning: string;
  type?: string | null;
}

export interface GrammarHint {
  pattern: string;
  usage: string;
}

export interface SentenceIssue {
  originalText: string;
  correction: string;
  type: "grammar" | "vocabulary" | "spelling" | "punctuation";
  explanation: string;
}

export interface SentenceEvaluationResult {
  isExactMatch?: boolean;
  isAcceptable: boolean;
  score: number; // 0 - 100
  userTranslation: string;
  suggestedAnswer: string;
  alternativeAnswers: string[];
  feedback: {
    overview: string;
    scoreExplanation?: string;
    toneAssessment?: string;
    grammarErrors?: string[];
    vocabularySuggestions?: string[];
    naturalRephrase?: string;
    naturalRephraseVietnamese?: string;
    issues?: SentenceIssue[];
  };
}
