import {
  CefrLevel,
  PartOfSpeech,
  ToeicExamMode,
  ToeicExamSource,
  ToeicExplanation,
  ToeicOptionChoice,
  ToeicPartNumber,
  ToeicScoreBand,
  ToeicSectionType,
} from "./toeic";

export type { CefrLevel, PartOfSpeech };

export {
  ToeicExamMode,
  ToeicExamSource,
  ToeicOptionChoice,
  ToeicPartNumber,
  ToeicSectionType,
};

// 1. DTO danh sách đề thi (/toeic)

export interface ToeicExamQueryParams {
  pageNumber?: number;
  pageSize?: number;
  source?: ToeicExamSource;
  year?: number;
  searchTerm?: string;
  isPublished?: boolean;
}

export interface ToeicCatalogDto {
  id: string;
  slug: string;
  title: string;
  description: string;
  source: ToeicExamSource;
  year: number;
  durationMinutes: number;
  totalQuestions: number;
  participantsCount: number;
  availableParts: ToeicPartNumber[];
  isPublished: boolean;
  userHighestScore?: number | null;
  hasActiveSession: boolean;
  totalDictationSentences?: number;
  dictationCompletedCount?: number;
  dictationLastPracticedAt?: string | null;
}

// 2. DTO làm bài & luyện tập (/toeic/[id])

export interface ToeicEvidenceRegionDto {
  sentenceId: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string | null;
}

export interface ToeicTranscriptSentenceDto {
  id: string;
  orderIndex?: number;
  speaker?: string | null;
  englishText: string;
  vietnameseText: string;
  startSeconds?: number | null;
  endSeconds?: number | null;
}

export interface ToeicVocabularyItemDto {
  id: string;
  word: string;
  phonetic?: string | null;
  partOfSpeech: PartOfSpeech;
  cefrLevel: CefrLevel;
  vietnameseMeaning: string;
  englishDefinition?: string | null;
  exampleEn?: string | null;
  exampleVi?: string | null;
  collocations?: string[];
  mnemonic?: string | null;
}

export interface ToeicExamDocumentDto {
  id: string;
  passageIndex?: number | null;
  title?: string | null;
  content: string;
  contentHtmlEn?: string | null;
  contentHtmlVi?: string | null;
  imageUrl?: string | null;
  imageAlt?: string | null;
  evidenceRegions?: ToeicEvidenceRegionDto[];
  sentences?: ToeicTranscriptSentenceDto[];
}

export interface ToeicExamOptionDto {
  key: ToeicOptionChoice;
  text: string;
  translation?: string | null;
}

export interface ToeicExamQuestionDto {
  id: string;
  questionNumber: number;
  partNumber: ToeicPartNumber;
  promptEn: string;
  promptVi?: string | null;
  options: ToeicExamOptionDto[];
  correctChoice?: ToeicOptionChoice | null;
  evidenceSentenceIds?: string[];
  explanation?: ToeicExplanation | null;
  vocabularies?: ToeicVocabularyItemDto[];
  userChoice?: ToeicOptionChoice | null;
  isCorrect?: boolean | null;
  isFlagged?: boolean;
}

export interface ToeicExamGroupDto {
  id: string;
  groupCode?: string;
  partNumber: ToeicPartNumber;
  orderIndex: number;
  audioUrl?: string | null;
  imageUrl?: string | null;
  imageAlt?: string | null;
  passageText?: string | null;
  documents: ToeicExamDocumentDto[];
  transcriptSentences?: ToeicTranscriptSentenceDto[];
  evidenceRegions?: ToeicEvidenceRegionDto[];
  vocabularies?: ToeicVocabularyItemDto[];
  questions: ToeicExamQuestionDto[];
}

export interface ToeicExamDetailDto {
  id: string;
  slug: string;
  title: string;
  description: string;
  source: ToeicExamSource;
  year: number;
  durationMinutes: number;
  totalQuestions: number;
  audioUrl?: string | null;
  isPublished?: boolean;
  isStructureLocked?: boolean;
  availableParts: ToeicPartNumber[];
  groups: ToeicExamGroupDto[];
}

// 3. DTO kết quả & xem lại bài làm (/toeic/[id]/result/[submissionId])

export interface ToeicPartPerformanceDto {
  partNumber: ToeicPartNumber;
  section?: ToeicSectionType;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  accuracyPercentage: number;
  timeSpentSeconds?: number;
}

export interface ToeicSubmissionSummaryDto {
  id: string;
  examId: string;
  examSlug: string;
  examTitle: string;
  mode: ToeicExamMode;
  selectedParts: ToeicPartNumber[];
  completedAt: string;
  durationSpentSeconds: number;
  totalScore: number;
  listeningScore: number;
  readingScore: number;
  listeningRaw: number;
  readingRaw: number;
  correctCount: number;
  totalQuestions: number;
  accuracyPercentage: number;
  cefrLevel: CefrLevel;
  proficiencySummary: string;
  partPerformance: ToeicPartPerformanceDto[];
}

export interface ToeicReviewDto {
  examId: string;
  slug: string;
  title: string;
  audioUrl?: string | null;
  submission: ToeicSubmissionSummaryDto;
  groups: ToeicExamGroupDto[];
}

export interface ToeicScoreTrendPointDto {
  submissionId: string;
  completedAt: string;
  totalScore: number;
  listeningScore: number;
  readingScore: number;
  accuracyPercentage: number;
}

export interface ToeicPartAggregateStatDto {
  partNumber: ToeicPartNumber;
  correct: number;
  total: number;
  accuracy: number;
  avgSecondsPerQuestion?: number | null;
}

export interface ToeicPartAccuracyByModeDto<T = ToeicPartAggregateStatDto> {
  all: T[];
  full: T[];
  practice: T[];
}

export interface ToeicExamAnalyticsDto {
  examId: string;
  attemptsCount: number;
  fullAttemptsCount: number;
  bestTotalScore: number;
  latestFullScore: number | null;
  latestFullDelta: number | null;
  bestListeningScore: number;
  bestReadingScore: number;
  avgAccuracy: number;
  fullScoreTrend: ToeicScoreTrendPointDto[];
  partAccuracy: ToeicPartAccuracyByModeDto;
}

// 4. DTO lưu phiên làm bài & nộp bài

export interface SaveToeicSessionRequest {
  mode: ToeicExamMode;
  selectedParts: ToeicPartNumber[];
  currentQuestionNumber: number;
  remainingTimeSeconds: number;
  elapsedTimeSeconds: number;
  totalDurationSeconds: number;
  answers: Record<number, ToeicOptionChoice | null>;
  flags: number[];
  partTimeSpentSeconds?: Record<number, number>;
}

export interface SubmitToeicExamRequest {
  mode: ToeicExamMode;
  selectedParts: ToeicPartNumber[];
  durationSpentSeconds: number;
  answers: Record<number, ToeicOptionChoice | null>;
  flags: number[];
  partTimeSpentSeconds?: Record<number, number>;
}

export interface ToeicSessionStateDto {
  id: string;
  examId: string;
  mode: ToeicExamMode;
  selectedParts: ToeicPartNumber[];
  currentQuestionNumber: number;
  remainingTimeSeconds: number;
  elapsedTimeSeconds: number;
  totalDurationSeconds: number;
  answers: Record<number, ToeicOptionChoice | null>;
  flags: number[];
  partTimeSpentSeconds?: Record<number, number>;
  startedAt: string;
  lastActiveAt: string;
  isSubmitted: boolean;
}

// 5. DTO quản trị (tạo/cập nhật đề thi)

export interface UpsertToeicQuestionOptionDto {
  choice: ToeicOptionChoice;
  textEn: string;
  textVi?: string | null;
  distractorExplanation?: string | null;
}

export interface UpsertToeicQuestionDto {
  questionNumber: number;
  promptEn: string;
  promptVi?: string | null;
  correctChoice: ToeicOptionChoice;
  evidenceSentenceIds: string[];
  options: UpsertToeicQuestionOptionDto[];
  explanation: ToeicExplanation;
  targetVocabularies?: ToeicVocabularyItemDto[];
}

export interface UpsertToeicSentenceDto {
  id: string;
  index: number;
  speaker?: string | null;
  englishText: string;
  vietnameseText: string;
  audioStartSeconds?: number | null;
  audioEndSeconds?: number | null;
}

export interface UpsertToeicPassageDto {
  id: string;
  passageIndex?: number | null;
  title?: string | null;
  content: string;
  htmlContent?: string | null;
  htmlContentVi?: string | null;
  imageUrl?: string | null;
  imageAlt?: string | null;
  evidenceRegions?: ToeicEvidenceRegionDto[];
  bilingualSentences?: UpsertToeicSentenceDto[];
}

export interface UpsertToeicGroupDto {
  groupCode: string;
  partNumber: ToeicPartNumber;
  orderIndex: number;
  title?: string | null;
  instructions?: string | null;
  audioUrl?: string | null;
  imageUrl?: string | null;
  imageAlt?: string | null;
  passageText?: string | null;
  passages?: UpsertToeicPassageDto[];
  transcriptSentences?: ToeicTranscriptSentenceDto[];
  evidenceRegions?: ToeicEvidenceRegionDto[];
  targetVocabularies?: ToeicVocabularyItemDto[];
  questions: UpsertToeicQuestionDto[];
}

export interface UpsertToeicExamRequest {
  slug: string;
  title: string;
  description: string;
  source: ToeicExamSource;
  year: number;
  durationMinutes: number;
  audioUrl?: string | null;
  availableParts?: ToeicPartNumber[];
  isPublished: boolean;
  groups: UpsertToeicGroupDto[];
}

// 5. DTO Thống kê TOEIC Exam Analytics

export enum ToeicAnalyticsTimeRange {
  SevenDays = "7d",
  ThirtyDays = "30d",
  NinetyDays = "90d",
  All = "all",
  Custom = "custom",
}

export interface ToeicAnalyticsDateFilterParams {
  fromDate?: string;
  toDate?: string;
  tzOffsetMinutes?: number;
}

export interface ToeicQuestionsQueryParams extends ToeicAnalyticsDateFilterParams {
  mode?: ToeicExamMode;
}

export interface ToeicSubmissionsQueryParams extends ToeicAnalyticsDateFilterParams {
  mode?: ToeicExamMode;
  pageNumber?: number;
  pageSize?: number;
}

export interface ToeicScoreBandStatDto {
  band: ToeicScoreBand;
  count: number;
  percentage: number;
}

export interface ToeicDailyTrendPointDto {
  dateLabel: string;
  date: string;
  fullCount: number;
  practiceCount: number;
  avgAccuracy: number;
}

export interface ToeicPartStatDto {
  partNumber: ToeicPartNumber;
  accuracy: number;
  attempts: number;
  avgSecondsPerQuestion?: number | null;
}

export interface ToeicOverviewKpisDto {
  totalSubmissions: number;
  fullSubmissions: number;
  practiceSubmissions: number;
  uniqueLearners: number;
  learnerGrowthPercent: number | null;
  activeInProgress: number;
  avgFullScore: number;
  medianFullScore: number;
  avgListeningScore: number;
  avgReadingScore: number;
  avgAccuracy: number;
  fullCompletionRate: number;
  avgFullDurationMinutes: number;
}

export interface ToeicOverviewAnalyticsDto {
  kpis: ToeicOverviewKpisDto;
  scoreDistribution: ToeicScoreBandStatDto[];
  dailyTrend: ToeicDailyTrendPointDto[];
  partAccuracyByMode: ToeicPartAccuracyByModeDto<ToeicPartStatDto>;
}

export interface ToeicQuestionStatDto {
  questionNumber: number;
  partNumber: ToeicPartNumber;
  correctChoice: ToeicOptionChoice;
  accuracy: number;
  wrongRate: number;
  skipRate: number;
  choiceDistribution: Partial<Record<ToeicOptionChoice, number>>;
  topDistractor: ToeicOptionChoice | null;
  topDistractorRate: number;
  attemptsCount: number;
}

export interface ToeicQuestionAnalyticsDto {
  questionStats: ToeicQuestionStatDto[];
  lowestAccuracyQuestions: ToeicQuestionStatDto[];
}

export interface ToeicRecentSubmissionDto {
  id: string;
  learnerName: string;
  learnerEmail: string;
  mode: ToeicExamMode;
  selectedParts: ToeicPartNumber[];
  totalScore: number | null;
  listeningScore: number | null;
  readingScore: number | null;
  accuracyPercentage: number;
  durationMinutes: number;
  completedAt: string;
}

export interface SaveToeicDictationSentenceRequest {
  sentenceId: string;
  partNumber: number;
}

export interface ToeicDictationProgressDto {
  examId: string;
  completedSentenceIds: string[];
  completedCount: number;
  lastPartNumber?: number | null;
  lastSentenceId?: string | null;
  lastPracticedAt?: string | null;
}

export interface ToeicWrongAnswerQueryParams {
  pageNumber?: number;
  pageSize?: number;
  examId?: string;
  partNumber?: ToeicPartNumber;
  sortBy?: "recent" | "mostWrong";
}

export interface ToeicWrongAnswerDrillQueryParams {
  examId?: string;
  partNumber?: ToeicPartNumber;
  questionId?: string;
  limit?: number;
}

export interface ToeicWrongPartCountDto {
  partNumber: ToeicPartNumber;
  count: number;
}

export interface ToeicWrongExamCountDto {
  examId: string;
  examTitle: string;
  examSlug: string;
  count: number;
}

export interface ToeicWrongAnswerSummaryDto {
  totalCount: number;
  byPart: ToeicWrongPartCountDto[];
  byExam: ToeicWrongExamCountDto[];
}

export interface ToeicWrongQuestionItemDto {
  id: string;
  questionId: string;
  examId: string;
  examTitle: string;
  examSlug: string;
  partNumber: ToeicPartNumber;
  questionNumber: number;
  promptEn: string;
  correctChoice: ToeicOptionChoice;
  lastSelectedChoice?: ToeicOptionChoice | null;
  wrongCount: number;
  lastWrongAt: string;
}

export interface ToeicWrongAnswerDrillGroupDto {
  examId: string;
  examTitle: string;
  examSlug: string;
  examAudioUrl?: string | null;
  group: ToeicExamGroupDto;
}

export interface ToeicWrongQuestionMetaDto {
  wrongCount: number;
  lastSelectedChoice?: ToeicOptionChoice | null;
  lastWrongAt: string;
}

export interface ToeicWrongAnswerDrillDto {
  totalMatching: number;
  groups: ToeicWrongAnswerDrillGroupDto[];
  wrongMeta: Record<string, ToeicWrongQuestionMetaDto>;
}

export interface WrongAnswerAttemptItem {
  questionId: string;
  selectedChoice: ToeicOptionChoice;
}

export interface SubmitWrongAnswerAttemptRequest {
  attempts: WrongAnswerAttemptItem[];
}

export interface ToeicWrongAnswerAttemptItemResultDto {
  questionId: string;
  isCorrect: boolean;
  correctChoice: ToeicOptionChoice;
  selectedChoice: ToeicOptionChoice;
  removedFromNotebook: boolean;
  wrongCount: number;
  remainingCorrectToRemove: number;
}

export interface ToeicWrongAnswerAttemptResultDto {
  results: ToeicWrongAnswerAttemptItemResultDto[];
  removedCount: number;
  stillWrongCount: number;
}
