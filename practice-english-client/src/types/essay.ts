import { PaginationParams } from "./api";
import { VocabularyHint, GrammarHint, VocabType, VOCAB_TYPE_OPTIONS } from "./practice";

export type { VocabularyHint, GrammarHint, VocabType };
export { VOCAB_TYPE_OPTIONS };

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
  totalSubmissions: number;
  createdAt: string;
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

export interface CreateEssaySentencePayload {
  orderIndex: number;
  vietnameseText: string;
  englishText: string;
  alternativeAnswers: string[];
  vocabularyHints: VocabularyHint[];
  grammarHints: GrammarHint[];
}

export interface CreateEssayPayload {
  topicId: string;
  title: string;
  englishPrompt: string;
  vietnamesePrompt: string;
  fullEnglishEssay: string;
  fullVietnameseEssay: string;
  sentences: CreateEssaySentencePayload[];
}

export interface UpdateEssayPayload {
  topicId: string;
  title: string;
  englishPrompt: string;
  vietnamesePrompt: string;
  fullEnglishEssay: string;
  fullVietnameseEssay: string;
  sentences: CreateEssaySentencePayload[];
}

export interface EssayParams extends PaginationParams {
  topicSlug?: string;
  searchTerm?: string;
  sortBy?: string;
  isDescending?: boolean;
}

export interface GenerateEssayAiPayload {
  topicId: string;
  prompt: string;
}

export interface GeneratedEssayResultDto {
  topicId: string;
  title: string;
  englishPrompt: string;
  vietnamesePrompt: string;
  fullEnglishEssay: string;
  fullVietnameseEssay: string;
  sentences: CreateEssaySentencePayload[];
}
