import { PaginationParams } from "@/types/api";
import { SentenceIssue } from "@/types/practice";

export interface SpeakingSetParams extends PaginationParams {
  topicSlug?: string;
  searchTerm?: string;
  sortBy?: string;
  isDescending?: boolean;
}

export interface SpeakingSubjectItem {
  id: string;
  label: string;
  desc: string;
}

export interface PhoneticTagItem {
  label: string;
  note: string;
}

export interface SpeakingModelSentence {
  type: "Intro" | "Subject" | "Object" | "Background" | "Conclusion";
  label: string;
  english: string;
  vietnamese: string;
  ipa?: string;
  stressedWords: string[];
  phoneticTags: PhoneticTagItem[];
  audioUrl?: string;
}

export interface SpeakingBrainstormGuide {
  subjects: SpeakingSubjectItem[];
  objects: string[];
  places: string[];
}

export interface SpeakingModelAnswer {
  sections: SpeakingModelSentence[];
  fullAudioUrl?: string;
}

export interface SpeakingPracticeDetailDto {
  id: string;
  title: string;
  topicId?: string;
  topicName?: string;
  imageUrl: string;
  prepTimeTotal: number;
  speakTimeTotal: number;
  brainstormGuide: SpeakingBrainstormGuide;
  modelAnswer: SpeakingModelAnswer;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateSpeakingPracticePayload {
  title: string;
  topicId?: string;
  imageUrl: string;
  prepTimeTotal: number;
  speakTimeTotal: number;
  brainstormGuide: SpeakingBrainstormGuide;
  modelAnswer: SpeakingModelAnswer;
}

export type UpdateSpeakingPracticePayload = Partial<CreateSpeakingPracticePayload>;

export interface GenerateSpeakingPracticeSuggestionPayload {
  imageFile: File | Blob;
  contextHint?: string;
}

export interface GeneratedSpeakingModelSentenceDto {
  type: "Intro" | "Subject" | "Object" | "Background" | "Conclusion";
  english: string;
  vietnamese: string;
  ipa?: string;
  stressedWords: string[];
  phoneticTags: PhoneticTagItem[];
  audioUrl?: string;
}

export interface GeneratedSpeakingPracticeSuggestionDto {
  basicInfo: {
    title: string;
    prepTimeTotal: number;
    speakTimeTotal: number;
  };
  brainstormGuide: {
    subjects: SpeakingSubjectItem[];
    objects: string[];
    places: string[];
  };
  modelAnswer: {
    sections: SpeakingModelSentence[];
  };
}

export interface SpeakingUserDraftSteps {
  intro?: string;
  subject?: string;
  object?: string;
  background?: string;
  conclusion?: string;
}

export interface EvaluateSpeakingStepsPayload {
  practiceId: string;
  userSentences: SpeakingUserDraftSteps;
}

export interface SpeakingStepFeedbackItem {
  stepKey: string;
  stepLabel: string;
  userSentence: string;
  score: number;
  isSatisfied: boolean;
  correctedSentence: string;
  correctedSentenceIpa?: string;
  correctedSentenceVi?: string;
  betterAlternative: string;
  betterAlternativeIpa?: string;
  betterAlternativeVi?: string;
  issues?: SentenceIssue[];
}

export interface SpeakingEvaluationScores {
  grammar: number;
  grammarFeedback?: string;
  vocabulary: number;
  vocabularyFeedback?: string;
  taskCompletion: number;
  taskCompletionFeedback?: string;
  cohesion: number;
  cohesionFeedback?: string;
}

export interface SpeakingStepsEvaluationResult {
  overallScore: number;
  estimatedToeicLevel: string;
  overallFeedback: string;
  scores: SpeakingEvaluationScores;
  stepFeedbacks: SpeakingStepFeedbackItem[];
  combinedSpeech: string;
  combinedSpeechVi?: string;
  transcribedText?: string;
  transcriptionProvider?: string;
}

export interface EvaluateSpeakingSpeechPayload {
  practiceId: string;
  audioFile: Blob | File;
}

export interface SpeakingGeneralInfoFormState {
  title: string;
  topicId: string;
  imageUrl: string;
  imageFile: File | null;
  prepTimeTotal: number;
  speakTimeTotal: number;
}

export interface SpeakingPracticeFormData {
  generalInfo: SpeakingGeneralInfoFormState;
  brainstormGuide: SpeakingBrainstormGuide;
  modelAnswer: SpeakingModelAnswer;
}

export const defaultInitialSections: SpeakingModelSentence[] = [
  {
    type: "Intro",
    label: "1. Khái quát",
    english: "",
    vietnamese: "",
    ipa: "",
    stressedWords: [],
    phoneticTags: [],
  },
  {
    type: "Subject",
    label: "2. Người chính",
    english: "",
    vietnamese: "",
    ipa: "",
    stressedWords: [],
    phoneticTags: [],
  },
  {
    type: "Object",
    label: "3. Người phụ / Đồ vật",
    english: "",
    vietnamese: "",
    ipa: "",
    stressedWords: [],
    phoneticTags: [],
  },
  {
    type: "Background",
    label: "4. Bối cảnh",
    english: "",
    vietnamese: "",
    ipa: "",
    stressedWords: [],
    phoneticTags: [],
  },
  {
    type: "Conclusion",
    label: "5. Cảm nhận",
    english: "",
    vietnamese: "",
    ipa: "",
    stressedWords: [],
    phoneticTags: [],
  },
];

export const defaultGeneralInfo: SpeakingGeneralInfoFormState = {
  title: "",
  topicId: "",
  imageUrl: "",
  imageFile: null,
  prepTimeTotal: 45,
  speakTimeTotal: 30,
};

export const defaultBrainstormGuide: SpeakingBrainstormGuide = {
  subjects: [],
  objects: [],
  places: [],
};

export const defaultModelAnswer: SpeakingModelAnswer = {
  sections: defaultInitialSections,
  fullAudioUrl: "",
};

export const defaultSpeakingPracticeFormData: SpeakingPracticeFormData = {
  generalInfo: defaultGeneralInfo,
  brainstormGuide: defaultBrainstormGuide,
  modelAnswer: defaultModelAnswer,
};

export function mapDetailDtoToFormData(
  detail?: SpeakingPracticeDetailDto | null
): SpeakingPracticeFormData {
  if (!detail) {
    return defaultSpeakingPracticeFormData;
  }

  return {
    generalInfo: {
      title: detail.title || "",
      topicId: detail.topicId || "",
      imageUrl: detail.imageUrl || "",
      imageFile: null,
      prepTimeTotal: detail.prepTimeTotal ?? 45,
      speakTimeTotal: detail.speakTimeTotal ?? 30,
    },
    brainstormGuide: {
      subjects: detail.brainstormGuide?.subjects || [],
      objects: detail.brainstormGuide?.objects || [],
      places: detail.brainstormGuide?.places || [],
    },
    modelAnswer: {
      sections: detail.modelAnswer?.sections?.length
        ? detail.modelAnswer.sections
        : defaultInitialSections,
      fullAudioUrl: detail.modelAnswer?.fullAudioUrl || "",
    },
  };
}

export function mapFormDataToPayload(
  formData: SpeakingPracticeFormData
): CreateSpeakingPracticePayload {
  const { generalInfo, brainstormGuide, modelAnswer } = formData;
  return {
    title: generalInfo.title.trim(),
    topicId: generalInfo.topicId || undefined,
    imageUrl: generalInfo.imageUrl.trim(),
    prepTimeTotal: Number(generalInfo.prepTimeTotal) || 45,
    speakTimeTotal: Number(generalInfo.speakTimeTotal) || 30,
    brainstormGuide: {
      subjects: brainstormGuide.subjects,
      objects: brainstormGuide.objects,
      places: brainstormGuide.places,
    },
    modelAnswer: {
      sections: modelAnswer.sections,
      fullAudioUrl: modelAnswer.fullAudioUrl?.trim() || undefined,
    },
  };
}


