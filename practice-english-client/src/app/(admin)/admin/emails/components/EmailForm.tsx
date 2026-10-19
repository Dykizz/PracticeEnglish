"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Loader2, BookOpen, Layers, Save, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { useCreateEmailPractice, useUpdateEmailPractice } from "@/hooks/useEmailPractices";
import {
  EmailGeneralInfoStep,
  EmailGeneralInfoFormState,
} from "./EmailGeneralInfoStep";
import { TranslationSentencesStep } from "@/components/admin/TranslationSentencesStep";
import {
  CreateEmailPracticeSentencePayload,
  EmailPracticeDetailDto,
  GeneratedEmailResultDto,
} from "@/types/email-practice";
import { GenerateEmailAiModal } from "./GenerateEmailAiModal";
import { splitEssayIntoSentences } from "@/lib/essay-helpers";

interface EmailFormProps {
  initialData?: EmailPracticeDetailDto;
  isEdit?: boolean;
}

const emptyGeneralInfo: EmailGeneralInfoFormState = {
  title: "",
  sender: "",
  recipient: "",
  subject: "",
  incomingEmail: "",
  directions: [""],
  fullEnglishResponse: "",
  fullVietnameseResponse: "",
};

export function EmailForm({ initialData, isEdit = false }: EmailFormProps) {
  const router = useRouter();

  const createEmailMutation = useCreateEmailPractice();
  const updateEmailMutation = useUpdateEmailPractice();

  const [activeTab, setActiveTab] = useState<"general" | "sentences">("general");
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  const [generalInfo, setGeneralInfo] = useState<EmailGeneralInfoFormState>(() => {
    if (isEdit && initialData) {
      return {
        title: initialData.title || "",
        sender: initialData.sender || "",
        recipient: initialData.recipient || "",
        subject: initialData.subject || "",
        incomingEmail: initialData.incomingEmail || "",
        directions: initialData.directions || [],
        fullEnglishResponse: initialData.fullEnglishResponse || "",
        fullVietnameseResponse: initialData.fullVietnameseResponse || "",
      };
    }
    return emptyGeneralInfo;
  });

  const [sentences, setSentences] = useState<CreateEmailPracticeSentencePayload[]>(() => {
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

  useEffect(() => {
    if (isEdit && initialData && initializedIdRef.current !== initialData.id) {
      initializedIdRef.current = initialData.id;
      setGeneralInfo({
        title: initialData.title || "",
        sender: initialData.sender || "",
        recipient: initialData.recipient || "",
        subject: initialData.subject || "",
        incomingEmail: initialData.incomingEmail || "",
        directions: initialData.directions || [],
        fullEnglishResponse: initialData.fullEnglishResponse || "",
        fullVietnameseResponse: initialData.fullVietnameseResponse || "",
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
    }
  }, [isEdit, initialData]);

  const handleGeneralInfoChange = useCallback(
    <K extends keyof EmailGeneralInfoFormState>(
      field: K,
      value: EmailGeneralInfoFormState[K]
    ) => {
      setGeneralInfo((prev) => {
        if (prev[field] === value) return prev;
        return { ...prev, [field]: value };
      });
    },
    []
  );

  const handleSplitSentencesFromEmail = useCallback(() => {
    const viText = generalInfo.fullVietnameseResponse.trim();
    const enText = generalInfo.fullEnglishResponse.trim();

    if (!viText || !enText) {
      toast.error(
        "Vui lòng nhập đầy đủ bài phản hồi tiếng Việt và tiếng Anh ở Bước 1 trước khi tách câu."
      );
      return;
    }

    const viSentences = splitEssayIntoSentences(viText);
    const enSentences = splitEssayIntoSentences(enText);

    if (viSentences.length === 0 || enSentences.length === 0) {
      toast.error("Không thể bóc tách câu từ nội dung phản hồi đã nhập.");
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
  }, [generalInfo.fullVietnameseResponse, generalInfo.fullEnglishResponse]);

  const handleSyncEmailFromSentences = useCallback(() => {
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
      fullVietnameseResponse: joinedVi,
      fullEnglishResponse: joinedEn,
    }));

    toast.success("Đã đồng bộ nội dung bài phản hồi hoàn chỉnh từ danh sách câu!");
  }, [sentences]);

  const handleAiGenerated = (result: GeneratedEmailResultDto) => {
    setGeneralInfo({
      title: result.title,
      sender: result.sender,
      recipient: result.recipient,
      subject: result.subject,
      incomingEmail: result.incomingEmail,
      directions: result.directions && result.directions.length > 0 ? result.directions : [""],
      fullEnglishResponse: result.fullEnglishResponse,
      fullVietnameseResponse: result.fullVietnameseResponse,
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
    if (!generalInfo.title.trim()) {
      toast.error("Vui lòng nhập tiêu đề bài viết.");
      setActiveTab("general");
      return false;
    }
    if (!generalInfo.sender.trim()) {
      toast.error("Vui lòng nhập thông tin người gửi (From).");
      setActiveTab("general");
      return false;
    }
    if (!generalInfo.recipient.trim()) {
      toast.error("Vui lòng nhập thông tin người nhận (To).");
      setActiveTab("general");
      return false;
    }
    if (!generalInfo.subject.trim()) {
      toast.error("Vui lòng nhập tiêu đề thư (Subject).");
      setActiveTab("general");
      return false;
    }
    if (!generalInfo.incomingEmail.trim()) {
      toast.error("Vui lòng nhập nội dung bức thư nhận được (Incoming Email).");
      setActiveTab("general");
      return false;
    }
    if (generalInfo.directions.map((d) => d.trim()).filter(Boolean).length === 0) {
      toast.error("Vui lòng thêm ít nhất 1 yêu cầu phản hồi (Direction) cho bài viết email.");
      setActiveTab("general");
      return false;
    }
    if (!generalInfo.fullVietnameseResponse.trim() || !generalInfo.fullEnglishResponse.trim()) {
      toast.error("Vui lòng nhập đầy đủ bài viết phản hồi mẫu (Tiếng Việt & Tiếng Anh).");
      setActiveTab("general");
      return false;
    }
    if (sentences.length === 0) {
      toast.error("Vui lòng thêm ít nhất 1 câu luyện tập cho bài viết email.");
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
      title: generalInfo.title.trim(),
      sender: generalInfo.sender.trim(),
      recipient: generalInfo.recipient.trim(),
      subject: generalInfo.subject.trim(),
      incomingEmail: generalInfo.incomingEmail.trim(),
      directions: generalInfo.directions
        .map((d) => d.trim())
        .filter(Boolean),
      fullEnglishResponse: generalInfo.fullEnglishResponse.trim(),
      fullVietnameseResponse: generalInfo.fullVietnameseResponse.trim(),
      sentences: sentences.map((s) => ({
        ...s,
        alternativeAnswers: (s.alternativeAnswers || [])
          .map((a) => a.trim())
          .filter(Boolean),
      })),
    };

    try {
      if (isEdit && initialData) {
        await updateEmailMutation.mutateAsync({ id: initialData.id, payload });
        router.push(`/admin/emails/${initialData.id}`);
      } else {
        const created = await createEmailMutation.mutateAsync(payload);
        router.push(`/admin/emails/${created.id}`);
      }
    } catch {
      // Error handled by react-query mutation toast
    }
  };

  const isSubmitting =
    createEmailMutation.isPending || updateEmailMutation.isPending;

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
                className="rounded-xl h-10 px-4 text-sm font-semibold gap-2 border-primary/40 bg-primary/5 hover:bg-primary/10 text-primary shadow-xs cursor-pointer"
              >
                <Sparkles className="size-4 text-primary animate-pulse" />
                <span>Soạn đề bằng AI</span>
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => router.back()}
              disabled={isSubmitting}
              className="rounded-xl h-10 px-4 text-sm font-medium cursor-pointer"
            >
              Hủy bỏ
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting}
              className="rounded-xl h-10 px-5 text-sm font-semibold gap-2 shadow-xs cursor-pointer"
            >
              {isSubmitting ? (
                <Loader2 className="size-4.5 animate-spin" />
              ) : (
                <Save className="size-4.5" />
              )}
              <span>{isEdit ? "Cập nhật bài luyện email" : "Lưu bài luyện email mới"}</span>
            </Button>
          </div>
        </div>

        <TabsContent value="general" className="mt-0 space-y-6">
          <Card className="rounded-2xl border-border/70 shadow-2xs p-6 bg-card">
            <EmailGeneralInfoStep
              data={generalInfo}
              onChange={handleGeneralInfoChange}
              onSplitSentences={handleSplitSentencesFromEmail}
            />
          </Card>
        </TabsContent>

        <TabsContent value="sentences" className="mt-0 space-y-6">
          <Card className="rounded-2xl border-border/70 shadow-2xs p-6 bg-card">
            <TranslationSentencesStep<CreateEmailPracticeSentencePayload>
              sentences={sentences}
              onChange={setSentences}
              onSyncToSource={handleSyncEmailFromSentences}
              onSplitFromSource={handleSplitSentencesFromEmail}
              title="Danh sách các câu luyện dịch"
              description="Học viên sẽ lần lượt luyện tập dịch từng câu trong email phản hồi theo thứ tự đã sắp xếp bên dưới."
              sourceLabel="bài email phản hồi"
              syncButtonLabel="Đồng bộ sang email mẫu"
              splitButtonLabel="Tách từ bài email phản hồi ở Bước 1"
            />
          </Card>
        </TabsContent>
      </Tabs>

      <GenerateEmailAiModal
        open={isAiModalOpen}
        onOpenChange={setIsAiModalOpen}
        onSuccess={handleAiGenerated}
      />
    </form>
  );
}
