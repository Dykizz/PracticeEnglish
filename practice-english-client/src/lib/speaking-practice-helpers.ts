import { speakingPracticeService } from "@/services/speaking-practice-service";
import {
  SpeakingModelSentence,
  PhoneticTagItem,
  SpeakingPracticeFormData,
} from "@/types/speaking-practice";

export interface FormValidationResult {
  isValid: boolean;
  error?: string;
  targetTab?: "general" | "brainstorm" | "model" | "preview";
}

export function validateSpeakingPracticeForm(
  data: SpeakingPracticeFormData
): FormValidationResult {
  const { generalInfo, modelAnswer } = data;

  if (!generalInfo.title.trim()) {
    return {
      isValid: false,
      error: "Vui lòng nhập tiêu đề bài luyện nói.",
      targetTab: "general",
    };
  }

  if (!generalInfo.imageUrl.trim()) {
    return {
      isValid: false,
      error: "Vui lòng tải lên hình ảnh cho đề bài.",
      targetTab: "general",
    };
  }

  const emptySentence = modelAnswer.sections.find((s) => !s.english.trim());
  if (emptySentence) {
    return {
      isValid: false,
      error: `Vui lòng nhập nội dung tiếng Anh cho "${emptySentence.label}".`,
      targetTab: "model",
    };
  }

  return { isValid: true };
}

export async function uploadPendingBlobAudios(
  sections: SpeakingModelSentence[],
  fullAudioUrl?: string
): Promise<{ sections: SpeakingModelSentence[]; fullAudioUrl: string }> {
  const hasBlobAudios =
    sections.some((s) => s.audioUrl && s.audioUrl.startsWith("blob:")) ||
    Boolean(fullAudioUrl && fullAudioUrl.startsWith("blob:"));

  if (!hasBlobAudios) {
    return { sections, fullAudioUrl: fullAudioUrl || "" };
  }

  const updatedSections = await Promise.all(
    sections.map(async (sec, idx) => {
      if (sec.audioUrl && sec.audioUrl.startsWith("blob:")) {
        const safeType = (sec.type || "step").toLowerCase();
        const secureUrl = await speakingPracticeService.uploadBlobAudioToR2(
          sec.audioUrl,
          `spk-${safeType}-${idx}`
        );
        return { ...sec, audioUrl: secureUrl };
      }
      return sec;
    })
  );

  let updatedFullAudioUrl = fullAudioUrl || "";
  if (fullAudioUrl && fullAudioUrl.startsWith("blob:")) {
    updatedFullAudioUrl = await speakingPracticeService.uploadBlobAudioToR2(
      fullAudioUrl,
      "spk-full-all"
    );
  }

  return {
    sections: updatedSections,
    fullAudioUrl: updatedFullAudioUrl,
  };
}

export async function convertImageUrlToFile(
  imageUrl: string
): Promise<File | null> {
  if (!imageUrl || !imageUrl.startsWith("http")) return null;
  try {
    const response = await fetch(imageUrl);
    if (!response.ok) return null;
    const blob = await response.blob();
    return new File([blob], "speaking-image.jpg", {
      type: blob.type || "image/jpeg",
    });
  } catch {
    return null;
  }
}

export function updateSectionField<K extends keyof SpeakingModelSentence>(
  sections: SpeakingModelSentence[],
  index: number,
  field: K,
  value: SpeakingModelSentence[K]
): SpeakingModelSentence[] {
  return sections.map((sec, i) =>
    i === index ? { ...sec, [field]: value } : sec
  );
}

export function addPhoneticTagToSection(
  sections: SpeakingModelSentence[],
  sectionIndex: number,
  newTag: PhoneticTagItem = { label: "Nối âm...", note: "Giải thích..." }
): SpeakingModelSentence[] {
  return sections.map((sec, i) =>
    i === sectionIndex
      ? { ...sec, phoneticTags: [...sec.phoneticTags, newTag] }
      : sec
  );
}

export function updatePhoneticTagInSection(
  sections: SpeakingModelSentence[],
  sectionIndex: number,
  tagIndex: number,
  field: "label" | "note",
  value: string
): SpeakingModelSentence[] {
  return sections.map((sec, i) => {
    if (i !== sectionIndex) return sec;
    const updatedTags = sec.phoneticTags.map((tag, tIdx) =>
      tIdx === tagIndex ? { ...tag, [field]: value } : tag
    );
    return { ...sec, phoneticTags: updatedTags };
  });
}

export function deletePhoneticTagFromSection(
  sections: SpeakingModelSentence[],
  sectionIndex: number,
  tagIndex: number
): SpeakingModelSentence[] {
  return sections.map((sec, i) =>
    i === sectionIndex
      ? {
          ...sec,
          phoneticTags: sec.phoneticTags.filter((_, tIdx) => tIdx !== tagIndex),
        }
      : sec
  );
}
