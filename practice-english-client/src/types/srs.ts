import {
  SrsState,
  SrsRating,
  StudyQueueFilter,
  StudyMode,
  DeckCountsDto,
  DeckSummaryDto,
  DeckWordDto,
  DeckDetailDto,
  StudyCardDto,
  UserVocabProgressDto,
  StudyStreakDto,
} from "./deck";

export {
  SrsState,
  SrsRating,
  StudyQueueFilter,
  StudyMode,
  type DeckCountsDto,
  type DeckSummaryDto,
  type DeckWordDto,
  type DeckDetailDto,
  type StudyCardDto,
  type UserVocabProgressDto,
  type StudyStreakDto,
};

export interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface SRSRatingPreview {
  rating: SrsRating;
  label: string;
  badge: string;
  intervalText: string;
  colorClass: string;
}

export interface SM2Result {
  intervalDays: number;
  repetition: number;
  easeFactor: number;
  nextReviewAt: string;
  state: SrsState;
  previewIntervalText: string;
}

export interface SessionSummaryResult {
  cardsReviewed: number;
  againCount: number;
  hardCount: number;
  goodCount: number;
  easyCount: number;
  durationSeconds: number;
  xpEarned: number;
}

export interface SRSStats {
  dueTodayCount: number;
  newCount: number;
  learningCount: number;
  masteredCount: number;
  totalCards: number;
  retentionRate: number;
  totalReviews: number;
  streakDays: number;
  dailyGoal: number;
  todayReviews: number;
}
