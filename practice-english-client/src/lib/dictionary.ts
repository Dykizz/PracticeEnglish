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

interface ViTranslationResponse {
  vietnameseMeaning: string;
  phonetic?: string;
  posMeanings: Record<string, string[]>;
}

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

function toSentenceCase(text: string): string {
  if (!text) return "";
  const trimmed = text.trim();
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

async function fetchVietnameseTranslation(
  cleanText: string
): Promise<ViTranslationResponse> {
  try {
    const res = await fetch(
      `/api/dictionary/vi?q=${encodeURIComponent(cleanText)}`
    );
    if (!res.ok) return { vietnameseMeaning: "", posMeanings: {} };

    const payload = (await res.json()) as Partial<ViTranslationResponse>;
    return {
      vietnameseMeaning: payload.vietnameseMeaning ?? "",
      phonetic: payload.phonetic,
      posMeanings: payload.posMeanings ?? {},
    };
  } catch {
    return { vietnameseMeaning: "", posMeanings: {} };
  }
}

function resolveMeaningForPos(
  rawPos: string,
  posMeanings: Record<string, string[]>,
  fallbackGeneral: string
): string | undefined {
  const list = posMeanings[rawPos.toLowerCase()];
  if (list && list.length > 0) {
    return toSentenceCase(list.slice(0, 3).join(", "));
  }
  return fallbackGeneral ? toSentenceCase(fallbackGeneral) : undefined;
}

/**
 * Tra cứu nghĩa từ hoặc cụm từ qua Dictionary API và dịch nghĩa tiếng Việt song song
 */
export async function lookupEnglishWord(
  rawText: string
): Promise<WordLookupResult> {
  const cleanText = cleanLookupWord(rawText);

  if (!cleanText) {
    throw new Error("Từ hoặc cụm từ không hợp lệ");
  }

  const isPhrase = cleanText.includes(" ");
  let phonetic = "";
  let partOfSpeech: PartOfSpeech = isPhrase
    ? PartOfSpeech.Phrase
    : PartOfSpeech.Noun;
  let englishDefinition = "";
  let example: string | undefined = undefined;
  let audioUrl: string | undefined = undefined;
  const meanings: MeaningItem[] = [];

  const dictPromise = !isPhrase
    ? fetch(
        `https://freedictionaryapi.com/api/v1/entries/en/${encodeURIComponent(
          cleanText
        )}`
      )
        .then(async (res) => {
          if (!res.ok) {
            return fetch(
              `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(
                cleanText
              )}`
            )
              .then((r) => (r.ok ? r.json() : null))
              .catch(() => null);
          }
          return res.json();
        })
        .catch(() => null)
    : Promise.resolve(null);

  const [viResult, dictData] = await Promise.all([
    fetchVietnameseTranslation(cleanText),
    dictPromise,
  ]);

  let vietnameseMeaning = viResult.vietnameseMeaning;
  const posMeanings = viResult.posMeanings;

  if (dictData) {
    if (Array.isArray(dictData.entries) && dictData.entries.length > 0) {
      for (const entry of dictData.entries) {
        const rawPos = entry.partOfSpeech || "noun";
        const pos = parsePartOfSpeech(rawPos);
        const entryPhonetic =
          entry.pronunciations?.find((p: { text?: string }) => p.text)?.text ||
          "";
        if (!phonetic && entryPhonetic) phonetic = entryPhonetic;

        if (Array.isArray(entry.senses) && entry.senses.length > 0) {
          const firstSense = entry.senses[0];
          const def = firstSense.definition || "";
          const eg = firstSense.examples?.[0] || undefined;

          if (def && !meanings.some((m) => m.partOfSpeech === pos)) {
            meanings.push({
              partOfSpeech: pos,
              definition: def,
              example: eg,
              vietnameseMeaning: resolveMeaningForPos(
                rawPos,
                posMeanings,
                vietnameseMeaning
              ),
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
          if (
            firstDef?.definition &&
            !meanings.some((item) => item.partOfSpeech === pos)
          ) {
            meanings.push({
              partOfSpeech: pos,
              definition: firstDef.definition,
              example: firstDef.example,
              vietnameseMeaning: resolveMeaningForPos(
                rawPos,
                posMeanings,
                vietnameseMeaning
              ),
            });
          }
        }
      }
    }
  }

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
    englishDefinition = `Cụm từ / Collocation tiếng Anh: "${cleanText}".`;
    meanings.push({
      partOfSpeech: PartOfSpeech.Phrase,
      definition: englishDefinition,
      vietnameseMeaning: toSentenceCase(vietnameseMeaning),
    });
  }

  const finalVietnamese = vietnameseMeaning
    ? toSentenceCase(vietnameseMeaning)
    : "";
  const finalPhonetic = (phonetic || viResult.phonetic || "").trim();
  const finalDefinition =
    englishDefinition ||
    (isPhrase
      ? "English phrase or collocation in context."
      : `An English ${partOfSpeech}.`);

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
