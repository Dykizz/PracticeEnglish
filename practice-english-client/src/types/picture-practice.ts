import { PaginationParams } from "./api";
import { SentenceIssue } from "./practice";

export interface PictureSentenceDto {
  id: string;
  orderIndex: number;
  imageUrl: string;
  firstWord: string;
  secondWord: string;
  sampleAnswers: PictureSampleAnswerItem[];
  explanation?: string | null;
}

export interface UserPictureSetProgressDto {
  lastCompletedIndex: number;
  isCompleted: boolean;
  lastPracticedAt?: string | null;
}

export interface PicturePracticeSetSummaryDto {
  id: string;
  topicId?: string | null;
  topicName?: string | null;
  title: string;
  totalQuestions: number;
  createdAt: string;
  userProgress?: UserPictureSetProgressDto | null;
}

export interface PicturePracticeSetDetailDto {
  id: string;
  topicId?: string | null;
  topicName?: string | null;
  title: string;
  totalQuestions: number;
  createdAt: string;
  userProgress?: UserPictureSetProgressDto | null;
  sentences: PictureSentenceDto[];
}

export interface PictureSetParams extends PaginationParams {
  topicSlug?: string;
  searchTerm?: string;
}

export interface EvaluatePictureSentenceRequest {
  sentenceId: string;
  userAnswer: string;
}

export interface PictureSampleAnswerItem {
  english: string;
  vietnamese: string;
}

export interface PictureEvaluationFeedback {
  overview: string;
  scoreExplanation?: string;
  grammarErrors: string[];
  vocabularySuggestions: string[];
  naturalRephrase: string;
  naturalRephraseVietnamese: string;
  issues: SentenceIssue[];
}

export interface PictureSentenceEvaluationResult {
  score: number; // 0, 1, 2, 3
  isAcceptable: boolean;
  bothWordsUsed: boolean;
  userAnswer: string;
  sampleAnswers: PictureSampleAnswerItem[];
  feedback: PictureEvaluationFeedback;
}
