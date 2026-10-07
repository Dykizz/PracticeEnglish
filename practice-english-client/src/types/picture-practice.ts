import { PaginationParams } from "./api";
import { SentenceIssue } from "./practice";

export interface PictureSentenceDto {
  id: string;
  orderIndex: number;
  imageUrl: string;
  contextDescription: string;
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
  totalSubmissions: number;
  createdAt: string;
  userProgress?: UserPictureSetProgressDto | null;
}

export interface PicturePracticeSetDetailDto {
  id: string;
  topicId?: string | null;
  topicName?: string | null;
  title: string;
  totalQuestions: number;
  totalSubmissions: number;
  createdAt: string;
  userProgress?: UserPictureSetProgressDto | null;
  sentences: PictureSentenceDto[];
}

export interface PictureSetParams extends PaginationParams {
  topicSlug?: string;
  searchTerm?: string;
  sortBy?: string;
  isDescending?: boolean;
}

export interface CreatePictureSentencePayload {
  orderIndex: number;
  imageUrl: string;
  contextDescription: string;
  firstWord: string;
  secondWord: string;
  sampleAnswers: PictureSampleAnswerItem[];
  explanation?: string | null;
}

export interface CreatePicturePracticeSetPayload {
  topicId?: string | null;
  title: string;
  sentences: CreatePictureSentencePayload[];
}

export type UpdatePicturePracticeSetPayload = CreatePicturePracticeSetPayload;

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

export interface PictureSentenceSubmissionAnswerDto {
  sentenceId: string;
  orderIndex: number;
  userAnswer: string;
  score: number;
  bothWordsUsed: boolean;
  overview: string;
  scoreExplanation?: string;
  naturalRephrase: string;
  naturalRephraseVietnamese: string;
}

export interface SubmitPicturePracticeSetPayload {
  answers: PictureSentenceSubmissionAnswerDto[];
}

export interface GeneratePictureSentencePayload {
  imageUrl: string;
  firstWord?: string;
  secondWord?: string;
}

export interface GeneratedPictureSentenceResult {
  contextDescription: string;
  firstWord: string;
  secondWord: string;
  sampleAnswers: PictureSampleAnswerItem[];
  explanation: string;
}

