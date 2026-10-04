export type VocabType =
  | "n"
  | "np"
  | "v"
  | "vp"
  | "adj"
  | "adv"
  | "phr"
  | "coll"
  | "idiom"
  | "phrv"
  | "prep"
  | "conj";

export const VOCAB_TYPE_OPTIONS: { value: VocabType; label: string; desc: string }[] = [
  { value: "n", label: "n", desc: "Danh từ (Noun)" },
  { value: "np", label: "np", desc: "Cụm danh từ (Noun Phrase)" },
  { value: "v", label: "v", desc: "Động từ (Verb)" },
  { value: "vp", label: "vp", desc: "Cụm động từ (Verb Phrase)" },
  { value: "adj", label: "adj", desc: "Tính từ (Adjective)" },
  { value: "adv", label: "adv", desc: "Trạng từ (Adverb)" },
  { value: "phr", label: "phr", desc: "Cụm từ (Phrase)" },
  { value: "coll", label: "coll", desc: "Cụm cố định (Collocation)" },
  { value: "idiom", label: "idiom", desc: "Thành ngữ (Idiom)" },
  { value: "phrv", label: "phrv", desc: "Cụm động từ (Phrasal Verb)" },
  { value: "prep", label: "prep", desc: "Giới từ (Preposition)" },
  { value: "conj", label: "conj", desc: "Liên từ (Conjunction)" },
];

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

