"use client";

import { useRouter } from "next/navigation";
import {
  Save,
  Loader2,
  Mic,
  Sparkles,
  Layers,
  Volume2,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SpeakingPracticeDetailDto } from "@/types/speaking-practice";
import { SpeakingPracticeGeneralStep } from "./SpeakingPracticeGeneralStep";
import { SpeakingPracticeBrainstormStep } from "./SpeakingPracticeBrainstormStep";
import { SpeakingPracticeModelStep } from "./SpeakingPracticeModelStep";
import { SpeakingPracticePreviewStep } from "./SpeakingPracticePreviewStep";
import { useSpeakingPracticeFormState } from "@/hooks/useSpeakingPracticeFormState";

interface SpeakingPracticeFormProps {
  initialData?: SpeakingPracticeDetailDto;
  isEdit?: boolean;
}

export function SpeakingPracticeForm({
  initialData,
  isEdit = false,
}: SpeakingPracticeFormProps) {
  const router = useRouter();

  const {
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
  } = useSpeakingPracticeFormState({ initialData, isEdit });

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card p-4 rounded-2xl border border-border/70 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="size-11 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0">
            <Mic className="size-5.5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-foreground">
              {isEdit ? "Cập nhật bài Luyện nói TOEIC" : "Soạn đề Luyện nói TOEIC Part 2"}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Cấu hình hình ảnh, từ khóa gợi ý và bài mẫu 5 bước chuẩn hóa
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto flex-wrap">
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={() => handleGenerateAiSuggestion()}
            disabled={isGenerating || isSaving}
            className="rounded-xl h-11 px-4.5 text-sm md:text-base font-semibold cursor-pointer gap-2 bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white shadow-xs"
          >
            {isGenerating ? (
              <>
                <Loader2 className="size-4.5 animate-spin" />
                <span>AI đang phân tích...</span>
              </>
            ) : (
              <>
                <Sparkles className="size-4.5 text-amber-300 fill-amber-300" />
                <span>Gợi ý bằng AI</span>
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => router.back()}
            disabled={isSaving || isGenerating || isUploadingAudio}
            className="rounded-xl h-11 px-4 text-sm md:text-base font-medium cursor-pointer"
          >
            Hủy bỏ
          </Button>

          <Button
            type="submit"
            size="sm"
            disabled={isSaving || isGenerating || isUploadingAudio}
            className="rounded-xl h-11 px-5 text-sm md:text-base font-semibold gap-2 shadow-xs cursor-pointer"
          >
            {isUploadingAudio ? (
              <>
                <Loader2 className="size-4.5 animate-spin" />
                <span>Đang tải audio lên R2...</span>
              </>
            ) : isSaving ? (
              <>
                <Loader2 className="size-4.5 animate-spin" />
                <span>Đang lưu...</span>
              </>
            ) : (
              <>
                <Save className="size-4.5" />
                <span>{isEdit ? "Lưu thay đổi" : "Xuất bản bài nói"}</span>
              </>
            )}
          </Button>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(val) => setActiveTab(val as typeof activeTab)}
        className="space-y-5"
      >
        <TabsList className="grid grid-cols-2 sm:grid-cols-4 w-full sm:max-w-3xl h-auto p-1 gap-1 bg-muted/70 rounded-xl border border-border/50 shadow-2xs">
          <TabsTrigger
            value="general"
            className="h-9 sm:h-10 rounded-lg text-xs sm:text-sm font-semibold gap-2 cursor-pointer transition-all"
          >
            <Layers className="size-4" />
            <span>1. Đề & Ảnh</span>
          </TabsTrigger>
          <TabsTrigger
            value="brainstorm"
            className="h-9 sm:h-10 rounded-lg text-xs sm:text-sm font-semibold gap-2 cursor-pointer transition-all"
          >
            <Sparkles className="size-4" />
            <span>2. Brainstorm</span>
          </TabsTrigger>
          <TabsTrigger
            value="model"
            className="h-9 sm:h-10 rounded-lg text-xs sm:text-sm font-semibold gap-2 cursor-pointer transition-all"
          >
            <Volume2 className="size-4" />
            <span>3. Bài mẫu 5 câu</span>
          </TabsTrigger>
          <TabsTrigger
            value="preview"
            className="h-9 sm:h-10 rounded-lg text-xs sm:text-sm font-semibold gap-2 cursor-pointer transition-all"
          >
            <Eye className="size-4" />
            <span>4. Xem trước</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent
          value="general"
          keepMounted
          className="space-y-5 animate-in fade-in duration-150"
        >
          <SpeakingPracticeGeneralStep
            data={formData.generalInfo}
            onChange={updateGeneralInfo}
            topics={topics}
            onGenerateAi={handleGenerateAiSuggestion}
            isGeneratingAi={isGenerating}
          />
        </TabsContent>

        <TabsContent
          value="brainstorm"
          keepMounted
          className="space-y-5 animate-in fade-in duration-150"
        >
          <SpeakingPracticeBrainstormStep
            data={formData.brainstormGuide}
            onChange={updateBrainstormGuide}
          />
        </TabsContent>

        <TabsContent
          value="model"
          keepMounted
          className="space-y-5 animate-in fade-in duration-150"
        >
          <SpeakingPracticeModelStep
            data={formData.modelAnswer}
            onChange={updateModelAnswer}
          />
        </TabsContent>

        <TabsContent
          value="preview"
          keepMounted
          className="space-y-5 animate-in fade-in duration-150"
        >
          <SpeakingPracticePreviewStep data={formData} />
        </TabsContent>
      </Tabs>
    </form>
  );
}
