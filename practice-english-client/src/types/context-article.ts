import { PaginationParams } from "./api";

export enum ArticleLevel {
  Beginner = "Beginner",
  Intermediate = "Intermediate",
  Advanced = "Advanced",
}

export const ARTICLE_LEVEL_LABELS: Record<ArticleLevel, string> = {
  [ArticleLevel.Beginner]: "Beginner (A1 - A2)",
  [ArticleLevel.Intermediate]: "Intermediate (B1 - B2)",
  [ArticleLevel.Advanced]: "Advanced (C1 - C2)",
};

export enum CefrLevel {
  A1 = "A1",
  A2 = "A2",
  B1 = "B1",
  B2 = "B2",
  C1 = "C1",
  C2 = "C2",
}

export enum PartOfSpeech {
  Noun = "Noun",
  Verb = "Verb",
  Adjective = "Adjective",
  Adverb = "Adverb",
  Phrase = "Phrase",
  Idiom = "Idiom",
}

export interface ContextSentenceDto {
  id: string;
  paragraphIndex: number;
  orderIndex: number;
  englishText: string;
  vietnameseText: string;
  audioUrl?: string | null;
}

export interface ContextArticleSummaryDto {
  id: string;
  topicId: string;
  topicName: string;
  topicSlug: string;
  slug: string;
  titleEn: string;
  titleVi: string;
  level: ArticleLevel;
  readTimeMinutes: number;
  wordCount: number;
  summary: string;
  totalSentences: number;
  totalVocabularies: number;
  isPublished: boolean;
  createdAt: string;
}

export interface ContextArticleStatsDto {
  totalArticles: number;
  totalPublishedArticles: number;
  totalVocabularies: number;
  totalSentences: number;
  averageReadTimeMinutes: number;
}

export interface VocabularyDto {
  id: string;
  word: string;
  phonetic?: string | null;
  partOfSpeech: PartOfSpeech;
  cefrLevel: CefrLevel;
  vietnameseMeaning: string;
  englishDefinition?: string | null;
  example?: string | null;
  exampleVi?: string | null;
  collocations: string[];
  mnemonic?: string | null;
  exampleAudioUrl?: string | null;
  audioUrl?: string | null;
  createdAt?: string;
}

export interface VocabularySuggestionDto {
  id: string;
  word: string;
  phonetic?: string | null;
  partOfSpeech: PartOfSpeech;
  cefrLevel: CefrLevel;
  vietnameseMeaning: string;
}

export interface ContextArticleDetailDto extends ContextArticleSummaryDto {
  sentences: ContextSentenceDto[];
  vocabularies: VocabularyDto[];
  vocabularyIds: string[];
}

export interface CreateContextSentencePayload {
  paragraphIndex: number;
  orderIndex: number;
  englishText: string;
  vietnameseText: string;
  audioUrl?: string | null;
}

export interface CreateVocabularyPayload {
  word: string;
  phonetic?: string | null;
  partOfSpeech: PartOfSpeech;
  cefrLevel: CefrLevel;
  vietnameseMeaning: string;
  englishDefinition?: string | null;
  example?: string | null;
  exampleVi?: string | null;
  collocations?: string[];
  mnemonic?: string | null;
  exampleAudioUrl?: string | null;
  audioUrl?: string | null;
}

export type UpdateVocabularyPayload = CreateVocabularyPayload;

export type CreateVocabularyDto = CreateVocabularyPayload;
export type UpdateVocabularyDto = UpdateVocabularyPayload;

export interface CreateContextArticlePayload {
  topicId: string;
  slug?: string | null;
  titleEn: string;
  titleVi: string;
  level: ArticleLevel;
  readTimeMinutes?: number;
  wordCount?: number;
  summary: string;
  vocabularyIds?: string[];
  vocabularies?: CreateVocabularyPayload[];
  isPublished?: boolean;
  sentences: CreateContextSentencePayload[];
}

export type UpdateContextArticlePayload = CreateContextArticlePayload;

export interface ContextArticleParams extends PaginationParams {
  topicSlug?: string;
  topicId?: string;
  level?: ArticleLevel;
  searchTerm?: string;
  isPublished?: boolean;
  sortBy?: string;
  isDescending?: boolean;
}

export interface VocabularyParams extends PaginationParams {
  searchTerm?: string;
  cefrLevel?: CefrLevel;
  partOfSpeech?: PartOfSpeech;
  sortBy?: string;
  isDescending?: boolean;
}

