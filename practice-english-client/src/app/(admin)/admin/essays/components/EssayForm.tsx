"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Loader2, BookOpen, Layers, Save, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { useTopics } from "@/hooks/useTopics";
import { useCreateEssay, useUpdateEssay } from "@/hooks/useEssays";
import {
  EssayGeneralInfoStep,
  EssayGeneralInfoFormState,
} from "./EssayGeneralInfoStep";
import { TranslationSentencesStep } from "@/components/admin/TranslationSentencesStep";
import {
  CreateEssaySentencePayload,
  EssayDetailDto,
  GeneratedEssayResultDto,
} from "@/types/essay";
import { GenerateEssayAiModal } from "./GenerateEssayAiModal";
import { splitEssayIntoSentences } from "@/lib/essay-helpers";

interface EssayFormProps {
  initialData?: EssayDetailDto;
  isEdit?: boolean;
}

const emptyGeneralInfo: EssayGeneralInfoFormState = {
  topicId: "",
  title: "",
  englishPrompt: "",
  vietnamesePrompt: "",
  fullEnglishEssay: "",
  fullVietnameseEssay: "",
};

export function EssayForm({ initialData, isEdit = false }: EssayFormProps) {
  const router = useRouter();
  const { data: topics = [] } = useTopics();

  const createEssayMutation = useCreateEssay();
  const updateEssayMutation = useUpdateEssay();

  const [activeTab, setActiveTab] = useState<"general" | "sentences">("general");
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  const [generalInfo, setGeneralInfo] = useState<EssayGeneralInfoFormState>(() => {
    if (isEdit && initialData) {
      return {
        topicId: initialData.topicId,
        title: initialData.title,
        englishPrompt: initialData.englishPrompt,
        vietnamesePrompt: initialData.vietnamesePrompt,
        fullEnglishEssay: initialData.fullEnglishEssay,
        fullVietnameseEssay: initialData.fullVietnameseEssay,
      };
    }
    return emptyGeneralInfo;
  });

  const [sentences, setSentences] = useState<CreateEssaySentencePayload[]>(() => {
    if (isEdit && initialData) {
      return initialData.sentences.map((s) => ({
        orderIndex: s.orderIndex,
        vietnameseText: s.vietnameseText,
        englishText: s.englishText,
        alternativeAnswers: s.alternativeAnswers || [],
        vocabularyHints: s.vocabularyHints || [],
        grammarHints: s.grammarHints || [],
      }));
    }
    return [];
  });

  const initializedIdRef = useRef<string | null>(initialData?.id || null);

  // Chỉ đồng bộ khi ID bài viết thay đổi hoặc khi danh sách topics tải xong lần đầu cho bài mới
  useEffect(() => {
    if (isEdit && initialData && initializedIdRef.current !== initialData.id) {
      initializedIdRef.current = initialData.id;
      setGeneralInfo({
        topicId: initialData.topicId,
        title: initialData.title,
        englishPrompt: initialData.englishPrompt,
        vietnamesePrompt: initialData.vietnamesePrompt,
        fullEnglishEssay: initialData.fullEnglishEssay,
        fullVietnameseEssay: initialData.fullVietnameseEssay,
      });

      setSentences(
        initialData.sentences.map((s) => ({
          orderIndex: s.orderIndex,
          vietnameseText: s.vietnameseText,
          englishText: s.englishText,
          alternativeAnswers: s.alternativeAnswers || [],
          vocabularyHints: s.vocabularyHints || [],
          grammarHints: s.grammarHints || [],
        }))
      );
    } else if (!isEdit && !initializedIdRef.current && topics.length > 0) {
      initializedIdRef.current = "new";
      setGeneralInfo((prev) => ({
        ...prev,
        topicId: prev.topicId || topics[0]?.id || "",
      }));
    }
  }, [isEdit, initialData, topics]);

  const handleGeneralInfoChange = useCallback(
    <K extends keyof EssayGeneralInfoFormState>(
      field: K,
      value: EssayGeneralInfoFormState[K]
    ) => {
      setGeneralInfo((prev) => {
        if (prev[field] === value) return prev;
        return { ...prev, [field]: value };
      });
    },
    []
  );

  const handleSplitSentencesFromEssay = useCallback(() => {
    const viText = generalInfo.fullVietnameseEssay.trim();
    const enText = generalInfo.fullEnglishEssay.trim();

    if (!viText || !enText) {
      toast.error(
        "Vui lòng nhập đầy đủ bài văn mẫu tiếng Việt và tiếng Anh ở Bước 1 trước khi tách câu."
      );
      return;
    }

    const viSentences = splitEssayIntoSentences(viText);
    const enSentences = splitEssayIntoSentences(enText);

    if (viSentences.length === 0 || enSentences.length === 0) {
      toast.error("Không thể bóc tách câu từ nội dung bài văn mẫu đã nhập.");
      return;
    }

    const totalCount = Math.max(viSentences.length, enSentences.length);

    setSentences((prevSentences) => {
      return Array.from({ length: totalCount }, (_, i) => {
        const existing = prevSentences[i];
        return {
          orderIndex: i + 1,
          vietnameseText: viSentences[i] || "",
          englishText: enSentences[i] || "",
          alternativeAnswers: existing?.alternativeAnswers || [],
          vocabularyHints: existing?.vocabularyHints || [],
          grammarHints: existing?.grammarHints || [],
        };
      });
    });

    setActiveTab("sentences");

    if (viSentences.length === enSentences.length) {
      toast.success(
        `Đã tự động tách thành công ${totalCount} câu luyện tập tương ứng!`
      );
    } else {
      toast.warning(
        `Đã tách thành ${totalCount} câu (Tiếng Anh: ${enSentences.length} câu, Tiếng Việt: ${viSentences.length} câu). Vui lòng kiểm tra lại để các cặp câu khớp nghĩa.`
      );
    }
  }, [generalInfo.fullVietnameseEssay, generalInfo.fullEnglishEssay]);

  const handleSyncEssayFromSentences = useCallback(() => {
    if (sentences.length === 0) {
      toast.error("Chưa có câu luyện tập nào để đồng bộ.");
      return;
    }

    const joinedVi = sentences
      .map((s) => s.vietnameseText.trim())
      .filter(Boolean)
      .join(" ");

    const joinedEn = sentences
      .map((s) => s.englishText.trim())
      .filter(Boolean)
      .join(" ");

    setGeneralInfo((prev) => ({
      ...prev,
      fullVietnameseEssay: joinedVi,
      fullEnglishEssay: joinedEn,
    }));

    toast.success("Đã đồng bộ nội dung bài văn mẫu hoàn chỉnh từ danh sách câu!");
  }, [sentences]);

  const handleAiGenerated = (result: GeneratedEssayResultDto) => {
    setGeneralInfo({
      topicId: result.topicId,
      title: result.title,
      englishPrompt: result.englishPrompt,
      vietnamesePrompt: result.vietnamesePrompt,
      fullEnglishEssay: result.fullEnglishEssay,
      fullVietnameseEssay: result.fullVietnameseEssay,
    });

    if (result.sentences && result.sentences.length > 0) {
      setSentences(
        result.sentences.map((s, idx) => ({
          orderIndex: s.orderIndex || idx + 1,
          vietnameseText: s.vietnameseText || "",
          englishText: s.englishText || "",
          alternativeAnswers: s.alternativeAnswers || [],
          vocabularyHints: s.vocabularyHints || [],
          grammarHints: s.grammarHints || [],
        }))
      );
    }

    setActiveTab("sentences");
  };

  const validate = (): boolean => {
    if (!generalInfo.topicId) {
      toast.error("Vui lòng chọn chủ đề liên kết.");
      setActiveTab("general");
      return false;
    }
    if (!generalInfo.title.trim()) {
      toast.error("Vui lòng nhập tiêu đề bài viết.");
      setActiveTab("general");
      return false;
    }
    if (!generalInfo.vietnamesePrompt.trim() || !generalInfo.englishPrompt.trim()) {
      toast.error("Vui lòng nhập đầy đủ đề bài tiếng Việt và tiếng Anh.");
      setActiveTab("general");
      return false;
    }
    if (!generalInfo.fullVietnameseEssay.trim() || !generalInfo.fullEnglishEssay.trim()) {
      toast.error("Vui lòng nhập đầy đủ bài văn mẫu hoàn chỉnh.");
      setActiveTab("general");
      return false;
    }
    if (sentences.length === 0) {
      toast.error("Vui lòng thêm ít nhất 1 câu luyện tập cho bài luận.");
      setActiveTab("sentences");
      return false;
    }

    const invalidSentence = sentences.find(
      (s) => !s.vietnameseText.trim() || !s.englishText.trim()
    );
    if (invalidSentence) {
      toast.error(
        `Câu số ${invalidSentence.orderIndex} chưa điền đủ tiếng Việt hoặc tiếng Anh.`
      );
      setActiveTab("sentences");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      topicId: generalInfo.topicId,
      title: generalInfo.title.trim(),
      englishPrompt: generalInfo.englishPrompt.trim(),
      vietnamesePrompt: generalInfo.vietnamesePrompt.trim(),
      fullEnglishEssay: generalInfo.fullEnglishEssay.trim(),
      fullVietnameseEssay: generalInfo.fullVietnameseEssay.trim(),
      sentences: sentences.map((s) => ({
        ...s,
        alternativeAnswers: (s.alternativeAnswers || [])
          .map((a) => a.trim())
          .filter(Boolean),
      })),
    };

    try {
      if (isEdit && initialData) {
        await updateEssayMutation.mutateAsync({ id: initialData.id, payload });
        router.push(`/admin/essays/${initialData.id}`);
      } else {
        const created = await createEssayMutation.mutateAsync(payload);
        router.push(`/admin/essays/${created.id}`);
      }
    } catch {
      // Error handled by react-query mutation toast
    }
  };

  const isSubmitting =
    createEssayMutation.isPending || updateEssayMutation.isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as "general" | "sentences")}
        className="w-full space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

          <TabsList className="grid grid-cols-2 w-full sm:w-[500px] bg-muted/70 border border-border/60 rounded-2xl shadow-xs">
            <TabsTrigger
              value="general"
              className="gap-2.5 text-sm font-semibold rounded-xl h-full transition-all data-[state=active]:shadow-sm"
            >
              <Layers className="size-4.5 sm:size-5" />
              <span>1. Thông tin & Đề bài</span>
            </TabsTrigger>
            <TabsTrigger
              value="sentences"
              className="gap-2.5 text-sm font-semibold rounded-xl h-full transition-all data-[state=active]:shadow-sm"
            >
              <BookOpen className="size-4.5 sm:size-5" />
              <span>2. Soạn câu ({sentences.length})</span>
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2.5 self-end sm:self-auto flex-wrap">
            {!isEdit && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsAiModalOpen(true)}
                disabled={isSubmitting}
                className="rounded-xl h-10 sm:h-11 px-4 text-sm font-semibold gap-2 border-primary/40 bg-primary/5 hover:bg-primary/10 text-primary shadow-xs cursor-pointer"
              >
                <Sparkles className="size-4 text-primary animate-pulse" />
                <span>Soạn bài bằng AI</span>
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => router.back()}
              disabled={isSubmitting}
              className="rounded-xl h-10 sm:h-11 px-4 text-sm font-medium cursor-pointer"
            >
              Hủy bỏ
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting}
              className="rounded-xl h-10 sm:h-11 px-5 text-sm font-semibold gap-2 shadow-xs cursor-pointer"
            >
              {isSubmitting ? (
                <Loader2 className="size-4.5 animate-spin" />
              ) : (
                <Save className="size-4.5" />
              )}
              <span>{isEdit ? "Cập nhật bài luận" : "Lưu bài luận mới"}</span>
            </Button>
          </div>
        </div>

        <TabsContent value="general" className="mt-0 space-y-6">
          <Card className="rounded-2xl border-border/70 shadow-2xs p-6 bg-card">
            <EssayGeneralInfoStep
              topics={topics}
              data={generalInfo}
              onChange={handleGeneralInfoChange}
              onSplitSentences={handleSplitSentencesFromEssay}
            />
          </Card>
        </TabsContent>

        <TabsContent value="sentences" className="mt-0 space-y-6">
          <Card className="rounded-2xl border-border/70 shadow-2xs p-6 bg-card">
            <TranslationSentencesStep<CreateEssaySentencePayload>
              sentences={sentences}
              onChange={setSentences}
              onSyncToSource={handleSyncEssayFromSentences}
              onSplitFromSource={handleSplitSentencesFromEssay}
              title="Danh sách các câu luyện dịch"
              description="Học viên sẽ lần lượt luyện tập dịch từng câu theo thứ tự đã sắp xếp bên dưới."
              sourceLabel="bài văn mẫu"
              syncButtonLabel="Đồng bộ sang bài văn mẫu"
              splitButtonLabel="Tách từ bài văn mẫu ở Bước 1"
            />
          </Card>
        </TabsContent>
      </Tabs>

      <GenerateEssayAiModal
        open={isAiModalOpen}
        onOpenChange={setIsAiModalOpen}
        defaultTopicId={generalInfo.topicId}
        onSuccess={handleAiGenerated}
      />
    </form>
  );
}
