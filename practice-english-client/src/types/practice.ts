export interface SentenceIssue {
  originalText: string;
  correction: string;
  type: "grammar" | "vocabulary" | "spelling" | "punctuation";
  explanation: string;
}

export interface SentenceEvaluationResult {
  isExactMatch?: boolean;
  isAcceptable: boolean;
  similarityScore: number; // 0 - 100
  userTranslation: string;
  suggestedAnswer: string;
  alternativeAnswers: string[];
  feedback: {
    overview: string;
    grammarErrors?: string[];
    vocabularySuggestions?: string[];
    naturalRephrase?: string;
    issues?: SentenceIssue[];
  };
}
