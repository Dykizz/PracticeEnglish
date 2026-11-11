import { cleanLookupWord } from "./text-cleaning";
import { PartOfSpeech } from "@/types/vocabulary";

/**
 * Dịch vụ tra cứu từ điển tiếng Anh & dịch tự động tiếng Việt siêu tốc
 * Hỗ trợ tra từ đơn (đa từ loại noun/adj/verb/adv) và tra cụm từ (phrases/collocations)
 */

export interface MeaningItem {
  partOfSpeech: PartOfSpeech;
  definition: string;
  example?: string;
  vietnameseMeaning?: string;
}

export interface WordLookupResult {
  word: string;
  phonetic: string;
  partOfSpeech: PartOfSpeech;
  meanings: MeaningItem[];
  vietnameseMeaning: string;
  englishDefinition: string;
  example?: string;
  audioUrl?: string;
  isPhrase?: boolean;
}

// Bảng ưu tiên lựa chọn từ loại chính
const POS_PRIORITY: PartOfSpeech[] = [
  PartOfSpeech.Adjective,
  PartOfSpeech.Verb,
  PartOfSpeech.Noun,
  PartOfSpeech.Adverb,
  PartOfSpeech.PhrasalVerb,
  PartOfSpeech.Phrase,
  PartOfSpeech.Idiom,
  PartOfSpeech.Preposition,
  PartOfSpeech.Conjunction,
];

/**
 * Chuẩn hóa chuỗi từ loại từ API bên thứ 3 về PartOfSpeech Enum
 */
export function parsePartOfSpeech(rawPos?: string | null): PartOfSpeech {
  if (!rawPos) return PartOfSpeech.Noun;
  const lower = rawPos.trim().toLowerCase();
  switch (lower) {
    case "noun":
      return PartOfSpeech.Noun;
    case "verb":
      return PartOfSpeech.Verb;
    case "adjective":
    case "adj":
      return PartOfSpeech.Adjective;
    case "adverb":
    case "adv":
      return PartOfSpeech.Adverb;
    case "phrasal verb":
      return PartOfSpeech.PhrasalVerb;
    case "phrase":
    case "collocation":
    case "prepositional phrase":
      return PartOfSpeech.Phrase;
    case "idiom":
      return PartOfSpeech.Idiom;
    case "preposition":
      return PartOfSpeech.Preposition;
    case "conjunction":
      return PartOfSpeech.Conjunction;
    default: {
      const matched = Object.values(PartOfSpeech).find(
        (pos) => pos.toLowerCase() === lower
      );
      return matched || PartOfSpeech.Noun;
    }
  }
}

// Hàm viết hoa chữ cái đầu tiên (Sentence case tiếng Việt chuẩn)
function toSentenceCase(text: string): string {
  if (!text) return "";
  const trimmed = text.trim();
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

/**
 * Tra cứu nghĩa từ hoặc cụm từ qua FreeDictionary API và Google Translate song song
 */
export async function lookupEnglishWord(
  rawText: string
): Promise<WordLookupResult> {
  // Chuẩn hóa văn bản: giữ lại khoảng trắng cho cụm từ, loại bỏ ký tự lạ
  const cleanText = cleanLookupWord(rawText);

  if (!cleanText) {
    throw new Error("Từ hoặc cụm từ không hợp lệ");
  }

  const isPhrase = cleanText.includes(" ");
  let phonetic = "";
  let partOfSpeech: PartOfSpeech = isPhrase ? PartOfSpeech.Phrase : PartOfSpeech.Noun;
  let englishDefinition = "";
  let example: string | undefined = undefined;
  let audioUrl: string | undefined = undefined;
  let vietnameseMeaning = "";
  const meanings: MeaningItem[] = [];

  // 1. Fetch Google Translate song song với Dictionary
  const transPromise = fetch(
    `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&dt=bd&q=${encodeURIComponent(
      cleanText
    )}`
  )
    .then(async (res) => {
      if (!res.ok) return null;
      return res.json();
    })
    .catch(() => null);

  // 2. Nếu là từ đơn: Tra cứu FreeDictionaryAPI với fallback api.dictionaryapi.dev
  const dictPromise = !isPhrase
    ? fetch(`https://freedictionaryapi.com/api/v1/entries/en/${encodeURIComponent(cleanText)}`)
        .then(async (res) => {
          if (!res.ok) {
            return fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleanText)}`)
              .then((r) => (r.ok ? r.json() : null))
              .catch(() => null);
          }
          return res.json();
        })
        .catch(() => null)
    : Promise.resolve(null);

  const [transData, dictData] = await Promise.all([
    transPromise,
    dictPromise,
  ]);

  // A. Xử lý dữ liệu dịch từ Google Translate
  if (Array.isArray(transData) && Array.isArray(transData[0])) {
    const translationPieces = transData[0].map(
      (piece: [string]) => piece[0] || ""
    );
    vietnameseMeaning = translationPieces.join("").trim();
  }

  // B. Xử lý nghĩa theo từng từ loại từ Google Translate (data[1]) nếu có
  const googlePosDict = new Map<string, string[]>();
  if (Array.isArray(transData) && Array.isArray(transData[1])) {
    for (const item of transData[1]) {
      if (Array.isArray(item) && typeof item[0] === "string" && Array.isArray(item[1])) {
        googlePosDict.set(item[0].toLowerCase(), item[1]);
      }
    }
  }

  // C. Xử lý dữ liệu từ Free Dictionary API / dictionaryapi.dev
  if (dictData) {
    if (Array.isArray(dictData.entries) && dictData.entries.length > 0) {
      for (const entry of dictData.entries) {
        const rawPos = entry.partOfSpeech || "noun";
        const pos = parsePartOfSpeech(rawPos);
        const entryPhonetic =
          entry.pronunciations?.find((p: { text?: string }) => p.text)?.text || "";
        if (!phonetic && entryPhonetic) phonetic = entryPhonetic;

        if (Array.isArray(entry.senses) && entry.senses.length > 0) {
          const firstSense = entry.senses[0];
          const def = firstSense.definition || "";
          const eg = firstSense.examples?.[0] || undefined;
          const viForPos = googlePosDict.get(rawPos.toLowerCase())?.slice(0, 3).join(", ");

          if (def && !meanings.some((m) => m.partOfSpeech === pos)) {
            meanings.push({
              partOfSpeech: pos,
              definition: def,
              example: eg,
              vietnameseMeaning: viForPos ? toSentenceCase(viForPos) : undefined,
            });
          }
        }
      }
    } else if (Array.isArray(dictData) && dictData.length > 0) {
      const entry = dictData[0];
      phonetic =
        entry.phonetic ||
        entry.phonetics?.find((p: { text?: string }) => p.text)?.text ||
        "";
      audioUrl = entry.phonetics?.find(
        (p: { audio?: string }) => p.audio && p.audio.length > 0
      )?.audio;

      if (Array.isArray(entry.meanings)) {
        for (const m of entry.meanings) {
          const rawPos = m.partOfSpeech || "noun";
          const pos = parsePartOfSpeech(rawPos);
          const firstDef = m.definitions?.[0];
          if (firstDef?.definition && !meanings.some((item) => item.partOfSpeech === pos)) {
            const viForPos = googlePosDict.get(rawPos.toLowerCase())?.slice(0, 3).join(", ");
            meanings.push({
              partOfSpeech: pos,
              definition: firstDef.definition,
              example: firstDef.example,
              vietnameseMeaning: viForPos ? toSentenceCase(viForPos) : undefined,
            });
          }
        }
      }
    }
  }

  // D. Chọn từ loại & định nghĩa ưu tiên thông minh
  if (meanings.length > 0) {
    meanings.sort((a, b) => {
      const idxA = POS_PRIORITY.indexOf(a.partOfSpeech);
      const idxB = POS_PRIORITY.indexOf(b.partOfSpeech);
      return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
    });

    partOfSpeech = meanings[0].partOfSpeech;
    englishDefinition = meanings[0].definition;
    example = meanings[0].example;
    if (meanings[0].vietnameseMeaning) {
      vietnameseMeaning = meanings[0].vietnameseMeaning;
    }
  } else if (isPhrase) {
    partOfSpeech = PartOfSpeech.Phrase;
    phonetic = "[Cụm từ / Phrase]";
    englishDefinition = `Cụm từ / Collocation tiếng Anh: "${cleanText}".`;
    meanings.push({
      partOfSpeech: PartOfSpeech.Phrase,
      definition: englishDefinition,
      vietnameseMeaning: toSentenceCase(vietnameseMeaning),
    });
  }

  // Chuẩn hóa kết quả (nếu không có nghĩa tiếng Việt thì để trống, tuyệt đối không gán từ tiếng Anh vào nghĩa tiếng Việt)
  const finalVietnamese = vietnameseMeaning ? toSentenceCase(vietnameseMeaning) : "";
  const finalPhonetic = phonetic || (isPhrase ? "[Cụm từ]" : `/${cleanText}/`);
  const finalDefinition =
    englishDefinition ||
    (isPhrase ? "English phrase or collocation in context." : `An English ${partOfSpeech}.`);

  return {
    word: cleanText,
    phonetic: finalPhonetic,
    partOfSpeech,
    meanings,
    vietnameseMeaning: finalVietnamese,
    englishDefinition: finalDefinition,
    example,
    audioUrl,
    isPhrase,
  };
}
