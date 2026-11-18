"use client";

import { use, useState, useMemo } from "react";
import Link from "next/link";
import { Loader2, Mic, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import {
  useSpeakingPracticeDetail,
  useEvaluateSpeakingSpeech,
} from "@/hooks/useSpeakingPractice";
import { GuestAuthRequiredCard } from "@/components/common/GuestAuthRequiredCard";
import { useAuthStore } from "@/store/use-auth-store";
import { SpeakingStepsEvaluationResult } from "@/types/speaking-practice";
import { SpeakingPracticeHeader } from "../components/SpeakingPracticeHeader";
import { SpeakingPracticeMediaCard } from "../components/media-card";
import { SpeakingBrainstormCard } from "../components/SpeakingBrainstormCard";
import { SpeakingModelSentenceList } from "../components/SpeakingModelSentenceList";
import { SpeakingPracticePracticeView } from "../components/practice-view";
import { SpeakingEvaluationSummaryCard } from "../components/SpeakingEvaluationSummaryCard";
import { SpeakingPracticeQuickNotesCard } from "../components/SpeakingPracticeQuickNotesCard";

interface SpeakingPracticeDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function SpeakingPracticeDetailPage({
  params,
}: SpeakingPracticeDetailPageProps) {
  const { id } = use(params);
  const { data: currentSet, isLoading } = useSpeakingPracticeDetail(id);

  const [viewMode, setViewMode] = useState<"analysis" | "practice">("analysis");
  const [isCopied, setIsCopied] = useState(false);

  const [userSubjects, setUserSubjects] = useState("");
  const [userObjects, setUserObjects] = useState("");
  const [userPlaces, setUserPlaces] = useState("");
  const [userDraftSentences, setUserDraftSentences] = useState<
    Record<string, string>
  >({
    Intro: "",
    Subject: "",
    Object: "",
    Background: "",
    Conclusion: "",
  });

  const [evaluationResult, setEvaluationResult] =
    useState<SpeakingStepsEvaluationResult | null>(null);
  const [isEditingAfterEvaluation, setIsEditingAfterEvaluation] = useState(false);

  const fullScript = useMemo(() => {
    return (
      currentSet?.modelAnswer?.sections?.map((s) => s.english).join(" ") || ""
    );
  }, [currentSet]);

  const handleCopyScript = () => {
    if (!fullScript) return;
    navigator.clipboard.writeText(fullScript);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const evaluateSpeechMutation = useEvaluateSpeakingSpeech();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAuthLoading = useAuthStore((s) => s.isLoading);

  if (!isAuthLoading && !isAuthenticated) {
    return (
      <GuestAuthRequiredCard
        title="Đăng nhập để luyện Speaking với AI"
        description="Tính năng luyện nói sử dụng AI nhận diện giọng nói và chấm phát âm theo từng bước. Vui lòng đăng nhập Google để sử dụng."
      />
    );
  }

  const handleEvaluateSpeech = async (audioBlob: Blob) => {
    if (!currentSet) return;
    if (!audioBlob) {
      toast.warning("Vui lòng ghi âm bài nói trước khi chấm điểm.");
      return;
    }

    try {
      const result = await evaluateSpeechMutation.mutateAsync({
        practiceId: currentSet.id,
        audioFile: audioBlob,
      });

      setEvaluationResult(result);
      setViewMode("practice");
      setIsEditingAfterEvaluation(false);

      if (result.stepFeedbacks?.length) {
        setUserDraftSentences((prev) => {
          const next = { ...prev };
          result.stepFeedbacks.forEach((sf) => {
            if (sf.userSentence?.trim()) {
              next[sf.stepKey] = sf.userSentence.trim();
            }
          });
          return next;
        });
      }

      toast.success("AI đã chấm điểm xong bài nói của bạn!");
    } catch (e: unknown) {
      console.error("Speech evaluation error:", e);
    }
  };

  const handleResetPractice = () => {
    setUserDraftSentences({
      Intro: "",
      Subject: "",
      Object: "",
      Background: "",
      Conclusion: "",
    });
    setUserSubjects("");
    setUserObjects("");
    setUserPlaces("");
    setEvaluationResult(null);
    setIsEditingAfterEvaluation(false);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground font-medium">
          Đang tải đề thi luyện nói TOEIC...
        </p>
      </div>
    );
  }

  if (!currentSet) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4">
        <Card className="rounded-2xl border-dashed border-border/80 p-8 text-center space-y-4 shadow-xs">
          <div className="size-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
            <Mic className="size-7" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-lg font-bold text-foreground">
              Không tìm thấy đề thi
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              Đề thi luyện nói này không tồn tại hoặc đã bị gỡ bỏ khỏi hệ thống.
            </p>
          </div>
          <div className="pt-2 flex justify-center gap-3">
            <Link href="/speaking-practice">
              <Button
                variant="outline"
                className="rounded-xl gap-2 text-xs font-semibold cursor-pointer"
              >
                <ArrowLeft className="size-4" /> Quay lại danh sách đề thi
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      <SpeakingPracticeHeader
        title={currentSet.title}
        viewMode={viewMode}
        setViewMode={setViewMode}
        onCopyScript={handleCopyScript}
        isCopied={isCopied}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
          <SpeakingPracticeMediaCard
            practice={currentSet}
            onEvaluateSpeech={handleEvaluateSpeech}
            isEvaluatingSpeech={evaluateSpeechMutation.isPending}
          />

          {viewMode === "analysis" ? (
            currentSet.brainstormGuide && (
              <SpeakingBrainstormCard guide={currentSet.brainstormGuide} />
            )
          ) : evaluationResult && !isEditingAfterEvaluation ? (
            <SpeakingEvaluationSummaryCard
              result={evaluationResult}
              onEditSentences={() => setIsEditingAfterEvaluation(true)}
              onResetPractice={handleResetPractice}
            />
          ) : (
            <SpeakingPracticeQuickNotesCard
              userSubjects={userSubjects}
              setUserSubjects={setUserSubjects}
              userObjects={userObjects}
              setUserObjects={setUserObjects}
              userPlaces={userPlaces}
              setUserPlaces={setUserPlaces}
            />
          )}
        </div>

        <div className="lg:col-span-7 space-y-5">
          {viewMode === "analysis" ? (
            <div className="space-y-4">
              {currentSet.modelAnswer && (
                <SpeakingModelSentenceList
                  modelAnswer={currentSet.modelAnswer}
                />
              )}
            </div>
          ) : (
            <SpeakingPracticePracticeView
              practiceId={currentSet.id}
              userDraftSentences={userDraftSentences}
              setUserDraftSentences={setUserDraftSentences}
              onSwitchToAnalysis={() => setViewMode("analysis")}
              evaluationResult={evaluationResult}
              setEvaluationResult={setEvaluationResult}
              isEditingAfterEvaluation={isEditingAfterEvaluation}
              setIsEditingAfterEvaluation={setIsEditingAfterEvaluation}
            />
          )}
        </div>
      </div>
    </div>
  );
}
