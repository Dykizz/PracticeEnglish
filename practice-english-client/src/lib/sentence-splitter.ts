import { ContextParagraph, ContextSentence } from "@/types/vocabulary";
import { ContextSentenceDto, CreateContextSentencePayload } from "@/types/context-article";

/**
 * Tách một đoạn văn thành danh sách các câu đơn lẻ.
 * Ưu tiên ngắt theo dòng (\n). Nếu không có dòng mới, ngắt theo dấu kết thúc câu (. ! ? …).
 */
export function splitIntoSentences(text?: string | null): string[] {
  if (!text || !text.trim()) return [];

  const lines = text.trim().split(/\r?\n+/).map((l) => l.trim()).filter(Boolean);
  if (lines.length > 1) return lines;

  return text
    .trim()
    .split(/(?<=[.?!…])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Ghép cặp song ngữ En - Vi theo thứ tự câu.
 */
export function alignBilingualSentences(
  enText?: string | null,
  viText?: string | null,
  paragraphIndex = 1,
  existingIds: string[] = []
): ContextSentence[] {
  const enSentences = splitIntoSentences(enText);
  const viSentences = splitIntoSentences(viText);
  const max = Math.max(enSentences.length, viSentences.length);
  if (max === 0) return [];

  const baseTime = Date.now().toString(36);
  return Array.from({ length: max }, (_, i) => {
    const en = enSentences[i] || "";
    const vi = viSentences[i] || "";
    return {
      id: existingIds[i] || `s-${baseTime}-${i + 1}`,
      paragraphIndex,
      orderIndex: i,
      englishText: en,
      vietnameseText: vi,
      audioUrl: null,
    };
  });
}

/**
 * Phân tách toàn bộ bài viết (nhiều đoạn) thành danh sách ContextParagraph (cách nhau bởi 2 dòng trống).
 */
export function splitArticleIntoParagraphs(fullEn = "", fullVi = ""): ContextParagraph[] {
  const enParas = (fullEn || "").trim().split(/\r?\n\s*\r?\n+/).map((p) => p.trim()).filter(Boolean);
  const viParas = (fullVi || "").trim().split(/\r?\n\s*\r?\n+/).map((p) => p.trim()).filter(Boolean);
  const max = Math.max(enParas.length, viParas.length);
  if (max === 0) return [];

  const baseTime = Date.now().toString(36);
  return Array.from({ length: max }, (_, pIdx) => {
    const enText = enParas[pIdx] || "";
    const viText = viParas[pIdx] || "";
    return {
      id: `p-${baseTime}-${pIdx + 1}`,
      paragraphIndex: pIdx + 1,
      englishText: enText,
      vietnameseText: viText,
      sentences: alignBilingualSentences(enText, viText, pIdx + 1),
    };
  });
}

/**
 * Chuyển danh sách câu phẳng (từ API) thành cấu trúc đoạn văn phục vụ render UI.
 */
export function groupSentencesIntoParagraphs(sentences: ContextSentenceDto[]): ContextParagraph[] {
  const map = new Map<number, ContextSentence[]>();
  const sorted = [...sentences].sort((a, b) =>
    a.paragraphIndex !== b.paragraphIndex ? a.paragraphIndex - b.paragraphIndex : a.orderIndex - b.orderIndex
  );

  sorted.forEach((s) => {
    const list = map.get(s.paragraphIndex) || [];
    list.push(s);
    map.set(s.paragraphIndex, list);
  });

  return Array.from(map.entries())
    .sort(([a], [b]) => a - b)
    .map(([pIdx, sList]) => ({
      id: `p-${pIdx}`,
      paragraphIndex: pIdx,
      englishText: sList.map((s) => s.englishText).join(" "),
      vietnameseText: sList.map((s) => s.vietnameseText).join(" "),
      sentences: sList,
    }));
}

/**
 * Gom phẳng cấu trúc đoạn văn của Form Admin thành mảng payload gửi lên API.
 */
export function flattenParagraphsToSentences(paragraphs: ContextParagraph[]): CreateContextSentencePayload[] {
  let globalOrder = 0;
  return paragraphs.flatMap((p, pIdx) =>
    (p.sentences || []).map((s) => ({
      paragraphIndex: pIdx + 1,
      orderIndex: globalOrder++,
      englishText: s.englishText || "",
      vietnameseText: s.vietnameseText || "",
      audioUrl: s.audioUrl || null,
    }))
  );
}
