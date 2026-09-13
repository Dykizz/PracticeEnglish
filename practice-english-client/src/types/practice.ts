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
  isAcceptable: boolean;
  score: number; // 0 - 100
  userTranslation: string;
  suggestedAnswer: string;
  alternativeAnswers: string[];
  feedback: {
    overview: string;
    correctedSentence?: string;
    issues?: SentenceIssue[];
  };
}

export interface WritingEvaluationFeedback {
  overview?: string;
  taskResponseFeedback?: string;
  strategicSuggestions?: string;
  issues: SentenceIssue[];
}

export interface WritingEvaluationResult {
  score: number; // 0 - 100
  isAcceptable: boolean;
  finalText: string;
  finalTextVietnamese: string;
  feedback: WritingEvaluationFeedback;
}

export interface EvaluateWritingPayload {
  userContent: string;
}

export type WritingType = "essay" | "email";

export interface EssaySubmissionParams {
  pageNumber?: number;
  pageSize?: number;
  essayId?: string;
}

export interface EssaySubmissionSummary {
  id: string;
  essayId: string;
  essayTitle: string;
  topicName?: string | null;
  score: number;
  isAcceptable: boolean;
  wordCount: number;
  createdAt: string;
}

export interface EssaySubmissionDetail {
  id: string;
  essayId: string;
  essayTitle: string;
  topicName?: string | null;
  userContent: string;
  score: number;
  isAcceptable: boolean;
  wordCount: number;
  feedback: WritingEvaluationFeedback;
  finalText: string;
  finalTextVietnamese?: string;
  createdAt: string;
}

export interface EmailPracticeSubmissionParams {
  pageNumber?: number;
  pageSize?: number;
  emailPracticeId?: string;
}

export interface EmailPracticeSubmissionSummary {
  id: string;
  emailPracticeId: string;
  emailTitle: string;
  sender: string;
  recipient: string;
  score: number;
  isAcceptable: boolean;
  wordCount: number;
  createdAt: string;
}

export interface EmailPracticeSubmissionDetail {
  id: string;
  emailPracticeId: string;
  emailTitle: string;
  sender: string;
  recipient: string;
  userContent: string;
  score: number;
  isAcceptable: boolean;
  wordCount: number;
  feedback: WritingEvaluationFeedback;
  finalText: string;
  finalTextVietnamese?: string;
  createdAt: string;
}

export interface WritingSubmissionParams {
  pageNumber?: number;
  pageSize?: number;
  type?: WritingType;
  targetId?: string;
}

export interface WritingSubmissionSummary {
  id: string;
  targetId: string;
  targetTitle: string;
  topicName?: string | null;
  type: WritingType;
  score: number;
  isAcceptable: boolean;
  wordCount: number;
  createdAt: string;
}

export interface WritingSubmissionDetail {
  id: string;
  targetId: string;
  targetTitle: string;
  topicName?: string | null;
  type: WritingType;
  userContent: string;
  score: number;
  isAcceptable: boolean;
  wordCount: number;
  feedback: WritingEvaluationFeedback;
  finalText: string;
  finalTextVietnamese?: string;
  createdAt: string;
}

