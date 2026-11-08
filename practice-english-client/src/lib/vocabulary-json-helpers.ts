import { VocabularyItem, CefrLevel, PartOfSpeech } from "@/types/vocabulary";

export const SAMPLE_JSON_TEMPLATE = `[
  {
    "word": "catalyst",
    "phonetic": "/ˈkæt.əl.ɪst/",
    "partOfSpeech": "Noun",
    "cefrLevel": "B2",
    "vietnameseMeaning": "chất xúc tác, nhân tố thúc đẩy thay đổi",
    "englishDefinition": "something or someone that causes a change or accelerates an event",
    "example": "Intelligent algorithms act as a catalyst for boundless experimentation.",
    "exampleVi": "Các thuật toán thông minh đóng vai trò là chất xúc tác cho những thử nghiệm vô tận.",
    "collocations": ["act as a catalyst", "powerful catalyst", "catalyst for change"],
    "mnemonic": "Nhớ tới phản ứng hóa học cần 'catalyst' để tăng tốc độ"
  },
  {
    "word": "paradigm shift",
    "phonetic": "/ˈpær.ə.daɪm ˌʃɪft/",
    "partOfSpeech": "Phrase",
    "cefrLevel": "C1",
    "vietnameseMeaning": "bước chuyển giao thời đại, sự thay đổi hệ hình",
    "englishDefinition": "a fundamental change in approach or underlying assumptions",
    "example": "The modern creative landscape is experiencing an undeniable paradigm shift.",
    "exampleVi": "Bức tranh sáng tạo hiện đại đang trải qua một bước chuyển giao thời đại không thể phủ nhận.",
    "collocations": ["fundamental paradigm shift", "experience a paradigm shift"],
    "mnemonic": "Nhớ chữ 'shift' là dịch chuyển, 'paradigm' là mô thức"
  }
]`;

/**
 * Phân tích chuỗi JSON thành danh sách từ vựng VocabularyItem hợp lệ,
 * chuẩn hóa theo đúng cấu trúc DTO backend (CreateVocabularyDto / VocabularyDto).
 */
export function parseVocabularyJson(jsonString: string): { items: VocabularyItem[]; error?: string } {
  if (!jsonString.trim()) return { items: [] };

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonString);
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Cú pháp không hợp lệ";
    return { items: [], error: `Cú pháp JSON không hợp lệ: ${errorMsg}` };
  }

  let rawList: unknown[] = [];
  if (Array.isArray(parsed)) {
    rawList = parsed;
  } else if (parsed && typeof parsed === "object") {
    const record = parsed as Record<string, unknown>;
    const possibleArray =
      record.vocabularies ||
      record.words ||
      Object.values(record).find((v) => Array.isArray(v));

    if (Array.isArray(possibleArray)) {
      rawList = possibleArray;
    } else {
      return {
        items: [],
        error: "Dữ liệu JSON phải là một mảng danh sách từ vựng (ví dụ: [ { \"word\": \"...\" } ]) hoặc chứa thuộc tính 'vocabularies' / 'words'",
      };
    }
  } else {
    return { items: [], error: "Dữ liệu JSON không hợp lệ" };
  }

  const seenKeys = new Set<string>();
  const items: VocabularyItem[] = [];

  for (let idx = 0; idx < rawList.length; idx++) {
    const rawItem = rawList[idx];
    if (!rawItem || typeof rawItem !== "object") continue;
    const item = rawItem as Record<string, unknown>;

    const word = String(item.word || "").trim();
    if (!word) continue;

    const phonetic = String(item.phonetic || "").trim();

    const rawPos = String(item.partOfSpeech || PartOfSpeech.Noun).trim();
    const partOfSpeech: PartOfSpeech =
      Object.values(PartOfSpeech).find(
        (pos) => pos.toLowerCase() === rawPos.toLowerCase()
      ) || PartOfSpeech.Noun;

    const rawLevel = String(item.cefrLevel || CefrLevel.B1).trim();
    const cefrLevel: CefrLevel =
      Object.values(CefrLevel).find(
        (lvl) => lvl.toUpperCase() === rawLevel.toUpperCase()
      ) || CefrLevel.B1;

    // Trùng từ vẫn giữ; chỉ loại bỏ khi cả 3: từ (word), từ loại (partOfSpeech) và level (cefrLevel) đều giống nhau
    const uniqueKey = `${word.toLowerCase()}::${partOfSpeech.toLowerCase()}::${cefrLevel.toLowerCase()}`;
    if (seenKeys.has(uniqueKey)) {
      continue;
    }
    seenKeys.add(uniqueKey);

    const vietnameseMeaning = String(item.vietnameseMeaning || "").trim();
    const englishDefinition = String(item.englishDefinition || "").trim();
    const example = String(item.example || "").trim();
    const exampleVi = String(item.exampleVi || "").trim();

    let collocations: string[] = [];
    if (Array.isArray(item.collocations)) {
      collocations = item.collocations.map((c) => String(c).trim()).filter(Boolean);
    } else if (typeof item.collocations === "string") {
      collocations = item.collocations.split(",").map((c) => c.trim()).filter(Boolean);
    }

    const mnemonic = String(item.mnemonic || "").trim();

    items.push({
      id: (item.id as string) || `vocab-${Date.now().toString(36)}-${idx + 1}`,
      word,
      phonetic,
      partOfSpeech,
      cefrLevel,
      vietnameseMeaning,
      englishDefinition,
      example,
      exampleVi,
      collocations,
      mnemonic,
    });
  }

  return { items };
}

export const PART_OF_SPEECH_MAP: Record<PartOfSpeech, string> = {
  [PartOfSpeech.Noun]: "Danh từ",
  [PartOfSpeech.Verb]: "Động từ",
  [PartOfSpeech.Adjective]: "Tính từ",
  [PartOfSpeech.Adverb]: "Trạng từ",
  [PartOfSpeech.Phrase]: "Cụm từ",
  [PartOfSpeech.Idiom]: "Thành ngữ",
};

export function getPartOfSpeechLabel(pos?: string | null): string {
  if (!pos) return "";
  const direct = PART_OF_SPEECH_MAP[pos as PartOfSpeech];
  if (direct) return direct;
  const match = Object.entries(PART_OF_SPEECH_MAP).find(
    ([key]) => key.toLowerCase() === pos.toLowerCase()
  );
  return match ? match[1] : pos;
}

export const CEFR_LEVEL_MAP: Record<CefrLevel, string> = {
  [CefrLevel.A1]: "Căn bản",
  [CefrLevel.A2]: "Sơ cấp",
  [CefrLevel.B1]: "Trung cấp",
  [CefrLevel.B2]: "Khá",
  [CefrLevel.C1]: "Cao cấp",
  [CefrLevel.C2]: "Bản ngữ",
};

/**
 * Trả về class màu sắc cho huy hiệu CEFR Level
 */
export function getCefrBadgeStyle(level: CefrLevel | string): string {
  switch (level?.toString().toUpperCase()) {
    case CefrLevel.A1:
    case CefrLevel.A2:
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30";
    case CefrLevel.B1:
      return "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30";
    case CefrLevel.B2:
      return "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30";
    case CefrLevel.C1:
      return "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30";
    case CefrLevel.C2:
      return "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30";
    default:
      return "bg-muted text-muted-foreground border-border";
  }
}

export interface DeckExportableWord {
  word: string;
  phonetic?: string | null;
  partOfSpeech: PartOfSpeech;
  cefrLevel: CefrLevel;
  vietnameseMeaning: string;
  englishDefinition?: string | null;
  example?: string | null;
  exampleVi?: string | null;
  collocations?: string[] | null;
  mnemonic?: string | null;
}

/**
 * Định dạng danh sách từ vựng thành chuỗi JSON thuần mảng [...] chuẩn để xuất hoặc chia sẻ.
 */
export function formatDeckToJson(deck: {
  title?: string;
  description?: string | null;
  category?: string | null;
  words: DeckExportableWord[];
}): string {
  const exportList = deck.words.map((w) => ({
    word: w.word.trim(),
    phonetic: w.phonetic?.trim() || null,
    partOfSpeech: w.partOfSpeech,
    cefrLevel: w.cefrLevel,
    vietnameseMeaning: w.vietnameseMeaning.trim(),
    englishDefinition: w.englishDefinition?.trim() || null,
    example: w.example?.trim() || null,
    exampleVi: w.exampleVi?.trim() || null,
    collocations: w.collocations || [],
    mnemonic: w.mnemonic?.trim() || null,
  }));

  return JSON.stringify(exportList, null, 2);
}

/**
 * Tải trực tiếp nội dung chuỗi JSON về máy dưới dạng tệp tin .json
 */
export function downloadJsonFile(content: string, filename: string) {
  const blob = new Blob([content], { type: "application/json;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

