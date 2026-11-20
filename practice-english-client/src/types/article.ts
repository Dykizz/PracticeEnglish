import { PaginationParams } from "./api";
import { GrammarHint, WritingEvaluationFeedback } from "./practice";
import { VocabularyDto, PartOfSpeech, CefrLevel } from "./vocabulary";

export { PartOfSpeech, CefrLevel };

export enum ArticleType {
  Reading = "Reading",
  Essay = "Essay",
  Email = "Email",
}

export const ARTICLE_TYPE_OPTIONS: { value: ArticleType; label: string; desc: string }[] = [
  { value: ArticleType.Reading, label: "Bài đọc báo chí", desc: "Đọc ngữ cảnh, tin tức, tra từ & nghe audio" },
  { value: ArticleType.Essay, label: "Bài luận học thuật", desc: "Luyện viết luận theo đề bài chuẩn IELTS/TOEIC" },
  { value: ArticleType.Email, label: "Email công sở", desc: "Luyện viết phản hồi thư tín thương mại TOEIC Part 2" },
];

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

export interface ArticleSentenceDto {
  id: string;
  orderIndex: number;
  paragraphIndex: number;
  englishText: string;
  vietnameseText: string;
  audioUrl?: string | null;
  vocabularies?: VocabularyDto[];
  grammarHints?: GrammarHint[];
}

export interface ArticleParagraph {
  id: string;
  paragraphIndex: number;
  englishText: string;
  vietnameseText: string;
  sentences: ArticleSentenceDto[];
}

export type ReadingPaperTheme = "modern" | "sepia" | "charcoal";
export type ReadingFontFamily = "sans" | "serif";
export type BilingualMode = 
  | "bilingual"     // Song ngữ dòng phụ đề dưới câu (Inline Subtitle)
  | "english-only"; // 100% Tiếng Anh nguyên bản

export interface UserArticleProgressDto {
  lastCompletedSentenceIndex: number;
  isCompleted: boolean;
  lastPracticedAt?: string | null;
}

export interface ArticleSummaryDto {
  id: string;
  topicId: string;
  topicName: string;
  type: ArticleType;
  level: ArticleLevel;
  slug: string;
  titleEn: string;
  titleVi?: string | null;
  summary?: string | null;
  wordCount: number;
  readTimeMinutes: number;
  totalSentences: number;
  audioUrl?: string | null;
  userProgress?: UserArticleProgressDto | null;
  createdAt: string;
  totalVocabularies?: number;
  isPublished?: boolean;
}

export interface ArticleDetailDto extends ArticleSummaryDto {
  promptHtml?: string | null;
  fullEnglishText: string;
  fullVietnameseText: string;
  sentences: ArticleSentenceDto[];
  vocabularies: VocabularyDto[];
}

export interface SentenceVocabInputPayload {
  id?: string;
  word: string;
  phonetic?: string | null;
  partOfSpeech?: PartOfSpeech;
  cefrLevel?: CefrLevel;
  vietnameseMeaning: string;
  englishDefinition?: string | null;
  example?: string | null;
  exampleVi?: string | null;
  collocations?: string[];
  mnemonic?: string | null;
  audioUrl?: string | null;
}

export interface CreateArticleSentencePayload {
  orderIndex: number;
  paragraphIndex: number;
  englishText: string;
  vietnameseText: string;
  audioUrl?: string | null;
  vocabularies?: SentenceVocabInputPayload[];
  grammarHints?: GrammarHint[];
}

export interface CreateArticlePayload {
  topicId: string;
  type: ArticleType;
  level: ArticleLevel;
  slug?: string;
  titleEn: string;
  titleVi: string;
  promptHtml?: string | null;
  summary?: string | null;
  audioUrl?: string | null;
  readTimeMinutes?: number;
  isPublished?: boolean;
  fullEnglishText: string;
  fullVietnameseText: string;
  sentences: CreateArticleSentencePayload[];
}

export type UpdateArticlePayload = CreateArticlePayload;

export interface ArticleQueryParams extends PaginationParams {
  topicId?: string;
  type?: ArticleType;
  level?: ArticleLevel;
  searchTerm?: string;
  isPublished?: boolean;
}

export interface ArticleSubmissionParams extends PaginationParams {
  articleId?: string;
  type?: ArticleType;
}

export interface ArticleSubmissionSummaryDto {
  id: string;
  articleId: string;
  articleTitle: string;
  articleType: ArticleType;
  topicName?: string | null;
  score: number;
  isAcceptable: boolean;
  wordCount: number;
  createdAt: string;
}

export interface ArticleSubmissionDto extends ArticleSubmissionSummaryDto {
  userContent: string;
  feedback: WritingEvaluationFeedback;
  finalText: string;
  finalTextVietnamese?: string | null;
}

export interface GenerateArticleAiPayload {
  topicId: string;
  type: ArticleType;
  level: ArticleLevel;
  prompt: string;
}

export interface GeneratedArticleResultDto {
  topicId: string;
  type: ArticleType;
  level: ArticleLevel;
  titleEn: string;
  titleVi: string;
  promptHtml?: string | null;
  fullEnglishText: string;
  fullVietnameseText: string;
  sentences: CreateArticleSentencePayload[];
}

export interface ArticleStatsDto {
  totalArticles: number;
  totalPublishedArticles: number;
  totalVocabularies: number;
  totalSentences: number;
  averageReadTimeMinutes: number;
}
