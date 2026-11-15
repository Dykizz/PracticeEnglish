import { PaginationParams } from "./api";
import {
  VocabularyDto,
  CreateVocabularyDto,
  UpdateVocabularyDto,
  PartOfSpeech,
  CefrLevel,
} from "./vocabulary";

export type { CreateVocabularyDto, UpdateVocabularyDto };

export enum SrsState {
  New = "New",
  Learning = "Learning",
  Review = "Review",
  Mastered = "Mastered",
}

export enum SrsRating {
  Again = 1,
  Hard = 2,
  Good = 3,
  Easy = 4,
}

export enum StudyQueueFilter {
  Standard = "standard",
  Learned = "learned",
  Due = "due",
  New = "new",
  All = "all",
}

export enum StudyMode {
  Flashcard = "flashcard",
  Quiz = "quiz",
  Typing = "typing",
  Listening = "listening",
  Random = "random",
}

export enum DeckSortBy {
  CreatedAt = "createdat",
  Title = "title",
  LearnerCount = "learnercount",
}

export enum DeckViewMode {
  Grid = "grid",
  Table = "table",
}

export interface DeckCountsDto {
  total: number;
  due: number;
  newWords: number;
  learning: number;
  mastered: number;
}

export interface DeckSummaryDto {
  id: string;
  title: string;
  description: string;
  category: string;
  color: string;
  isSystem: boolean;
  isPublic: boolean;
  learnerCount: number;
  createdByUserId: string | null;
  createdAt: string;
  counts: DeckCountsDto;
}

export interface DeckWordDto extends VocabularyDto {
  orderIndex: number;

  // Tiến độ học cá nhân
  state: SrsState;
  repetition: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewAt: string | null;
  lastReviewedAt: string | null;
  isDue: boolean;
}

export interface DeckContentStatsDto {
  total: number;
  beginner: number;
  intermediate: number;
  advanced: number;
  nouns: number;
  verbs: number;
  others: number;
  exampleRate: number;
}

export interface DeckDetailDto {
  id: string;
  title: string;
  description: string;
  category: string;
  color: string;
  isSystem: boolean;
  isPublic: boolean;
  learnerCount: number;
  createdByUserId: string | null;
  createdAt: string;
  words: DeckWordDto[];
  counts: DeckCountsDto;
  stats: DeckContentStatsDto;
}

export interface UserVocabProgressDto {
  id?: string;
  vocabularyId: string;
  state: SrsState;
  repetition: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewAt: string | null;
  lastReviewedAt: string | null;
  againCount: number;
}

export interface StudyCardDto {
  vocabulary: VocabularyDto;
  progress: UserVocabProgressDto;
  isDue?: boolean;
  isAgainInSession?: boolean;
}

export interface QuizDistractorItemDto {
  id: string;
  word: string;
  partOfSpeech: PartOfSpeech;
  cefrLevel: CefrLevel;
  vietnameseMeaning: string;
}

export interface StudyStreakDto {
  currentStreak: number;
  longestStreak: number;
  totalReviews: number;
  wordsLearnedCount: number;
  activeDaysCount: number;
  retentionRate: number;
  dailyGoal: number;
  todayReviews: number;
  activityMap: Record<string, number>;
}

export interface UpdateDailyGoalDto {
  dailyGoal: number;
}

export interface DeckParams extends PaginationParams {
  searchTerm?: string;
  category?: string;
  isSystem?: boolean;
  isPublic?: boolean;
  sortBy?: DeckSortBy | "createdat" | "title" | "learnercount";
  isDescending?: boolean;
}

export interface CreateDeckDto {
  title: string;
  description?: string;
  category?: string;
  color?: string;
  isSystem?: boolean;
  isPublic?: boolean;
}

export type UpdateDeckDto = CreateDeckDto;

export interface AddWordsToDeckDto {
  words: CreateVocabularyDto[];
}

export interface AddWordsByIdsDto {
  vocabularyIds: string[];
}

export interface RecordStudyRatingDto {
  vocabularyId: string;
  rating: SrsRating;
  deckId?: string;
}

export interface ReorderDeckWordsDto {
  items: Array<{
    vocabularyId: string;
    orderIndex: number;
  }>;
}

export interface UpdateWordProgressStateDto {
  state: SrsState;
}

// Các bí danh kiểu (Type Aliases)
export type CreateDeckPayload = CreateDeckDto;
export type UpdateDeckPayload = UpdateDeckDto;
export type AddWordsToDeckPayload = AddWordsToDeckDto;
export type RecordStudyRatingPayload = RecordStudyRatingDto;
export type ReorderDeckWordsPayload = ReorderDeckWordsDto;
export type UpdateWordProgressStatePayload = UpdateWordProgressStateDto;

