"use client";

import { useState, ReactNode, useEffect, useRef, useCallback, useSyncExternalStore } from "react";
import { Sparkles, Send, Loader2, History, FileText } from "lucide-react";
import { WritingEvaluationResult } from "@/types/practice";
import { ArticleType } from "@/types/article";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FullWritingResultCard } from "./FullWritingResultCard";
import { WritingHistoryModal } from "./WritingHistoryModal";
import { useWritingSubmissions } from "@/hooks/useWritingSubmissions";
import { countWords } from "@/lib/utils";
import { useAuthStore } from "@/store/use-auth-store";
import { useLoginModalStore } from "@/store/use-login-modal-store";

const DRAFT_MAX_AGE_MS = 5 * 60 * 60 * 1000; // Hạn lưu bản nháp: 5 tiếng

const subscribeStorage = (callback: () => void) => {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
};

function readWritingDraftFromStorage(key: string | null): string {
  if (!key || typeof window === "undefined") return "";
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return "";
    try {
      const parsed = JSON.parse(raw) as { content?: string; updatedAt?: number };
      if (parsed && typeof parsed === "object") {
        if (parsed.updatedAt && Date.now() - parsed.updatedAt > DRAFT_MAX_AGE_MS) {
          localStorage.removeItem(key);
          return "";
        }
        return parsed.content ?? "";
      }
    } catch {
      // Hỗ trợ chuỗi văn bản thuần (dữ liệu cũ trước khi dùng JSON)
      return raw;
    }
    return raw;
  } catch {
    return "";
  }
}

interface FullWritingWorkspaceProps {
  promptHeader: ReactNode;
  placeholder?: string;
  onEvaluate: (content: string) => Promise<WritingEvaluationResult>;
  type?: ArticleType;
  articleId?: string;
}

export function FullWritingWorkspace({
  promptHeader,
  placeholder = "Tự viết toàn bộ bài làm của bạn bằng tiếng Anh tại đây...",
  onEvaluate,
  type,
  articleId,
}: FullWritingWorkspaceProps) {
  const [userEditedContent, setUserEditedContent] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedContent, setSubmittedContent] = useState("");
  const [result, setResult] = useState<WritingEvaluationResult | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const openLoginModal = useLoginModalStore((s) => s.openLoginModal);

  const storageKey = articleId ? `writing_draft_${type || "article"}_${articleId}` : null;
  const isDirtyRef = useRef(false);
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Đọc snapshot bản nháp qua useSyncExternalStore (Tránh Cascading Renders và Hydration Mismatch)
  const rawSavedDraft = useSyncExternalStore(
    subscribeStorage,
    () => readWritingDraftFromStorage(storageKey),
    () => ""
  );

  const content = userEditedContent !== null ? userEditedContent : rawSavedDraft;

  // Dọn dẹp timer khi component unmount
  useEffect(() => {
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, []);

  // Xử lý thay đổi nội dung kèm cơ chế auto-save (debounce 5s tính từ lần gõ cuối cùng)
  const handleContentChange = useCallback(
    (newVal: string) => {
      setUserEditedContent(newVal);
      isDirtyRef.current = true;

      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }

      // Hẹn giờ 5s kể từ lần gõ phím cuối
      autoSaveTimerRef.current = setTimeout(() => {
        if (
          storageKey &&
          isDirtyRef.current &&
          typeof window !== "undefined"
        ) {
          try {
            const draftData = {
              content: newVal,
              updatedAt: Date.now(),
            };
            localStorage.setItem(storageKey, JSON.stringify(draftData));
            isDirtyRef.current = false;
          } catch {}
        }
      }, 5000);
    },
    [storageKey]
  );

  const { data: pagedSubmissions, refetch: refetchHistory } =
    useWritingSubmissions(
      {
        type,
        articleId,
        pageSize: 20,
      },
      Boolean(articleId)
    );

  const wordCount = countWords(content);

  const handleSubmit = async () => {
    if (!content.trim() || isSubmitting) return;

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    setIsSubmitting(true);
    try {
      const evalResult = await onEvaluate(content.trim());
      setSubmittedContent(content.trim());
      setResult(evalResult);

      // Đã nộp bài thành công: xóa bản nháp
      if (storageKey && typeof window !== "undefined") {
        try {
          localStorage.removeItem(storageKey);
          setUserEditedContent("");
        } catch {}
      }

      if (articleId) {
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
            {articleId && (
              <div className="flex items-center justify-between pb-2.5 border-b border-border/40">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <FileText className="size-3.5 text-primary" />
                  <span>Đề bài & Yêu cầu làm bài</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (!isAuthenticated) {
                      openLoginModal({
                        title: "Đăng nhập để xem lịch sử bài viết",
                        description:
                          "Đăng nhập Google để xem lại các bài viết đã nộp và nhận xét từ AI.",
                      });
                      return;
                    }
                    setShowHistoryModal(true);
                  }}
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
              onChange={(e) => handleContentChange(e.target.value)}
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

      {articleId && (
        <WritingHistoryModal
          isOpen={showHistoryModal}
          onClose={() => setShowHistoryModal(false)}
          type={type || ArticleType.Essay}
          articleId={articleId}
        />
      )}
    </div>
  );
}
