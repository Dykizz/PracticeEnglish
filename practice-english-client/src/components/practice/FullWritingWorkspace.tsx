"use client";

import { useState, ReactNode } from "react";
import { Sparkles, Send, Loader2, History, FileText } from "lucide-react";
import { WritingEvaluationResult, WritingType } from "@/types/practice";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FullWritingResultCard } from "@/components/practice/FullWritingResultCard";
import { WritingHistoryModal } from "@/components/practice/WritingHistoryModal";
import { useWritingSubmissions } from "@/hooks/useWritingSubmissions";
import { countWords } from "@/lib/utils";

interface FullWritingWorkspaceProps {
  promptHeader: ReactNode;
  placeholder?: string;
  onEvaluate: (content: string) => Promise<WritingEvaluationResult>;
  type?: WritingType;
  targetId?: string;
}

export function FullWritingWorkspace({
  promptHeader,
  placeholder = "Tự viết toàn bộ bài làm của bạn bằng tiếng Anh tại đây...",
  onEvaluate,
  type,
  targetId,
}: FullWritingWorkspaceProps) {
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedContent, setSubmittedContent] = useState("");
  const [result, setResult] = useState<WritingEvaluationResult | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  const { data: pagedSubmissions, refetch: refetchHistory } =
    useWritingSubmissions({
      type,
      targetId,
      pageSize: 20,
    });

  const wordCount = countWords(content);

  const handleSubmit = async () => {
    if (!content.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const evalResult = await onEvaluate(content.trim());
      setSubmittedContent(content.trim());
      setResult(evalResult);
      if (targetId) {
        refetchHistory();
      }
    } catch {
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      if (content.trim() && !isSubmitting) {
        handleSubmit();
      }
    }
  };

  const handleRetry = () => {
    setResult(null);
  };

  const submissionCount = pagedSubmissions?.totalItems || 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {!result ? (
        <Card className="rounded-2xl border-border/70 shadow-xs overflow-hidden pt-0">
          <div className="bg-muted/30 p-5 sm:p-6 border-b border-border/60 space-y-3">
            {targetId && (
              <div className="flex items-center justify-between pb-2.5 border-b border-border/40">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <FileText className="size-3.5 text-primary" />
                  <span>Đề bài & Yêu cầu làm bài</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowHistoryModal(true)}
                  className="h-7.5 gap-1.5 text-xs rounded-lg font-medium cursor-pointer bg-background hover:bg-muted/60 shadow-2xs"
                >
                  <History className="size-3.5 text-primary" />
                  <span>Lịch sử ({submissionCount})</span>
                </Button>
              </div>
            )}
            <div className="w-full">{promptHeader}</div>
          </div>

          <CardContent className="p-5 sm:p-6 space-y-4">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              rows={14}
              spellCheck={false}
              className="w-full min-h-[320px] sm:min-h-[380px] text-base sm:text-lg leading-relaxed p-4 sm:p-5 rounded-xl border border-border/70 bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-y disabled:opacity-60 placeholder:text-muted-foreground/60"
              disabled={isSubmitting}
            />

            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-3">
                <span className="text-xs sm:text-sm font-semibold px-2.5 py-1 rounded-md bg-muted text-foreground border border-border/60">
                  {wordCount} từ
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 text-xs text-muted-foreground/80">
                  <span>Nhấn</span>
                  <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border text-[10px] font-mono">
                    Ctrl
                  </kbd>
                  <span>+</span>
                  <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border text-[10px] font-mono">
                    Enter
                  </kbd>
                  <span>để nộp bài</span>
                </span>
              </div>

              <Button
                onClick={handleSubmit}
                disabled={!content.trim() || isSubmitting}
                size="lg"
                className="gap-2 rounded-xl font-semibold shadow-xs cursor-pointer px-6 h-11 sm:ml-auto"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Giám khảo AI đang chấm bài...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="size-4" />
                    <span>Nộp bài chấm điểm</span>
                    <Send className="size-3.5 ml-0.5" />
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <FullWritingResultCard
          result={result}
          userContent={submittedContent}
          onRetry={handleRetry}
        />
      )}

      {targetId && (
        <WritingHistoryModal
          isOpen={showHistoryModal}
          onClose={() => setShowHistoryModal(false)}
          type={type || "essay"}
          targetId={targetId}
        />
      )}
    </div>
  );
}
