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
  isAcceptable: boolean;
  score: number;
  userTranslation: string;
  suggestedAnswer: string;
  feedback: {
    overview: string;
    issues?: SentenceIssue[];
  };
}

export interface EvaluateSentenceRequestDto {
  sentenceId: string;
  userTranslation: string;
}

export interface WritingCriteriaScores {
  taskAchievement: number;
  taskAchievementFeedback?: string;
  coherenceCohesion: number;
  coherenceCohesionFeedback?: string;
  lexicalResource: number;
  lexicalResourceFeedback?: string;
  grammaticalAccuracy: number;
  grammaticalAccuracyFeedback?: string;
}

export interface WritingEvaluationFeedback {
  criteriaScores?: WritingCriteriaScores;
  overview?: string;
  taskResponseFeedback?: string;
  strategicSuggestions?: string;
  issues: SentenceIssue[];
}

export interface WritingEvaluationResult {
  score: number;
  isAcceptable: boolean;
  finalText: string;
  finalTextVietnamese: string;
  feedback: WritingEvaluationFeedback;
}

export interface EvaluateWritingRequestDto {
  userContent: string;
}

