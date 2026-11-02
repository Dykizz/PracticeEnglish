import {
  ContextArticleDetailDto,
  ContextSentenceDto,
  VocabularyDto,
  PartOfSpeech,
  CefrLevel,
} from "./context-article";

export { PartOfSpeech, CefrLevel };

export type ReadingPaperTheme = "modern" | "sepia" | "charcoal";
export type ReadingFontFamily = "sans" | "serif";

export type BilingualMode = 
  | "bilingual"    // Song ngữ dòng phụ đề dưới câu (Inline Subtitle) - Mắt đọc xuôi tự nhiên, không mỏi mắt
  | "english-only"; // 100% Tiếng Anh nguyên bản - Tối đa phản xạ, click/bôi đen tra từ & cụm từ tức thì

export type VocabularyItem = VocabularyDto;

export type ContextSentence = ContextSentenceDto;

export interface ContextParagraph {
  id: string;
  paragraphIndex: number;
  englishText: string;
  vietnameseText: string;
  sentences: ContextSentence[];
}

export type ContextArticle = ContextArticleDetailDto;
