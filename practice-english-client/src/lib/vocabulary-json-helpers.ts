import { VocabularyItem, CefrLevel, PartOfSpeech } from "@/types/vocabulary";
import { toTrimmedString, toOptionalString } from "./utils";

export function generateClientUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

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

export const SAMPLE_SENTENCE_VOCAB_MATRIX_TEMPLATE = `[
  [
    {
      "word": "bustling",
      "phonetic": "/ˈbʌs.lɪŋ/",
      "partOfSpeech": "Adjective",
      "cefrLevel": "B2",
      "vietnameseMeaning": "nhộn nhịp, hối hả, tấp nập",
      "englishDefinition": "full of busy activity, crowded and lively",
      "example": "In the bustling streets of Hanoi, coffee is more than just a drink.",
      "exampleVi": "Trên những con phố nhộn nhịp của Hà Nội, cà phê không chỉ là một thức uống.",
      "collocations": ["bustling streets", "bustling city"],
      "mnemonic": "Gợi nhớ từ 'bustle' nghe như tiếng bước chân rộn rã trên phố"
    }
  ],
  [],
  [
    {
      "word": "brew",
      "phonetic": "/bruː/",
      "partOfSpeech": "Verb",
      "cefrLevel": "B1",
      "vietnameseMeaning": "pha (trà, cà phê)",
      "englishDefinition": "to make a hot drink like tea or coffee by soaking ingredients in hot water",
      "example": "Traditional sidewalk stalls still brew coffee drop by drop.",
      "exampleVi": "Những quán cóc vỉa hè truyền thống vẫn pha từng giọt cà phê tí tách.",
      "collocations": ["brew coffee", "freshly brewed"],
      "mnemonic": "Âm 'brew' tựa như tiếng nước sôi sùng sục pha cà phê"
    }
  ]
]`;

export function normalizePartOfSpeech(raw?: unknown): PartOfSpeech {
  const str = String(raw || PartOfSpeech.Noun).trim();
  const matched = Object.values(PartOfSpeech).find(
    (pos) => pos.toLowerCase() === str.toLowerCase()
  );
  return matched || PartOfSpeech.Noun;
}

export function normalizeCefrLevel(raw?: unknown): CefrLevel {
  const str = String(raw || CefrLevel.B1).trim().toUpperCase();
  const matched = Object.values(CefrLevel).find(
    (lvl) => lvl.toUpperCase() === str
  );
  return matched || CefrLevel.B1;
}

function normalizeRawVocabularyItem(rawItem: unknown): VocabularyItem | null {
  if (!rawItem || typeof rawItem !== "object" || Array.isArray(rawItem)) {
    return null;
  }
  const item = rawItem as Record<string, unknown>;

  const word = toTrimmedString(item.word);
  if (!word) return null;

  const phonetic = toTrimmedString(item.phonetic);
  const partOfSpeech = normalizePartOfSpeech(item.partOfSpeech);
  const cefrLevel = normalizeCefrLevel(item.cefrLevel);

  const vietnameseMeaning = toTrimmedString(item.vietnameseMeaning);
  const englishDefinition = toTrimmedString(item.englishDefinition);
  const example = toTrimmedString(item.example);
  const exampleVi = toTrimmedString(item.exampleVi);

  let collocations: string[] = [];
  if (Array.isArray(item.collocations)) {
    collocations = item.collocations.map((c) => String(c).trim()).filter(Boolean);
  } else if (typeof item.collocations === "string") {
    collocations = item.collocations.split(",").map((c) => c.trim()).filter(Boolean);
  }

  const mnemonic = toTrimmedString(item.mnemonic);

  return {
    id: toOptionalString(item.id) || generateClientUuid(),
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
  };
}

/**
 * Bóc tách chuỗi JSON thuần từ văn bản do AI trả về (hỗ trợ markdown ```json ... ``` hoặc văn bản bao quanh).
 */
export function extractJsonFromText(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = (fenceMatch?.[1] ?? trimmed).trim();

  if (candidate.startsWith("[") || candidate.startsWith("{")) {
    return candidate;
  }

  const firstArrayIdx = candidate.indexOf("[");
  const firstObjIdx = candidate.indexOf("{");
  const startCandidates = [firstArrayIdx, firstObjIdx].filter((i) => i !== -1);
  if (startCandidates.length === 0) return candidate;

  const startIdx = Math.min(...startCandidates);
  const openChar = candidate[startIdx];
  const closeChar = openChar === "[" ? "]" : "}";
  const endIdx = candidate.lastIndexOf(closeChar);

  return endIdx > startIdx ? candidate.slice(startIdx, endIdx + 1).trim() : candidate;
}

/**
 * Sinh prompt tiếng Việt chuẩn hóa để người học copy sang ChatGPT/Gemini tạo dữ liệu từ vựng JSON.
 */
export function buildAiVocabPrompt(
  word?: string,
  contextSentence?: string
): string {
  const cleanWord = word?.trim();
  const cleanContext = contextSentence?.trim();

  const targetLine = cleanWord
    ? `- Từ/Cụm từ: "${cleanWord}"`
    : `- Danh sách từ/cụm từ cần tra: [Điền 1 hoặc nhiều từ vào đây]`;
  const contextLine = cleanContext
    ? `\n- Ngữ cảnh câu TOEIC: "${cleanContext}"`
    : "";

  return [
    "Hãy đóng vai chuyên gia luyện thi TOEIC. Tạo dữ liệu từ vựng tiếng Anh dạng JSON hợp lệ (CHỈ trả về JSON thuần, không giải thích thêm) cho từ/cụm từ sau:",
    `${targetLine}${contextLine}`,
    "",
    "Yêu cầu trả về đúng cấu trúc JSON sau (nếu có nhiều từ thì trả về mảng [...]):",
    "{",
    '  "word": "từ hoặc cụm từ tiếng Anh chuẩn",',
    '  "phonetic": "/phiên âm IPA chuẩn Mỹ/",',
    '  "partOfSpeech": "chỉ chọn 1 trong: Noun, Verb, Adjective, Adverb, Phrase, PhrasalVerb, Idiom, Preposition, Conjunction",',
    '  "cefrLevel": "chỉ chọn 1 trong: A1, A2, B1, B2, C1, C2",',
    '  "vietnameseMeaning": "nghĩa tiếng Việt ngắn gọn, sát ngữ cảnh TOEIC nhất",',
    '  "englishDefinition": "định nghĩa tiếng Anh ngắn gọn",',
    '  "example": "câu ví dụ tiếng Anh hoàn chỉnh (ưu tiên hoàn thiện câu ngữ cảnh ở trên nếu có)",',
    '  "exampleVi": "dịch tiếng Việt câu ví dụ",',
    '  "collocations": ["cụm từ đi kèm 1", "cụm từ đi kèm 2"],',
    '  "mnemonic": "mẹo ghi nhớ ngắn gọn (hoặc để trống)"',
    "}",
  ].join("\n");
}

/**
 * Phân tích chuỗi JSON thành danh sách từ vựng VocabularyItem hợp lệ (1 object hoặc mảng [...]),
 * chuẩn hóa theo đúng cấu trúc DTO backend (CreateVocabularyDto / VocabularyDto).
 */
export function parseVocabularyJson(jsonString: string): { items: VocabularyItem[]; error?: string } {
  const extracted = extractJsonFromText(jsonString);
  if (!extracted) return { items: [] };

  let parsed: unknown;
  try {
    parsed = JSON.parse(extracted);
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Cú pháp không hợp lệ";
    return { items: [], error: `Cú pháp JSON không hợp lệ: ${errorMsg}` };
  }

  let rawList: unknown[] = [];
  if (Array.isArray(parsed)) {
    rawList = parsed;
  } else if (parsed && typeof parsed === "object") {
    const record = parsed as Record<string, unknown>;

    if (typeof record.word === "string" && record.word.trim().length > 0) {
      rawList = [record];
    } else {
      const possibleArray =
        record.vocabularies ||
        record.words ||
        Object.values(record).find(
          (v) =>
            Array.isArray(v) &&
            v.some((item) => item && typeof item === "object" && !Array.isArray(item))
        );

      if (Array.isArray(possibleArray)) {
        rawList = possibleArray;
      } else {
        return {
          items: [],
          error: "Dữ liệu JSON phải là một đối tượng từ vựng ({ \"word\": \"...\" }) hoặc một mảng danh sách từ vựng ([...]).",
        };
      }
    }
  } else {
    return { items: [], error: "Dữ liệu JSON không hợp lệ" };
  }

  const seenKeys = new Set<string>();
  const items: VocabularyItem[] = [];

  for (const rawItem of rawList) {
    const normalized = normalizeRawVocabularyItem(rawItem);
    if (!normalized) continue;

    // Trùng từ vẫn giữ; chỉ loại bỏ khi cả 3: từ (word), từ loại (partOfSpeech) và level (cefrLevel) đều giống nhau
    const uniqueKey = `${normalized.word.toLowerCase()}::${normalized.partOfSpeech.toLowerCase()}::${normalized.cefrLevel.toLowerCase()}`;
    if (seenKeys.has(uniqueKey)) {
      continue;
    }
    seenKeys.add(uniqueKey);
    items.push(normalized);
  }

  return { items };
}

export interface ParsedSentenceVocabMatrixResult {
  matrix: VocabularyItem[][];
  totalWords: number;
  nonEmptySentenceCount: number;
  error?: string;
}

/**
 * Phân tích chuỗi JSON ma trận 2 chiều [[], []] theo chỉ số câu cho Article.
 * Phần tử thứ i tương ứng với câu thứ i+1; mảng rỗng [] biểu thị câu không có từ vựng mục tiêu.
 */
export function parseSentenceVocabMatrixJson(jsonString: string): ParsedSentenceVocabMatrixResult {
  if (!jsonString.trim()) {
    return { matrix: [], totalWords: 0, nonEmptySentenceCount: 0 };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonString);
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Cú pháp không hợp lệ";
    return {
      matrix: [],
      totalWords: 0,
      nonEmptySentenceCount: 0,
      error: `Cú pháp JSON không hợp lệ: ${errorMsg}`,
    };
  }

  if (!Array.isArray(parsed)) {
    return {
      matrix: [],
      totalWords: 0,
      nonEmptySentenceCount: 0,
      error: "Dữ liệu JSON phải là một mảng 2 chiều theo từng câu (ví dụ: [ [ { \"word\": \"...\" } ], [] ]).",
    };
  }

  const matrix: VocabularyItem[][] = [];
  let totalWords = 0;
  let nonEmptySentenceCount = 0;

  for (let i = 0; i < parsed.length; i++) {
    const sentenceRawList = parsed[i];
    if (!Array.isArray(sentenceRawList)) {
      return {
        matrix: [],
        totalWords: 0,
        nonEmptySentenceCount: 0,
        error: `Phần tử tại vị trí câu #${i + 1} phải là một mảng (dùng [] nếu câu không có từ vựng mục tiêu).`,
      };
    }

    const seenInSentence = new Set<string>();
    const sentenceItems: VocabularyItem[] = [];

    for (const rawItem of sentenceRawList) {
      const normalized = normalizeRawVocabularyItem(rawItem);
      if (!normalized) continue;

      const key = `${normalized.word.toLowerCase()}::${normalized.partOfSpeech.toLowerCase()}::${normalized.vietnameseMeaning.toLowerCase()}`;
      if (seenInSentence.has(key)) continue;
      seenInSentence.add(key);

      sentenceItems.push(normalized);
      totalWords++;
    }

    if (sentenceItems.length > 0) {
      nonEmptySentenceCount++;
    }
    matrix.push(sentenceItems);
  }

  return { matrix, totalWords, nonEmptySentenceCount };
}

export const PART_OF_SPEECH_MAP: Record<PartOfSpeech, string> = {
  [PartOfSpeech.Noun]: "N",
  [PartOfSpeech.Verb]: "V",
  [PartOfSpeech.Adjective]: "Adj",
  [PartOfSpeech.Adverb]: "Adv",
  [PartOfSpeech.Phrase]: "Phr",
  [PartOfSpeech.PhrasalVerb]: "Phr v",
  [PartOfSpeech.Idiom]: "Idm",
  [PartOfSpeech.Preposition]: "Prep",
  [PartOfSpeech.Conjunction]: "Conj",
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
    word: toTrimmedString(w.word),
    phonetic: toOptionalString(w.phonetic),
    partOfSpeech: w.partOfSpeech,
    cefrLevel: w.cefrLevel,
    vietnameseMeaning: toTrimmedString(w.vietnameseMeaning),
    englishDefinition: toOptionalString(w.englishDefinition),
    example: toOptionalString(w.example),
    exampleVi: toOptionalString(w.exampleVi),
    collocations: w.collocations || [],
    mnemonic: toOptionalString(w.mnemonic),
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

