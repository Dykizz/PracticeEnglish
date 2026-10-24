"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTopics } from "@/hooks/useTopics";
import {
  useCreateSpeakingPracticeSet,
  useUpdateSpeakingPracticeSet,
  useGenerateSpeakingSuggestion,
} from "@/hooks/useSpeakingPractice";
import {
  SpeakingBrainstormGuide,
  SpeakingModelAnswer,
  SpeakingPracticeDetailDto,
  SpeakingGeneralInfoFormState,
  SpeakingPracticeFormData,
  mapDetailDtoToFormData,
  mapFormDataToPayload,
} from "@/types/speaking-practice";
import {
  validateSpeakingPracticeForm,
  uploadPendingBlobAudios,
  convertImageUrlToFile,
} from "@/lib/speaking-practice-helpers";

export type SpeakingPracticeTab = "general" | "brainstorm" | "model" | "preview";

interface UseSpeakingPracticeFormStateProps {
  initialData?: SpeakingPracticeDetailDto;
  isEdit?: boolean;
}

export function useSpeakingPracticeFormState({
  initialData,
  isEdit = false,
}: UseSpeakingPracticeFormStateProps) {
  const router = useRouter();
  const { data: topics = [] } = useTopics();

  const createMutation = useCreateSpeakingPracticeSet();
  const updateMutation = useUpdateSpeakingPracticeSet();
  const generateMutation = useGenerateSpeakingSuggestion();

  const [activeTab, setActiveTab] = useState<SpeakingPracticeTab>("general");
  const [isUploadingAudio, setIsUploadingAudio] = useState(false);

  const [formData, setFormData] = useState<SpeakingPracticeFormData>(() =>
    mapDetailDtoToFormData(initialData)
  );

  const isSaving =
    createMutation.isPending || updateMutation.isPending || isUploadingAudio;
  const isGenerating = generateMutation.isPending;

  const updateGeneralInfo = <K extends keyof SpeakingGeneralInfoFormState>(
    field: K,
    value: SpeakingGeneralInfoFormState[K]
  ) => {
    setFormData((prev) => ({
      ...prev,
      generalInfo: {
        ...prev.generalInfo,
        [field]: value,
      },
    }));
  };

  const updateBrainstormGuide = (brainstormGuide: SpeakingBrainstormGuide) => {
    setFormData((prev) => ({
      ...prev,
      brainstormGuide,
    }));
  };

  const updateModelAnswer = (modelAnswer: SpeakingModelAnswer) => {
    setFormData((prev) => ({
      ...prev,
      modelAnswer,
    }));
  };

  const handleGenerateAiSuggestion = async (overrideFile?: File) => {
    let fileToUse = overrideFile || formData.generalInfo.imageFile;

    if (!fileToUse && formData.generalInfo.imageUrl) {
      fileToUse = await convertImageUrlToFile(formData.generalInfo.imageUrl);
      if (fileToUse) {
        updateGeneralInfo("imageFile", fileToUse);
      }
    }

    if (!fileToUse) {
      toast.error(
        "Vui lòng chọn hoặc tải lên tệp ảnh từ máy của bạn trước khi yêu cầu AI gợi ý."
      );
      setActiveTab("general");
      return;
    }

    try {
      const result = await generateMutation.mutateAsync({
        imageFile: fileToUse,
      });

      setFormData((prev) => {
        const next = { ...prev };

        if (result.basicInfo) {
          next.generalInfo = {
            ...next.generalInfo,
            title: result.basicInfo.title || next.generalInfo.title,
            prepTimeTotal:
              result.basicInfo.prepTimeTotal || next.generalInfo.prepTimeTotal,
            speakTimeTotal:
              result.basicInfo.speakTimeTotal || next.generalInfo.speakTimeTotal,
          };
        }

        if (result.brainstormGuide) {
          next.brainstormGuide = {
            subjects: result.brainstormGuide.subjects?.length
              ? result.brainstormGuide.subjects.map((s, idx) => ({
                  id: s.id || `s_${Date.now()}_${idx}`,
                  label: s.label,
                  desc: s.desc,
                }))
              : next.brainstormGuide.subjects,
            objects:
              result.brainstormGuide.objects || next.brainstormGuide.objects,
            places:
              result.brainstormGuide.places || next.brainstormGuide.places,
          };
        }

        if (result.modelAnswer) {
          next.modelAnswer = {
            ...next.modelAnswer,
            sections: result.modelAnswer.sections?.length
              ? result.modelAnswer.sections
              : next.modelAnswer.sections,
          };
        }

        return next;
      });

      toast.success(
        "AI đã điền xong thông tin cơ bản, brainstorm và bài mẫu 5 câu!"
      );
    } catch {
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validation = validateSpeakingPracticeForm(formData);
    if (!validation.isValid) {
      toast.error(validation.error);
      if (validation.targetTab) {
        setActiveTab(validation.targetTab);
      }
      return;
    }

    let currentSections = formData.modelAnswer.sections;
    let currentFullAudioUrl = formData.modelAnswer.fullAudioUrl;

    const hasBlobAudios =
      currentSections.some((s) => s.audioUrl && s.audioUrl.startsWith("blob:")) ||
      Boolean(currentFullAudioUrl && currentFullAudioUrl.startsWith("blob:"));

    if (hasBlobAudios) {
      setIsUploadingAudio(true);
      const toastId = toast.loading(
        "Đang tải các tệp audio lên lưu trữ Cloudflare R2..."
      );
      try {
        const uploadResult = await uploadPendingBlobAudios(
          currentSections,
          currentFullAudioUrl
        );
        currentSections = uploadResult.sections;
        currentFullAudioUrl = uploadResult.fullAudioUrl;

        updateModelAnswer({
          ...formData.modelAnswer,
          sections: currentSections,
          fullAudioUrl: currentFullAudioUrl,
        });

        toast.dismiss(toastId);
      } catch {
        toast.dismiss(toastId);
        toast.error("Tải audio lên đám mây thất bại. Vui lòng thử lại.");
        setIsUploadingAudio(false);
        return;
      } finally {
        setIsUploadingAudio(false);
      }
    }

    const payload = mapFormDataToPayload({
      ...formData,
      modelAnswer: {
        ...formData.modelAnswer,
        sections: currentSections,
        fullAudioUrl: currentFullAudioUrl,
      },
    });

    try {
      if (isEdit && initialData) {
        await updateMutation.mutateAsync({
          id: initialData.id,
          payload,
        });
        router.push(`/admin/speaking-practice/${initialData.id}`);
      } else {
        const created = await createMutation.mutateAsync(payload);
        router.push(
          created?.id
            ? `/admin/speaking-practice/${created.id}`
            : "/admin/speaking-practice"
        );
      }
    } catch {
    }
  };

  return {
    formData,
    topics,
    activeTab,
    setActiveTab,
    isSaving,
    isGenerating,
    isUploadingAudio,
    updateGeneralInfo,
    updateBrainstormGuide,
    updateModelAnswer,
    handleGenerateAiSuggestion,
    handleSubmit,
  };
}
