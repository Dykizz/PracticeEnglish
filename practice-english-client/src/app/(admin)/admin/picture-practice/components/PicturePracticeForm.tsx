"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Layers, Image as ImageIcon, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { useTopics } from "@/hooks/useTopics";
import {
  useCreatePicturePracticeSet,
  useUpdatePicturePracticeSet,
} from "@/hooks/usePicturePractice";
import {
  PicturePracticeGeneralInfoStep,
  PicturePracticeGeneralInfoFormState,
} from "./PicturePracticeGeneralInfoStep";
import { PicturePracticeSentencesStep } from "./PicturePracticeSentencesStep";
import {
  CreatePictureSentencePayload,
  PicturePracticeSetDetailDto,
} from "@/types/picture-practice";

interface PicturePracticeFormProps {
  initialData?: PicturePracticeSetDetailDto;
  isEdit?: boolean;
}

const emptyGeneralInfo: PicturePracticeGeneralInfoFormState = {
  topicId: "",
  title: "",
};

export function PicturePracticeForm({
  initialData,
  isEdit = false,
}: PicturePracticeFormProps) {
  const router = useRouter();
  const { data: topics = [] } = useTopics();

  const createMutation = useCreatePicturePracticeSet();
  const updateMutation = useUpdatePicturePracticeSet();

  const [activeTab, setActiveTab] = useState<"general" | "sentences">("general");

  const [generalInfo, setGeneralInfo] =
    useState<PicturePracticeGeneralInfoFormState>(() => {
      if (isEdit && initialData) {
        return {
          topicId: initialData.topicId || "",
          title: initialData.title,
        };
      }
      return emptyGeneralInfo;
    });

  const [sentences, setSentences] = useState<CreatePictureSentencePayload[]>(
    () => {
      if (isEdit && initialData?.sentences) {
        return initialData.sentences.map((s) => ({
          orderIndex: s.orderIndex,
          imageUrl: s.imageUrl,
          contextDescription: s.contextDescription || "",
          firstWord: s.firstWord,
          secondWord: s.secondWord,
          sampleAnswers: s.sampleAnswers?.length
            ? s.sampleAnswers.map((a) => ({
                english: a.english,
                vietnamese: a.vietnamese,
              }))
            : [{ english: "", vietnamese: "" }],
          explanation: s.explanation || "",
        }));
      }
      return [];
    }
  );

  const initializedIdRef = useRef<string | null>(initialData?.id || null);

  useEffect(() => {
    if (isEdit && initialData && initializedIdRef.current !== initialData.id) {
      initializedIdRef.current = initialData.id;
      setGeneralInfo({
        topicId: initialData.topicId || "",
        title: initialData.title,
      });

      setSentences(
        initialData.sentences.map((s) => ({
          orderIndex: s.orderIndex,
          imageUrl: s.imageUrl,
          contextDescription: s.contextDescription || "",
          firstWord: s.firstWord,
          secondWord: s.secondWord,
          sampleAnswers: s.sampleAnswers?.length
            ? s.sampleAnswers.map((a) => ({
                english: a.english,
                vietnamese: a.vietnamese,
              }))
            : [{ english: "", vietnamese: "" }],
          explanation: s.explanation || "",
        }))
      );
    }
  }, [isEdit, initialData]);

  const handleGeneralInfoChange = useCallback(
    <K extends keyof PicturePracticeGeneralInfoFormState>(
      field: K,
      value: PicturePracticeGeneralInfoFormState[K]
    ) => {
      setGeneralInfo((prev) => {
        if (prev[field] === value) return prev;
        return { ...prev, [field]: value };
      });
    },
    []
  );

  const validate = (): boolean => {
    if (!generalInfo.title.trim()) {
      toast.error("Vui lòng nhập tiêu đề bộ đề thi tranh.");
      setActiveTab("general");
      return false;
    }

    if (sentences.length === 0) {
      toast.error("Vui lòng thêm ít nhất 1 câu hỏi tranh cho bộ đề.");
      setActiveTab("sentences");
      return false;
    }

    for (const s of sentences) {
      if (!s.imageUrl.trim()) {
        toast.error(`Câu hỏi #${s.orderIndex} chưa nhập đường dẫn hình ảnh.`);
        setActiveTab("sentences");
        return false;
      }
      if (!s.contextDescription.trim()) {
        toast.error(`Câu hỏi #${s.orderIndex} chưa nhập Mô tả bối cảnh tranh.`);
        setActiveTab("sentences");
        return false;
      }
      if (!s.firstWord.trim() || !s.secondWord.trim()) {
        toast.error(
          `Câu hỏi #${s.orderIndex} phải có đủ 2 từ khóa bắt buộc (Word 1 & Word 2).`
        );
        setActiveTab("sentences");
        return false;
      }
      const validSampleAnswer = s.sampleAnswers.some(
        (a) => a.english.trim() && a.vietnamese.trim()
      );
      if (!validSampleAnswer) {
        toast.error(
          `Câu hỏi #${s.orderIndex} phải có ít nhất 1 câu trả lời mẫu hoàn chỉnh (Anh & Việt).`
        );
        setActiveTab("sentences");
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      topicId: generalInfo.topicId ? generalInfo.topicId : null,
      title: generalInfo.title.trim(),
      sentences: sentences.map((s, idx) => ({
        orderIndex: idx + 1,
        imageUrl: s.imageUrl.trim(),
        contextDescription: s.contextDescription.trim(),
        firstWord: s.firstWord.trim(),
        secondWord: s.secondWord.trim(),
        explanation: s.explanation?.trim() || null,
        sampleAnswers: s.sampleAnswers
          .filter((a) => a.english.trim() && a.vietnamese.trim())
          .map((a) => ({
            english: a.english.trim(),
            vietnamese: a.vietnamese.trim(),
          })),
      })),
    };

    try {
      if (isEdit && initialData) {
        await updateMutation.mutateAsync({ id: initialData.id, payload });
        router.push(`/admin/picture-practice/${initialData.id}`);
      } else {
        const created = await createMutation.mutateAsync(payload);
        router.push(`/admin/picture-practice/${created.id}`);
      }
    } catch {
      // Error handled by mutation toast
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as "general" | "sentences")}
        className="w-full space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <TabsList className="grid grid-cols-2 w-full sm:w-[500px] h-auto sm:h-12 p-1 bg-muted/70 border border-border/60 rounded-2xl shadow-xs">
            <TabsTrigger
              value="general"
              className="gap-2 text-xs sm:text-sm md:text-base font-semibold rounded-xl h-10 sm:h-full transition-all data-[state=active]:shadow-sm"
            >
              <Layers className="size-4 sm:size-5" />
              <span>1. Thông tin chung</span>
            </TabsTrigger>
            <TabsTrigger
              value="sentences"
              className="gap-2 text-xs sm:text-sm md:text-base font-semibold rounded-xl h-10 sm:h-full transition-all data-[state=active]:shadow-sm"
            >
              <ImageIcon className="size-4 sm:size-5" />
              <span>2. Soạn câu hỏi ({sentences.length})</span>
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2.5 w-full sm:w-auto flex-wrap">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => router.back()}
              disabled={isSubmitting}
              className="flex-1 sm:flex-none rounded-xl h-11 px-5 text-sm md:text-base font-medium cursor-pointer"
            >
              Hủy bỏ
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting}
              className="flex-1 sm:flex-none rounded-xl h-11 px-6 text-sm md:text-base font-semibold gap-2 shadow-xs cursor-pointer"
            >
              {isSubmitting ? (
                <Loader2 className="size-4.5 animate-spin" />
              ) : (
                <Save className="size-4.5" />
              )}
              <span>
                {isEdit ? "Cập nhật bộ đề tranh" : "Lưu bộ đề tranh mới"}
              </span>
            </Button>
          </div>
        </div>

        <TabsContent value="general" className="mt-0 space-y-6">
          <Card className="rounded-2xl border-border/70 shadow-2xs p-6 bg-card">
            <PicturePracticeGeneralInfoStep
              topics={topics}
              data={generalInfo}
              onChange={handleGeneralInfoChange}
            />
          </Card>
        </TabsContent>

        <TabsContent value="sentences" className="mt-0 space-y-6">
          <Card className="rounded-2xl border-border/70 shadow-2xs p-6 bg-card">
            <PicturePracticeSentencesStep
              sentences={sentences}
              onChange={setSentences}
            />
          </Card>
        </TabsContent>
      </Tabs>
    </form>
  );
}
