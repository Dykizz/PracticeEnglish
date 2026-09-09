import { PaginationParams } from "./api";
import { VocabularyHint, GrammarHint } from "./practice";

export type { VocabularyHint, GrammarHint };

export interface EssaySentenceDto {
  id: string;
  orderIndex: number;
  vietnameseText: string;
  englishText: string;
  alternativeAnswers: string[];
  vocabularyHints: VocabularyHint[];
  grammarHints: GrammarHint[];
}

export interface UserProgressDto {
  lastCompletedSentenceIndex: number;
  isCompleted: boolean;
  lastPracticedAt?: string | null;
}

export interface EssaySummaryDto {
  id: string;
  topicId: string;
  title: string;
  englishPrompt: string;
  vietnamesePrompt: string;
  totalSentences: number;
  userProgress?: UserProgressDto | null;
}

export interface EssayDetailDto {
  id: string;
  topicId: string;
  topicName: string;
  title: string;
  englishPrompt: string;
  vietnamesePrompt: string;
  fullEnglishEssay: string;
  fullVietnameseEssay: string;
  totalSentences: number;
  userProgress?: UserProgressDto | null;
  sentences: EssaySentenceDto[];
}

export interface EssayParams extends PaginationParams {
  topicSlug?: string;
  searchTerm?: string;
}
