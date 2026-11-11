import {
  ArticleParagraph,
  ArticleSentenceDto,
  CreateArticleSentencePayload,
} from "@/types/article";
import { isGuid } from "./text-cleaning";
import { toTrimmedString, toOptionalString } from "./utils";

const DOT = "\uE000";
const ABBR_REGEX =
  /\b(mr|mrs|ms|dr|prof|sr|jr|etc|vs|e\.g|i\.e|approx|est|dept|fig|no|vol|u\.s|u\.k|e\.u|u\.n|a\.m|p\.m|ts|ths|bs|gs|tp|ks)\.(?=\s+)/gi;

/** Tạm thời thay thế các dấu chấm không phải điểm kết thúc câu. */
function maskDots(str: string): string {
  return str
    .replace(/(\d+)\.(\d+)/g, `$1${DOT}$2`) // Số thập phân (3.14)
    .replace(/(^|\n|\r)\s*(\d+)\.(?=\s+)/g, `$1$2${DOT}`) // Đầu dòng mục số (1. Item)
    .replace(/(?<=\b[A-Z])\.(?=\s+[A-Za-z])/g, DOT) // Tên viết tắt hoa (J. K.)
    .replace(/\b([A-Za-z])\.([A-Za-z])\.(?:([A-Za-z])\.)?/g, (m) => m.replace(/\./g, DOT)) // Từ viết tắt đa chấm (U.S.)
    .replace(ABBR_REGEX, (m) => m.replace(/\./g, DOT)); // Danh mục từ viết tắt
}

const unmask = (s: string) => s.replace(new RegExp(DOT, "g"), ".");
const splitMasked = (s: string) =>
  s
    .split(/(?<=[.?!…][”"’')\]]*)\s+/)
    .map((item) => unmask(item).trim())
    .filter(Boolean);

/**
 * Tách một đoạn văn thành danh sách các câu đơn lẻ.
 * Tự động bảo vệ từ viết tắt, số thập phân, trích dẫn ngoặc kép và phân biệt ngắt dòng mềm.
 */
export function splitIntoSentences(text?: string | null): string[] {
  if (!text?.trim()) return [];

  const masked = maskDots(text.trim());
  const rawLines = masked.split(/\r?\n+/).map((l) => l.trim()).filter(Boolean);

  if (rawLines.length > 1) {
    const isStructured =
      rawLines.some((l) => /^\s*(\d+[.)]|[-*•])\s+/.test(l)) ||
      rawLines.filter((l) => /[.?!…]["'”’')\]]?$/.test(l)).length >= rawLines.length * 0.7;

    if (isStructured) return rawLines.flatMap(splitMasked);
    if (!/[.?!…]/.test(masked)) return rawLines.map(unmask);
    return splitMasked(rawLines.join(" "));
  }

  return splitMasked(masked);
}

/** Ghép cặp song ngữ En - Vi theo thứ tự câu với ID tất định cho Pure Render. */
export function alignBilingualSentences(
  enText?: string | null,
  viText?: string | null,
  paragraphIndex = 1,
  existingIds: string[] = []
): ArticleSentenceDto[] {
  const en = splitIntoSentences(enText);
  const vi = splitIntoSentences(viText);
  const max = Math.max(en.length, vi.length);

  return Array.from({ length: max }, (_, i) => ({
    id: existingIds[i] || `s-${paragraphIndex}-${i + 1}`,
    paragraphIndex,
    orderIndex: i,
    englishText: en[i] || "",
    vietnameseText: vi[i] || "",
    audioUrl: null,
    grammarHints: [],
  }));
}

/** Phân tách toàn bộ bài viết (nhiều đoạn cách nhau 2 dòng trống) thành danh sách ArticleParagraph. */
export function splitArticleIntoParagraphs(fullEn = "", fullVi = ""): ArticleParagraph[] {
  const splitParas = (t: string) => t.trim().split(/\r?\n\s*\r?\n+/).map((p) => p.trim()).filter(Boolean);
  const enParas = splitParas(fullEn);
  const viParas = splitParas(fullVi);
  const max = Math.max(enParas.length, viParas.length);

  return Array.from({ length: max }, (_, pIdx) => {
    const en = enParas[pIdx] || "";
    const vi = viParas[pIdx] || "";
    const p = pIdx + 1;
    return {
      id: `p-${p}`,
      paragraphIndex: p,
      englishText: en,
      vietnameseText: vi,
      sentences: alignBilingualSentences(en, vi, p),
    };
  });
}

/** Chuyển danh sách câu phẳng (từ API) thành cấu trúc đoạn văn phục vụ render UI. */
export function groupSentencesIntoParagraphs(sentences: ArticleSentenceDto[]): ArticleParagraph[] {
  const map = new Map<number, ArticleSentenceDto[]>();
  const sorted = [...sentences].sort(
    (a, b) => a.paragraphIndex - b.paragraphIndex || a.orderIndex - b.orderIndex
  );

  sorted.forEach((s) => {
    const list = map.get(s.paragraphIndex) || [];
    list.push(s);
    map.set(s.paragraphIndex, list);
  });

  return Array.from(map.entries(), ([pIdx, sList]) => ({
    id: `p-${pIdx}`,
    paragraphIndex: pIdx,
    englishText: sList.map((s) => s.englishText).join(" "),
    vietnameseText: sList.map((s) => s.vietnameseText).join(" "),
    sentences: sList,
  }));
}

/** Gom phẳng cấu trúc đoạn văn của Form Admin thành mảng payload gửi lên API. */
export function flattenParagraphsToSentences(paragraphs: ArticleParagraph[]): CreateArticleSentencePayload[] {
  let globalOrder = 0;
  return paragraphs.flatMap((p, pIdx) =>
    (p.sentences || []).map((s) => ({
      paragraphIndex: pIdx + 1,
      orderIndex: globalOrder++,
      englishText: s.englishText || "",
      vietnameseText: s.vietnameseText || "",
      audioUrl: s.audioUrl || null,
      vocabularies: (s.vocabularies || []).map((v) => ({
        id: isGuid(v.id) ? v.id : undefined,
        word: toTrimmedString(v.word),
        phonetic: toOptionalString(v.phonetic),
        partOfSpeech: v.partOfSpeech,
        cefrLevel: v.cefrLevel,
        vietnameseMeaning: toTrimmedString(v.vietnameseMeaning),
        englishDefinition: toOptionalString(v.englishDefinition),
        example: toOptionalString(v.example),
        exampleVi: toOptionalString(v.exampleVi),
        collocations: v.collocations || [],
        mnemonic: toOptionalString(v.mnemonic),
        audioUrl: v.exampleAudioUrl || v.audioUrl || null,
      })),
      grammarHints: s.grammarHints || [],
    }))
  );
}
