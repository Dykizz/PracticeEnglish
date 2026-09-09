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
}

export interface EvaluateEmailSentencePayload {
  sentenceId: string;
  userTranslation: string;
}
