import { ToeicOptionChoice, ToeicPartNumber, ToeicSectionType } from "@/types/toeic";

export interface ToeicDirectionSampleOption {
  key: ToeicOptionChoice;
  text: string;
  isCorrect: boolean;
}

export interface ToeicDirectionSampleQuestion {
  title?: string;
  audioPromptText?: string;
  imageUrl?: string;
  imageAlt?: string;
  questionText?: string;
  options?: ToeicDirectionSampleOption[];
  correctKey?: ToeicOptionChoice;
  explanationEn: string;
}

export interface ToeicPartDirection {
  partNumber: ToeicPartNumber;
  titleEn: string;
  section: ToeicSectionType;
  questionCount: number;
  questionRange: string;
  officialDirectionsEn: string;
  directionAudioUrl?: string;
  hasSampleQuestion: boolean;
  sampleQuestion?: ToeicDirectionSampleQuestion;
}

const DIRECTION_AUDIO_BASE_URL =
  "https://pub-c49056c6a3144488af06eb4f83d58279.r2.dev/instructions-audio";

export const TOEIC_PART_DIRECTIONS: Record<ToeicPartNumber, ToeicPartDirection> = {
  [ToeicPartNumber.Part1]: {
    partNumber: ToeicPartNumber.Part1,
    titleEn: "Part 1: Photographs",
    section: ToeicSectionType.Listening,
    questionCount: 6,
    questionRange: "Questions 1-6",
    directionAudioUrl: `${DIRECTION_AUDIO_BASE_URL}/DIRECTION-PART-1.mp3`,
    hasSampleQuestion: true,
    officialDirectionsEn:
      "Directions: For each question in this part, you will hear four statements about a picture in your test book. When you hear the statements, you must select the one statement that best describes what you see in the picture. Then find the number of the question on your answer sheet and mark your answer. The statements will not be printed in your test book and will be spoken only one time.",
    sampleQuestion: {
      title: "Sample Question",
      imageUrl: "/images/toeic/directions/part1-sample.webp",
      imageAlt: "Sample photograph for Part 1 Directions",
      correctKey: ToeicOptionChoice.C,
      explanationEn:
        "Statement (C), 'They’re sitting at a table,' is the best description of the picture, so you should select answer (C) and mark it on your answer sheet.",
    },
  },

  [ToeicPartNumber.Part2]: {
    partNumber: ToeicPartNumber.Part2,
    titleEn: "Part 2: Question-Response",
    section: ToeicSectionType.Listening,
    questionCount: 25,
    questionRange: "Questions 7-31",
    directionAudioUrl: `${DIRECTION_AUDIO_BASE_URL}/DIRECTION-PART-2.mp3`,
    hasSampleQuestion: false,
    officialDirectionsEn:
      "Directions: You will hear a question or statement and three responses spoken in English. They will not be printed in your test book and will be spoken only one time. Select the best response to the question or statement and mark the letter (A), (B), or (C) on your answer sheet.",
  },

  [ToeicPartNumber.Part3]: {
    partNumber: ToeicPartNumber.Part3,
    titleEn: "Part 3: Short Conversations",
    section: ToeicSectionType.Listening,
    questionCount: 39,
    questionRange: "Questions 32-70",
    directionAudioUrl: `${DIRECTION_AUDIO_BASE_URL}/DIRECTION-PART-3.mp3`,
    hasSampleQuestion: false,
    officialDirectionsEn:
      "Directions: You will hear some conversations between two or more people. You will be asked to answer three questions about what the speakers say in each conversation. Select the best response to each question and mark the letter (A), (B), (C), or (D) on your answer sheet. The conversations will not be printed in your test book and will be spoken only one time.",
  },

  [ToeicPartNumber.Part4]: {
    partNumber: ToeicPartNumber.Part4,
    titleEn: "Part 4: Short Talks",
    section: ToeicSectionType.Listening,
    questionCount: 30,
    questionRange: "Questions 71-100",
    directionAudioUrl: `${DIRECTION_AUDIO_BASE_URL}/DIRECTION-PART-4.mp3`,
    hasSampleQuestion: false,
    officialDirectionsEn:
      "Directions: You will hear some talks given by a single speaker. You will be asked to answer three questions about what the speaker says in each talk. Select the best response to each question and mark the letter (A), (B), (C), or (D) on your answer sheet. The talks will not be printed in your test book and will be spoken only one time.",
  },

  [ToeicPartNumber.Part5]: {
    partNumber: ToeicPartNumber.Part5,
    titleEn: "Part 5: Incomplete Sentences",
    section: ToeicSectionType.Reading,
    questionCount: 30,
    questionRange: "Questions 101-130",
    hasSampleQuestion: false,
    officialDirectionsEn:
      "READING TEST\n\nIn the Reading test, you will read a variety of texts and answer several different types of reading comprehension questions. The entire Reading test will last 75 minutes. There are three parts, and directions are given for each part. You are encouraged to answer as many questions as possible within the time allowed.\n\nYou must mark your answers on the separate answer sheet. Do not write your answers in your test book.\n\nPART 5\n\nDirections: A word or phrase is missing in each of the sentences below. Four answer choices are given below each sentence. Select the best answer to complete the sentence. Then mark the letter (A), (B), (C), or (D) on your answer sheet.",
  },

  [ToeicPartNumber.Part6]: {
    partNumber: ToeicPartNumber.Part6,
    titleEn: "Part 6: Text Completion",
    section: ToeicSectionType.Reading,
    questionCount: 16,
    questionRange: "Questions 131-146",
    hasSampleQuestion: false,
    officialDirectionsEn:
      "Directions: Read the texts that follow. A word, phrase, or sentence is missing in parts of each text. Four answer choices for each question are given below the text. Select the best answer to complete the text. Then mark the letter (A), (B), (C), or (D) on your answer sheet.",
  },

  [ToeicPartNumber.Part7]: {
    partNumber: ToeicPartNumber.Part7,
    titleEn: "Part 7: Reading Comprehension",
    section: ToeicSectionType.Reading,
    questionCount: 54,
    questionRange: "Questions 147-200",
    hasSampleQuestion: false,
    officialDirectionsEn:
      "Directions: In this part you will read a selection of texts, such as magazine and newspaper articles, e-mails, and instant messages. Each text or set of texts is followed by several questions. Select the best answer for each question and mark the letter (A), (B), (C), or (D) on your answer sheet.",
  },
};
