import { PaginationParams } from "./api";
import { GrammarHint, VocabularyHint } from "./essay";

export interface UserEmailPracticeProgressDto {
  lastCompletedSentenceIndex: number;
  isCompleted: boolean;
  lastPracticedAt?: string | null;
}

export interface EmailPracticeSentenceDto {
  id: string;
  orderIndex: number;
  vietnameseText: string;
  englishText: string;
  alternativeAnswers: string[];
  vocabularyHints: VocabularyHint[];
  grammarHints: GrammarHint[];
}

export interface EmailPracticeSummaryDto {
  id: string;
  title: string;
  sender: string;
  recipient: string;
  subject: string;
  totalSentences: number;
  totalSubmissions?: number;
  createdAt: string;
  userProgress?: UserEmailPracticeProgressDto | null;
}

export interface EmailPracticeDetailDto {
  id: string;
  title: string;
  sender: string;
  recipient: string;
  subject: string;
  incomingEmail: string;
  directions: string[];
  fullEnglishResponse: string;
  fullVietnameseResponse: string;
  totalSentences: number;
  createdAt: string;
  userProgress?: UserEmailPracticeProgressDto | null;
  sentences: EmailPracticeSentenceDto[];
}

export interface EmailPracticeParams extends PaginationParams {
  searchTerm?: string;
  sortBy?: string;
  isDescending?: boolean;
}

export interface EvaluateEmailSentencePayload {
  sentenceId: string;
  userTranslation: string;
}

export interface CreateEmailPracticeSentencePayload {
  orderIndex: number;
  vietnameseText: string;
  englishText: string;
  alternativeAnswers: string[];
  vocabularyHints: VocabularyHint[];
  grammarHints: GrammarHint[];
}

export interface CreateEmailPracticePayload {
  title: string;
  sender: string;
  recipient: string;
  subject: string;
  incomingEmail: string;
  directions: string[];
  fullEnglishResponse: string;
  fullVietnameseResponse: string;
  sentences: CreateEmailPracticeSentencePayload[];
}

export type UpdateEmailPracticePayload = CreateEmailPracticePayload;

export interface GenerateEmailAiPayload {
  category?: string;
  prompt: string;
}

export interface GeneratedEmailResultDto {
  title: string;
  sender: string;
  recipient: string;
  subject: string;
  incomingEmail: string;
  directions: string[];
  fullEnglishResponse: string;
  fullVietnameseResponse: string;
  sentences: CreateEmailPracticeSentencePayload[];
}
