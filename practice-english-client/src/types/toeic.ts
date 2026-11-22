import { CefrLevel, PartOfSpeech } from "./vocabulary";

export { CefrLevel, PartOfSpeech };

export enum ToeicPartNumber {
  Part1 = 1,
  Part2 = 2,
  Part3 = 3,
  Part4 = 4,
  Part5 = 5,
  Part6 = 6,
  Part7 = 7,
}

export const ALL_TOEIC_PARTS: ToeicPartNumber[] = [
  ToeicPartNumber.Part1,
  ToeicPartNumber.Part2,
  ToeicPartNumber.Part3,
  ToeicPartNumber.Part4,
  ToeicPartNumber.Part5,
  ToeicPartNumber.Part6,
  ToeicPartNumber.Part7,
];

export enum ToeicSectionType {
  Listening = "listening",
  Reading = "reading",
}

export enum ToeicExamSource {
  ETS = "ETS",
  Hacker = "Hacker",
  Economy = "Economy",
  Custom = "Custom",
}

export const TOEIC_SOURCE_LABELS: Record<ToeicExamSource, string> = {
  [ToeicExamSource.ETS]: "ETS",
  [ToeicExamSource.Hacker]: "Hacker",
  [ToeicExamSource.Economy]: "Economy",
  [ToeicExamSource.Custom]: "Tự biên soạn",
};

export const TOEIC_FILTER_YEARS: readonly number[] = [2026, 2024, 2023];

export enum ToeicExamMode {
  Full = "full",
  Practice = "practice",
}

export enum ToeicOptionChoice {
  A = "A",
  B = "B",
  C = "C",
  D = "D",
}

export enum ToeicScoreBand {
  Under350 = "Under350",
  Band350To495 = "Band350To495",
  Band500To645 = "Band500To645",
  Band650To795 = "Band650To795",
  Band800To900 = "Band800To900",
  Above900 = "Above900",
}

export interface ToeicPartConfig {
  partNumber: ToeicPartNumber;
  name: string;
  vietnameseTitle: string;
  section: ToeicSectionType;
  description: string;
  questionCount: number;
  startQuestionNumber: number;
  endQuestionNumber: number;
  choicesCount: 3 | 4;
  hasAudio: boolean;
  hasPassage: boolean;
  hasImages: boolean;
  targetSecondsPerQuestion: number;
}

export const TOEIC_PART_CONFIGS: Record<ToeicPartNumber, ToeicPartConfig> = {
  [ToeicPartNumber.Part1]: {
    partNumber: ToeicPartNumber.Part1,
    name: "Part 1: Photographs",
    vietnameseTitle: "Photographs",
    section: ToeicSectionType.Listening,
    description: "Thí sinh nhìn một bức ảnh và nghe 4 câu miêu tả để chọn câu trả lời đúng nhất.",
    questionCount: 6,
    startQuestionNumber: 1,
    endQuestionNumber: 6,
    choicesCount: 4,
    hasAudio: true,
    hasPassage: false,
    hasImages: true,
    targetSecondsPerQuestion: 25,
  },
  [ToeicPartNumber.Part2]: {
    partNumber: ToeicPartNumber.Part2,
    name: "Part 2: Question-Response",
    vietnameseTitle: "Question-Response",
    section: ToeicSectionType.Listening,
    description: "Thí sinh nghe một câu hỏi hoặc phát biểu kèm 3 câu phản hồi để chọn phản hồi phù hợp nhất.",
    questionCount: 25,
    startQuestionNumber: 7,
    endQuestionNumber: 31,
    choicesCount: 3,
    hasAudio: true,
    hasPassage: false,
    hasImages: false,
    targetSecondsPerQuestion: 18,
  },
  [ToeicPartNumber.Part3]: {
    partNumber: ToeicPartNumber.Part3,
    name: "Part 3: Short Conversations",
    vietnameseTitle: "Short Conversations",
    section: ToeicSectionType.Listening,
    description: "Thí sinh nghe 13 đoạn hội thoại (mỗi đoạn 3 câu hỏi) giữa 2 hoặc 3 người nói kèm đồ họa.",
    questionCount: 39,
    startQuestionNumber: 32,
    endQuestionNumber: 70,
    choicesCount: 4,
    hasAudio: true,
    hasPassage: false,
    hasImages: true,
    targetSecondsPerQuestion: 25,
  },
  [ToeicPartNumber.Part4]: {
    partNumber: ToeicPartNumber.Part4,
    name: "Part 4: Short Talks",
    vietnameseTitle: "Short Talks",
    section: ToeicSectionType.Listening,
    description: "Thí sinh nghe 10 bài độc thoại ngắn (mỗi bài 3 câu hỏi) như thông báo, tin nhắn thoại, bản tin.",
    questionCount: 30,
    startQuestionNumber: 71,
    endQuestionNumber: 100,
    choicesCount: 4,
    hasAudio: true,
    hasPassage: false,
    hasImages: false,
    targetSecondsPerQuestion: 25,
  },
  [ToeicPartNumber.Part5]: {
    partNumber: ToeicPartNumber.Part5,
    name: "Part 5: Incomplete Sentences",
    vietnameseTitle: "Incomplete Sentences",
    section: ToeicSectionType.Reading,
    description: "Thí sinh hoàn thành 30 câu văn độc lập bằng cách chọn từ hoặc cụm từ thích hợp nhất.",
    questionCount: 30,
    startQuestionNumber: 101,
    endQuestionNumber: 130,
    choicesCount: 4,
    hasAudio: false,
    hasPassage: false,
    hasImages: false,
    targetSecondsPerQuestion: 20,
  },
  [ToeicPartNumber.Part6]: {
    partNumber: ToeicPartNumber.Part6,
    name: "Part 6: Text Completion",
    vietnameseTitle: "Text Completion",
    section: ToeicSectionType.Reading,
    description: "Thí sinh đọc 4 đoạn văn (mỗi đoạn 4 câu hỏi) và chọn từ, cụm từ hoặc cả câu văn phù hợp.",
    questionCount: 16,
    startQuestionNumber: 131,
    endQuestionNumber: 146,
    choicesCount: 4,
    hasAudio: false,
    hasPassage: true,
    hasImages: false,
    targetSecondsPerQuestion: 30,
  },
  [ToeicPartNumber.Part7]: {
    partNumber: ToeicPartNumber.Part7,
    name: "Part 7: Reading Comprehension",
    vietnameseTitle: "Reading Comprehension",
    section: ToeicSectionType.Reading,
    description: "Thí sinh đọc các bài đọc đơn (29 câu), bài đọc kép (10 câu) và bài đọc ba (15 câu) để trả lời.",
    questionCount: 54,
    startQuestionNumber: 147,
    endQuestionNumber: 200,
    choicesCount: 4,
    hasAudio: false,
    hasPassage: true,
    hasImages: false,
    targetSecondsPerQuestion: 60,
  },
};

export type ToeicPaceStatus = "fast" | "near" | "slow";

export interface ToeicPaceFeedback {
  targetSeconds: number;
  status: ToeicPaceStatus;
  shortLabel: string;
  feedbackMessage: string;
}

export function evaluatePartPace(
  partNumber: ToeicPartNumber,
  avgSeconds: number,
  accuracyPercentage: number
): ToeicPaceFeedback {
  const targetSeconds = TOEIC_PART_CONFIGS[partNumber]?.targetSecondsPerQuestion ?? 30;

  if (avgSeconds <= targetSeconds) {
    return {
      targetSeconds,
      status: "fast",
      shortLabel: "Đạt chuẩn",
      feedbackMessage:
        accuracyPercentage >= 75
          ? `Tốc độ tốt (mốc ≤ ${targetSeconds}s/câu) — tiếp tục giữ vững phong độ!`
          : `Tốc độ đạt chuẩn (mốc ≤ ${targetSeconds}s/câu), nên đọc kỹ thêm để nâng tỷ lệ đúng.`,
    };
  }

  if (avgSeconds <= targetSeconds * 1.25) {
    return {
      targetSeconds,
      status: "near",
      shortLabel: "Hơi chậm",
      feedbackMessage: `Gần đạt mốc chuẩn (≤ ${targetSeconds}s/câu) — tăng tốc nhẹ để dư thời gian rà soát.`,
    };
  }

  return {
    targetSeconds,
    status: "slow",
    shortLabel: "Cần tăng tốc",
    feedbackMessage: `Chậm hơn mốc chuẩn (≤ ${targetSeconds}s/câu) — nên luyện thêm phản xạ làm nhanh ở Part này.`,
  };
}

export interface ToeicExplanation {
  generalRationale: string;
  grammarRule?: string;
  keyTakeaway?: string;
}

export * from "./toeic-dto";

