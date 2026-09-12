"use client";

import { useState, ReactNode } from "react";
import { Sparkles, Send, Loader2 } from "lucide-react";
import { WritingEvaluationResult } from "@/types/practice";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FullWritingResultCard } from "@/components/practice/FullWritingResultCard";

interface FullWritingWorkspaceProps {
  promptHeader: ReactNode;
  placeholder?: string;
  onEvaluate: (content: string) => Promise<WritingEvaluationResult>;
}

export function FullWritingWorkspace({
  promptHeader,
  placeholder = "Tự viết toàn bộ bài làm của bạn bằng tiếng Anh tại đây...",
  onEvaluate,
}: FullWritingWorkspaceProps) {
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedContent, setSubmittedContent] = useState("");
  const [result, setResult] = useState<WritingEvaluationResult | null>(null);

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  const handleSubmit = async () => {
    if (!content.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const evalResult = await onEvaluate(content.trim());
      setSubmittedContent(content.trim());
      setResult(evalResult);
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

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {!result ? (
        <Card className="rounded-2xl border-border/70 shadow-xs overflow-hidden pt-0">
          <div className="bg-muted/30 p-5 sm:p-6 border-b border-border/60 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex-1">{promptHeader}</div>
              <span className="text-xs sm:text-sm font-semibold px-3 py-1 rounded-md bg-background text-muted-foreground border border-border/60 shrink-0 self-start">
                {wordCount} từ
              </span>
            </div>
          </div>

          <CardContent className="p-5 sm:p-6 space-y-4">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              rows={14}
              className="w-full min-h-[320px] sm:min-h-[380px] text-base sm:text-lg leading-relaxed p-4 sm:p-5 rounded-xl border border-border/70 bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-y disabled:opacity-60 placeholder:text-muted-foreground/60"
              disabled={isSubmitting}
            />

            <div className="flex items-center justify-between gap-3 pt-1">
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

              <Button
                onClick={handleSubmit}
                disabled={!content.trim() || isSubmitting}
                size="lg"
                className="gap-2 rounded-xl font-semibold shadow-xs cursor-pointer px-6 h-11 ml-auto"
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
    </div>
  );
}
