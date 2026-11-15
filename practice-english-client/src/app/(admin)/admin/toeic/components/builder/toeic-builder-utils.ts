import {
  TOEIC_PART_CONFIGS,
  ToeicCatalogDto,
  ToeicExamDetailDto,
  ToeicExamSource,
  ToeicOptionChoice,
  ToeicPartNumber,
  ToeicSectionType,
  UpsertToeicExamRequest,
  UpsertToeicGroupDto,
  UpsertToeicQuestionDto,
} from "@/types/toeic";

export enum ToeicBuilderTab {
  General = "general",
  Builder = "builder",
  Json = "json",
  Preview = "preview",
}

export enum ToeicMediaKind {
  Image = "image",
  Audio = "audio",
}

export enum ToeicStatusFilter {
  All = "all",
  Published = "published",
  Draft = "draft",
}

export const DEFAULT_TOEIC_DURATION_MINUTES = 120;
export const MAX_TOEIC_DURATION_MINUTES = 300;
export const MIN_TOEIC_YEAR = 2000;
export const MAX_TOEIC_YEAR = 2100;
export const MAX_PASSAGES_PER_GROUP = 3;

export function buildToeicMediaFolder(
  slug: string,
  partNumber: ToeicPartNumber,
  kind: ToeicMediaKind
): string {
  const safeSlug = slug.trim().toLowerCase() || "drafts";
  const subfolder = kind === ToeicMediaKind.Image ? "images" : "audios";
  return `toeic/${safeSlug}/part-${partNumber}/${subfolder}`;
}

export const TOEIC_SOURCE_OPTIONS: ToeicExamSource[] = [
  ToeicExamSource.ETS,
  ToeicExamSource.Hacker,
  ToeicExamSource.Economy,
  ToeicExamSource.Custom,
];

export interface ToeicPartMeta {
  partNumber: ToeicPartNumber;
  section: ToeicSectionType;
  label: string;
  targetQuestions: number;
  defaultQuestionsPerGroup: number;
  startQuestion: number;
  hasAudio: boolean;
  hasImage: boolean;
  hasTranscript: boolean;
  hasPassages: boolean;
}

const BUILDER_PART_EXTRAS: Record<
  ToeicPartNumber,
  {
    defaultQuestionsPerGroup: number;
    hasImage: boolean;
    hasTranscript: boolean;
  }
> = {
  [ToeicPartNumber.Part1]: { defaultQuestionsPerGroup: 1, hasImage: true, hasTranscript: true },
  [ToeicPartNumber.Part2]: { defaultQuestionsPerGroup: 1, hasImage: false, hasTranscript: true },
  [ToeicPartNumber.Part3]: { defaultQuestionsPerGroup: 3, hasImage: true, hasTranscript: true },
  [ToeicPartNumber.Part4]: { defaultQuestionsPerGroup: 3, hasImage: true, hasTranscript: true },
  [ToeicPartNumber.Part5]: { defaultQuestionsPerGroup: 1, hasImage: false, hasTranscript: false },
  [ToeicPartNumber.Part6]: { defaultQuestionsPerGroup: 4, hasImage: false, hasTranscript: false },
  [ToeicPartNumber.Part7]: { defaultQuestionsPerGroup: 3, hasImage: true, hasTranscript: false },
};

const PART_ORDER: ToeicPartNumber[] = [
  ToeicPartNumber.Part1,
  ToeicPartNumber.Part2,
  ToeicPartNumber.Part3,
  ToeicPartNumber.Part4,
  ToeicPartNumber.Part5,
  ToeicPartNumber.Part6,
  ToeicPartNumber.Part7,
];

export const TOEIC_PARTS_META: ToeicPartMeta[] = PART_ORDER.map((partNumber) => {
  const cfg = TOEIC_PART_CONFIGS[partNumber];
  const extras = BUILDER_PART_EXTRAS[partNumber];
  return {
    partNumber,
    section: cfg.section,
    label: `Part ${partNumber} • ${cfg.vietnameseTitle}`,
    targetQuestions: cfg.questionCount,
    defaultQuestionsPerGroup: extras.defaultQuestionsPerGroup,
    startQuestion: cfg.startQuestionNumber,
    hasAudio: cfg.hasAudio,
    hasImage: extras.hasImage,
    hasTranscript: extras.hasTranscript,
    hasPassages: cfg.hasPassage,
  };
});

export const TOEIC_SECTION_TOTALS = TOEIC_PARTS_META.reduce(
  (acc, meta) => {
    if (meta.section === ToeicSectionType.Listening) {
      acc.listening += meta.targetQuestions;
    } else {
      acc.reading += meta.targetQuestions;
    }
    acc.total += meta.targetQuestions;
    return acc;
  },
  { listening: 0, reading: 0, total: 0 }
);

export const OPTION_CHOICES: ToeicOptionChoice[] = [
  ToeicOptionChoice.A,
  ToeicOptionChoice.B,
  ToeicOptionChoice.C,
  ToeicOptionChoice.D,
];

export const PART_2_OPTION_CHOICES: ToeicOptionChoice[] = [
  ToeicOptionChoice.A,
  ToeicOptionChoice.B,
  ToeicOptionChoice.C,
];

export function getPartMeta(partNumber: ToeicPartNumber): ToeicPartMeta {
  return (
    TOEIC_PARTS_META.find((p) => p.partNumber === partNumber) ??
    TOEIC_PARTS_META[0]
  );
}

export function slugifyTitle(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function createDefaultQuestion(
  questionNumber: number,
  partNumber: ToeicPartNumber
): UpsertToeicQuestionDto {
  const choices =
    partNumber === ToeicPartNumber.Part2 ? PART_2_OPTION_CHOICES : OPTION_CHOICES;

  return {
    questionNumber,
    promptEn: "",
    promptVi: "",
    correctChoice: ToeicOptionChoice.A,
    evidenceSentenceIds: [],
    options: choices.map((choice) => ({
      choice,
      textEn: "",
      textVi: "",
      distractorExplanation: "",
    })),
    explanation: {
      generalRationale: "",
      grammarRule: "",
      keyTakeaway: "",
    },
  };
}

export function createDefaultGroup(
  partNumber: ToeicPartNumber,
  allGroups: UpsertToeicGroupDto[]
): UpsertToeicGroupDto {
  const meta = getPartMeta(partNumber);
  const partGroups = allGroups.filter((g) => g.partNumber === partNumber);

  const currentPartCount = partGroups.reduce(
    (sum, g) => sum + g.questions.length,
    0
  );
  const remaining = Math.max(1, meta.targetQuestions - currentPartCount);
  const questionCount = Math.min(meta.defaultQuestionsPerGroup, remaining);

  const nextQuestionStart = meta.startQuestion + currentPartCount;
  const orderIndex = partGroups.length + 1;
  const groupCode = `group-p${partNumber}-${orderIndex}-${Date.now().toString(36).slice(-4)}`;

  const questions = Array.from({ length: questionCount }, (_, idx) =>
    createDefaultQuestion(nextQuestionStart + idx, partNumber)
  );

  return {
    groupCode,
    partNumber,
    orderIndex,
    title: "",
    instructions: "",
    audioUrl: "",
    imageUrl: "",
    imageAlt: "",
    passages: meta.hasPassages
      ? [
          {
            id: `p-${groupCode}-1`,
            passageIndex: 1,
            title: "Document 1",
            content: "",
            htmlContent: "",
            htmlContentVi: "",
            imageUrl: null,
            imageAlt: null,
            evidenceRegions: [],
            bilingualSentences: [],
          },
        ]
      : [],
    transcriptSentences: [],
    evidenceRegions: [],
    targetVocabularies: [],
    questions,
  };
}

export function renumberExamGroups(
  groups: UpsertToeicGroupDto[]
): UpsertToeicGroupDto[] {
  const result: UpsertToeicGroupDto[] = [];

  for (const meta of TOEIC_PARTS_META) {
    const partGroups = groups
      .filter((g) => g.partNumber === meta.partNumber)
      .sort((a, b) => a.orderIndex - b.orderIndex);

    let nextNumber = meta.startQuestion;
    partGroups.forEach((group, gIdx) => {
      const updatedQuestions = group.questions.map((q) => {
        const assigned = nextNumber;
        nextNumber += 1;
        return { ...q, questionNumber: assigned };
      });
      result.push({
        ...group,
        orderIndex: gIdx + 1,
        questions: updatedQuestions,
      });
    });
  }

  return result;
}

const GRAPHIC_QUESTION_REGEX =
  /\b(look at the graphic|chart|table|map|schedule|graph|diagram|sign|coupon|receipt|menu|form|list|directory|floor plan|itinerary|timeline)\b/i;

export function getGroupMissingMaterials(group: UpsertToeicGroupDto): string[] {
  const missing: string[] = [];
  const hasAudio = Boolean(group.audioUrl?.trim());
  const hasImage = Boolean(group.imageUrl?.trim());

  if (group.partNumber === ToeicPartNumber.Part1) {
    if (!hasImage) missing.push("Thiếu ảnh");
    if (!hasAudio) missing.push("Thiếu audio");
  } else if (group.partNumber === ToeicPartNumber.Part2) {
    if (!hasAudio) missing.push("Thiếu audio");
  } else if (
    group.partNumber === ToeicPartNumber.Part3 ||
    group.partNumber === ToeicPartNumber.Part4
  ) {
    if (!hasAudio) missing.push("Thiếu audio");
    const needsGraphic =
      Boolean(group.imageAlt?.trim()) ||
      group.questions.some((q) => GRAPHIC_QUESTION_REGEX.test(q.promptEn || ""));
    const hasGraphic =
      hasImage || Boolean(group.passages?.some((p) => Boolean(p.imageUrl?.trim())));
    if (needsGraphic && !hasGraphic) {
      missing.push("Thiếu ảnh");
    }
  } else if (
    group.partNumber === ToeicPartNumber.Part6 ||
    group.partNumber === ToeicPartNumber.Part7
  ) {
    const hasPassage =
      hasImage ||
      Boolean(group.passageText?.trim()) ||
      Boolean(
        group.passages?.some(
          (p) =>
            Boolean(p.htmlContent?.trim()) ||
            Boolean(p.content?.trim()) ||
            Boolean(p.imageUrl?.trim())
        )
      );
    if (!hasPassage) {
      missing.push("Thiếu đoạn văn");
    }
  }

  return missing;
}

export type ToeicJsonImportValidationResult =
  | {
      ok: true;
      groups: UpsertToeicGroupDto[];
      metadata: Record<string, unknown> | null;
    }
  | { ok: false; message: string };

export function validateToeicImportJson(
  rawText: string
): ToeicJsonImportValidationResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return {
      ok: false,
      message: "Vui lòng dán JSON hoặc chọn file JSON trước khi áp dụng.",
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return {
      ok: false,
      message: "JSON không hợp lệ. Vui lòng kiểm tra lại cú pháp.",
    };
  }

  const rawGroups = extractImportedGroups(parsed);
  if (!rawGroups) {
    return {
      ok: false,
      message: "JSON phải là mảng groups hoặc object có thuộc tính groups.",
    };
  }

  if (rawGroups.length === 0) {
    return {
      ok: false,
      message: "Danh sách groups trong JSON đang rỗng.",
    };
  }

  for (let i = 0; i < rawGroups.length; i += 1) {
    const errorMessage = validateImportedGroup(rawGroups[i], i);
    if (errorMessage) {
      return { ok: false, message: errorMessage };
    }
  }

  const metadata =
    parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;

  return { ok: true, groups: rawGroups as UpsertToeicGroupDto[], metadata };
}

function extractImportedGroups(parsed: unknown): unknown[] | null {
  if (Array.isArray(parsed)) return parsed;
  if (parsed && typeof parsed === "object") {
    const candidate = (parsed as { groups?: unknown }).groups;
    if (Array.isArray(candidate)) return candidate;
  }
  return null;
}

function validateImportedGroup(rawGroup: unknown, index: number): string | null {
  if (!rawGroup || typeof rawGroup !== "object") {
    return `Nhóm #${index + 1}: dữ liệu nhóm phải là object.`;
  }

  const group = rawGroup as Record<string, unknown>;
  const partNumber = group.partNumber;
  if (
    typeof partNumber !== "number" ||
    !Number.isInteger(partNumber) ||
    partNumber < 1 ||
    partNumber > 7
  ) {
    return `Nhóm #${index + 1}: partNumber không hợp lệ (phải là số nguyên từ 1 đến 7).`;
  }

  if (!Array.isArray(group.questions) || group.questions.length === 0) {
    return `Part ${partNumber} (nhóm #${index + 1}): thiếu mảng questions hoặc không có câu hỏi nào.`;
  }

  for (let qIdx = 0; qIdx < group.questions.length; qIdx += 1) {
    const errorMessage = validateImportedQuestion(
      group.questions[qIdx],
      partNumber as ToeicPartNumber,
      index,
      qIdx
    );
    if (errorMessage) return errorMessage;
  }

  return null;
}

function validateImportedQuestion(
  rawQuestion: unknown,
  partNumber: ToeicPartNumber,
  groupIndex: number,
  questionIndex: number
): string | null {
  const prefix = `Part ${partNumber} (nhóm #${groupIndex + 1}, câu #${questionIndex + 1})`;
  if (!rawQuestion || typeof rawQuestion !== "object") {
    return `${prefix}: dữ liệu câu hỏi không hợp lệ.`;
  }

  const q = rawQuestion as Record<string, unknown>;
  const validChoices: string[] =
    partNumber === ToeicPartNumber.Part2
      ? PART_2_OPTION_CHOICES
      : OPTION_CHOICES;
  const minOptions = partNumber === ToeicPartNumber.Part2 ? 3 : 4;

  const choice =
    typeof q.correctChoice === "string"
      ? q.correctChoice.trim().toUpperCase()
      : "";
  if (!validChoices.includes(choice)) {
    return `${prefix}: correctChoice "${String(q.correctChoice ?? "")}" không hợp lệ (cần ${validChoices.join("/")}).`;
  }

  if (!Array.isArray(q.options) || q.options.length < minOptions) {
    return `${prefix}: cần ít nhất ${minOptions} lựa chọn trong options.`;
  }

  return null;
}

export interface ToeicValidationError {
  tab: ToeicBuilderTab;
  partNumber?: ToeicPartNumber;
  groupCode?: string;
  message: string;
}

export type ToeicSubmitValidationResult =
  | { ok: true }
  | { ok: false; error: ToeicValidationError };

export function validateToeicExamBeforeSubmit(params: {
  title: string;
  slug: string;
  year: number;
  durationMinutes: number;
  isPublished: boolean;
  groups: UpsertToeicGroupDto[];
}): ToeicSubmitValidationResult {
  if (!params.title.trim()) {
    return {
      ok: false,
      error: {
        tab: ToeicBuilderTab.General,
        message: "Vui lòng nhập Tiêu đề đề thi ở tab Thông tin chung.",
      },
    };
  }

  if (!params.slug.trim()) {
    return {
      ok: false,
      error: {
        tab: ToeicBuilderTab.General,
        message: "Vui lòng nhập Slug ở tab Thông tin chung.",
      },
    };
  }

  if (
    !Number.isFinite(params.year) ||
    params.year < MIN_TOEIC_YEAR ||
    params.year > MAX_TOEIC_YEAR
  ) {
    return {
      ok: false,
      error: {
        tab: ToeicBuilderTab.General,
        message: `Năm phát hành phải nằm trong khoảng ${MIN_TOEIC_YEAR}-${MAX_TOEIC_YEAR}.`,
      },
    };
  }

  if (
    !Number.isFinite(params.durationMinutes) ||
    params.durationMinutes < 1 ||
    params.durationMinutes > MAX_TOEIC_DURATION_MINUTES
  ) {
    return {
      ok: false,
      error: {
        tab: ToeicBuilderTab.General,
        message: `Thời lượng làm bài phải từ 1 đến ${MAX_TOEIC_DURATION_MINUTES} phút.`,
      },
    };
  }

  if (params.groups.length === 0) {
    return {
      ok: false,
      error: {
        tab: ToeicBuilderTab.Builder,
        message: "Đề thi phải có ít nhất 1 nhóm câu hỏi.",
      },
    };
  }

  if (!params.isPublished) {
    return { ok: true };
  }

  for (const group of params.groups) {
    if (!group.questions || group.questions.length === 0) {
      return {
        ok: false,
        error: {
          tab: ToeicBuilderTab.Builder,
          partNumber: group.partNumber,
          groupCode: group.groupCode,
          message: `Part ${group.partNumber} (Nhóm ${group.orderIndex}): chưa có câu hỏi nào.`,
        },
      };
    }

    const missing = getGroupMissingMaterials(group);
    if (missing.length > 0) {
      return {
        ok: false,
        error: {
          tab: ToeicBuilderTab.Builder,
          partNumber: group.partNumber,
          groupCode: group.groupCode,
          message: `Part ${group.partNumber} (Nhóm ${group.orderIndex}): ${missing.join(", ")}.`,
        },
      };
    }

    const validChoices =
      group.partNumber === ToeicPartNumber.Part2
        ? PART_2_OPTION_CHOICES
        : OPTION_CHOICES;
    const requiresPromptEn =
      group.partNumber === ToeicPartNumber.Part3 ||
      group.partNumber === ToeicPartNumber.Part4 ||
      group.partNumber === ToeicPartNumber.Part5 ||
      group.partNumber === ToeicPartNumber.Part7;

    for (const q of group.questions) {
      if (!validChoices.includes(q.correctChoice)) {
        return {
          ok: false,
          error: {
            tab: ToeicBuilderTab.Builder,
            partNumber: group.partNumber,
            groupCode: group.groupCode,
            message: `Câu ${q.questionNumber} (Part ${group.partNumber}): đáp án đúng "${q.correctChoice}" không hợp lệ.`,
          },
        };
      }

      if (requiresPromptEn && !q.promptEn?.trim()) {
        return {
          ok: false,
          error: {
            tab: ToeicBuilderTab.Builder,
            partNumber: group.partNumber,
            groupCode: group.groupCode,
            message: `Câu ${q.questionNumber} (Part ${group.partNumber}): chưa có nội dung câu hỏi.`,
          },
        };
      }
    }
  }

  return { ok: true };
}

export function normalizeToeicSource(rawSource: unknown): ToeicExamSource | null {
  if (typeof rawSource !== "string" || !rawSource.trim()) return null;
  const trimmed = rawSource.trim();
  const exact = TOEIC_SOURCE_OPTIONS.find(
    (s) => s.toLowerCase() === trimmed.toLowerCase()
  );
  if (exact) return exact;
  const prefix = TOEIC_SOURCE_OPTIONS.find((s) =>
    trimmed.toLowerCase().startsWith(s.toLowerCase())
  );
  return prefix ?? ToeicExamSource.Custom;
}

export type ToeicGroupJsonImportResult =
  | { ok: true; group: UpsertToeicGroupDto }
  | { ok: false; message: string };

export function validateAndNormalizeGroupJson(
  rawText: string,
  currentGroup: UpsertToeicGroupDto
): ToeicGroupJsonImportResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { ok: false, message: "Vui lòng dán hoặc tải file JSON trước khi áp dụng." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, message: "Cú pháp JSON không hợp lệ." };
  }

  const candidate = Array.isArray(parsed)
    ? parsed[0]
    : parsed &&
        typeof parsed === "object" &&
        Array.isArray((parsed as { groups?: unknown }).groups)
      ? (parsed as { groups: unknown[] }).groups[0]
      : parsed;

  if (!candidate || typeof candidate !== "object") {
    return { ok: false, message: "JSON không đúng định dạng một nhóm câu hỏi." };
  }

  const candidateObj = candidate as Partial<UpsertToeicGroupDto>;
  const rawQuestions = Array.isArray(candidateObj.questions)
    ? candidateObj.questions
    : null;

  if (!rawQuestions || rawQuestions.length === 0) {
    return {
      ok: false,
      message: "JSON nhóm cần có mảng 'questions' chứa ít nhất 1 câu hỏi.",
    };
  }

  const normalizedQuestions: UpsertToeicQuestionDto[] = rawQuestions.map(
    (q: Partial<UpsertToeicQuestionDto>, idx: number) => {
      const fallback = createDefaultQuestion(
        (currentGroup.questions[idx]?.questionNumber ??
          currentGroup.questions[0]?.questionNumber ??
          1) + idx,
        currentGroup.partNumber
      );
      return {
        ...fallback,
        ...q,
        questionNumber:
          typeof q.questionNumber === "number"
            ? q.questionNumber
            : fallback.questionNumber,
        evidenceSentenceIds: Array.isArray(q.evidenceSentenceIds)
          ? q.evidenceSentenceIds
          : [],
        options:
          Array.isArray(q.options) && q.options.length > 0
            ? q.options
            : fallback.options,
        explanation: q.explanation ?? fallback.explanation,
      };
    }
  );

  const merged: UpsertToeicGroupDto = {
    ...currentGroup,
    ...candidateObj,
    groupCode: currentGroup.groupCode,
    partNumber: currentGroup.partNumber,
    orderIndex: currentGroup.orderIndex,
    questions: normalizedQuestions,
  };

  return { ok: true, group: merged };
}

export function mapExamDetailToUpsertRequest(
  detail: ToeicExamDetailDto,
  catalogMeta?: ToeicCatalogDto | null,
  overrides?: Partial<UpsertToeicExamRequest>
): UpsertToeicExamRequest {
  const groups: UpsertToeicGroupDto[] = detail.groups.map((g, idx) => ({
    groupCode: g.groupCode || `group-p${g.partNumber}-${idx + 1}`,
    partNumber: g.partNumber,
    orderIndex: g.orderIndex,
    audioUrl: g.audioUrl ?? null,
    imageUrl: g.imageUrl ?? null,
    imageAlt: g.imageAlt ?? null,
    passageText: g.passageText ?? null,
    passages: g.documents.map((d) => ({
      id: d.id,
      passageIndex: d.passageIndex ?? null,
      title: d.title ?? null,
      content: d.content ?? "",
      htmlContent: d.contentHtmlEn ?? null,
      htmlContentVi: d.contentHtmlVi ?? null,
      imageUrl: d.imageUrl ?? null,
      imageAlt: d.imageAlt ?? null,
      evidenceRegions: d.evidenceRegions ?? [],
      bilingualSentences: (d.sentences ?? []).map((s, sIdx) => ({
        id: s.id,
        index: s.orderIndex ?? sIdx + 1,
        speaker: s.speaker ?? null,
        englishText: s.englishText,
        vietnameseText: s.vietnameseText,
        audioStartSeconds: s.startSeconds ?? null,
        audioEndSeconds: s.endSeconds ?? null,
      })),
    })),
    transcriptSentences: g.transcriptSentences ?? [],
    evidenceRegions: g.evidenceRegions ?? [],
    targetVocabularies: g.vocabularies ?? [],
    questions: g.questions.map((q) => ({
      questionNumber: q.questionNumber,
      promptEn: q.promptEn,
      promptVi: q.promptVi ?? null,
      correctChoice: q.correctChoice ?? ToeicOptionChoice.A,
      evidenceSentenceIds: q.evidenceSentenceIds ?? [],
      options: q.options.map((opt) => ({
        choice: opt.key,
        textEn: opt.text,
        textVi: opt.translation ?? null,
      })),
      explanation: q.explanation ?? { generalRationale: "" },
      targetVocabularies: q.vocabularies ?? [],
    })),
  }));

  return {
    slug: detail.slug,
    title: detail.title,
    description: detail.description,
    source: detail.source,
    year: detail.year,
    durationMinutes: detail.durationMinutes,
    audioUrl: detail.audioUrl ?? null,
    availableParts: detail.availableParts,
    isPublished: detail.isPublished ?? catalogMeta?.isPublished ?? true,
    groups,
    ...overrides,
  };
}

