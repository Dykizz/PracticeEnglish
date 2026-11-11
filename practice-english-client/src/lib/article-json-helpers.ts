import { VocabularyItem } from "@/types/vocabulary";
import { ArticleLevel, ArticleParagraph, ArticleSentenceDto, ArticleType } from "@/types/article";
import { groupSentencesIntoParagraphs, splitArticleIntoParagraphs } from "./sentence-splitter";
import {
  generateClientUuid,
  normalizePartOfSpeech,
  normalizeCefrLevel,
} from "./vocabulary-json-helpers";
import { toTrimmedString, toOptionalString } from "./utils";
import { GrammarHint } from "@/types/practice";

export { ARTICLE_JSON_TEMPLATES } from "./article-templates";

export interface ParsedArticleResult {
  generalInfo: {
    type: ArticleType;
    level: ArticleLevel;
    slug?: string;
    titleEn: string;
    titleVi: string;
    promptHtml?: string;
    summary: string;
    readTimeMinutes: number;
    isPublished: boolean;
  };
  paragraphs: ArticleParagraph[];
  vocabularies: VocabularyItem[];
}

function cleanRawJsonString(input: string): string {
  let cleaned = input.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*\n?/i, "").replace(/\n?```\s*$/i, "");
  }
  return cleaned.trim();
}

function normalizeArticleType(raw?: unknown): ArticleType {
  const str = toTrimmedString(raw);
  if (str === ArticleType.Essay) return ArticleType.Essay;
  if (str === ArticleType.Email) return ArticleType.Email;
  return ArticleType.Reading;
}

function normalizeArticleLevel(raw?: unknown): ArticleLevel {
  const str = toTrimmedString(raw);
  if (str === ArticleLevel.Beginner) return ArticleLevel.Beginner;
  if (str === ArticleLevel.Advanced) return ArticleLevel.Advanced;
  return ArticleLevel.Intermediate;
}

function extractVocabDetails(
  v: Record<string, unknown>,
  fallbackExample?: string | null,
  fallbackExampleVi?: string | null
) {
  const collocations = Array.isArray(v.collocations)
    ? v.collocations.map((c: unknown) => String(c).trim()).filter(Boolean)
    : [];

  return {
    word: toTrimmedString(v.word),
    phonetic: toOptionalString(v.phonetic),
    partOfSpeech: normalizePartOfSpeech(v.partOfSpeech),
    cefrLevel: normalizeCefrLevel(v.cefrLevel),
    vietnameseMeaning: toTrimmedString(v.vietnameseMeaning),
    englishDefinition: toOptionalString(v.englishDefinition),
    collocations,
    mnemonic: toOptionalString(v.mnemonic),
    example: toOptionalString(v.example) || fallbackExample || null,
    exampleVi: toOptionalString(v.exampleVi) || fallbackExampleVi || null,
  };
}

/** Chuẩn hóa một câu trong cấu trúc bài đọc. */
function parseSentenceItem(
  s: Record<string, unknown>,
  pIndex: number,
  sIdx: number
): ArticleSentenceDto {
  const sentenceEn = toTrimmedString(s.englishText);
  const sentenceVi = toTrimmedString(s.vietnameseText);

  const rawVocabs = Array.isArray(s.vocabularies) ? (s.vocabularies as Record<string, unknown>[]) : [];
  const vocabularies: VocabularyItem[] = rawVocabs
    .map((v) => ({
      id: toOptionalString(v.id) || generateClientUuid(),
      ...extractVocabDetails(v, sentenceEn, sentenceVi),
    }))
    .filter((v) => Boolean(v.word));

  const rawGrammar = Array.isArray(s.grammarHints) ? (s.grammarHints as Record<string, unknown>[]) : [];
  const grammarHints: GrammarHint[] = rawGrammar
    .map((g) => ({
      pattern: toTrimmedString(g.pattern),
      usage: toTrimmedString(g.usage),
    }))
    .filter((g) => Boolean(g.pattern || g.usage));

  return {
    id: String(s.id || `s-${pIndex}-${sIdx + 1}`),
    paragraphIndex: pIndex,
    orderIndex: typeof s.orderIndex === "number" ? s.orderIndex : sIdx,
    englishText: sentenceEn,
    vietnameseText: sentenceVi,
    audioUrl: toOptionalString(s.audioUrl),
    vocabularies,
    grammarHints,
  };
}

/**
 * Phân tích cú pháp chuỗi JSON bài học (Reading / Essay / Email) và chuẩn hóa thành cấu trúc ParsedArticleResult.
 * Hỗ trợ 3 dạng: paragraphs lồng sentences, mảng sentences phẳng, hoặc chuỗi văn bản thô fullEnglish/fullVietnamese.
 * ID tạm thời được tạo thuần túy (deterministic) để đảm bảo pure render.
 */
export function parseArticleJson(jsonString: string): { data?: ParsedArticleResult; error?: string } {
  const cleaned = cleanRawJsonString(jsonString);
  if (!cleaned) {
    return { error: "Vui lòng dán nội dung JSON bài học." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Cú pháp không hợp lệ";
    return { error: `Cú pháp JSON không hợp lệ: ${errorMsg}` };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { error: "Dữ liệu JSON bài học phải là một đối tượng (object) chứa thông tin bài học." };
  }

  const raw = parsed as Record<string, unknown>;
  const titleEn = toTrimmedString(raw.titleEn);
  const titleVi = toTrimmedString(raw.titleVi);

  if (!titleEn) {
    return { error: "Thiếu trường 'titleEn' (Tiêu đề tiếng Anh của bài học)." };
  }

  const type = normalizeArticleType(raw.type);
  const level = normalizeArticleLevel(raw.level);
  const slug = toOptionalString(raw.slug) || undefined;
  const promptHtml = toOptionalString(raw.promptHtml) || undefined;
  const summary = toTrimmedString(raw.summary);
  const readTimeMinutes = Number(raw.readTimeMinutes) > 0 ? Number(raw.readTimeMinutes) : 3;
  const isPublished = raw.isPublished !== undefined ? Boolean(raw.isPublished) : true;

  let paragraphs: ArticleParagraph[] = [];

  if (Array.isArray(raw.paragraphs) && raw.paragraphs.length > 0) {
    paragraphs = raw.paragraphs.map((p: Record<string, unknown>, pIdx: number) => {
      const pIndex = Number(p.paragraphIndex) || pIdx + 1;
      const rawSentences = Array.isArray(p.sentences) ? (p.sentences as Record<string, unknown>[]) : [];
      const sentences = rawSentences.map((s, sIdx) => parseSentenceItem(s, pIndex, sIdx));

      return {
        id: String(p.id || `p-${pIndex}`),
        paragraphIndex: pIndex,
        englishText: toTrimmedString(p.englishText) || sentences.map((s) => s.englishText).join(" "),
        vietnameseText: toTrimmedString(p.vietnameseText) || sentences.map((s) => s.vietnameseText).join(" "),
        sentences,
      };
    });
  } else if (Array.isArray(raw.sentences) && raw.sentences.length > 0) {
    const rawSentences = raw.sentences as Record<string, unknown>[];
    const sentences = rawSentences.map((s, idx) =>
      parseSentenceItem(s, Number(s.paragraphIndex) || 1, idx)
    );
    paragraphs = groupSentencesIntoParagraphs(sentences);
  } else if (raw.fullEnglishText || raw.fullVietnameseText) {
    paragraphs = splitArticleIntoParagraphs(
      toTrimmedString(raw.fullEnglishText),
      toTrimmedString(raw.fullVietnameseText)
    );
  }

  // Thu thập từ vựng và deduplicate theo word + partOfSpeech
  const seenVocabs = new Set<string>();
  const aggregatedVocabs: VocabularyItem[] = [];

  for (const p of paragraphs) {
    for (const s of p.sentences || []) {
      for (const v of s.vocabularies || []) {
        const key = `${v.word.toLowerCase()}::${v.partOfSpeech.toLowerCase()}`;
        if (!seenVocabs.has(key)) {
          seenVocabs.add(key);
          aggregatedVocabs.push(v);
        }
      }
    }
  }

  return {
    data: {
      generalInfo: {
        type,
        level,
        slug,
        titleEn,
        titleVi,
        promptHtml,
        summary,
        readTimeMinutes,
        isPublished,
      },
      paragraphs,
      vocabularies: aggregatedVocabs,
    },
  };
}
