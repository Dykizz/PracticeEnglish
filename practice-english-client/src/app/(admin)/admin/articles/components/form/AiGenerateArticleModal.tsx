"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import axios from "axios";
import { Sparkles, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTopics } from "@/hooks/useTopics";
import { useGenerateArticleAi } from "@/hooks/useArticles";
import {
  ArticleLevel,
  ARTICLE_LEVEL_LABELS,
  ArticleType,
  ARTICLE_TYPE_OPTIONS,
  GenerateArticleAiPayload,
  GeneratedArticleResultDto,
} from "@/types/article";
import { toast } from "sonner";

interface AiGenerateArticleModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  defaultTopicId: string;
  defaultType: ArticleType;
  defaultLevel: ArticleLevel;
  onApply: (data: GeneratedArticleResultDto, topicName?: string) => void;
}

const PROMPT_PLACEHOLDERS: Record<ArticleType, string> = {
  [ArticleType.Reading]:
    "Ví dụ: Viết bài báo ngắn về xu hướng làm việc từ xa (remote work) tại Đông Nam Á và tác động đến giới trẻ...",
  [ArticleType.Essay]:
    "Ví dụ: IELTS Writing Task 2 về việc liệu công nghệ AI có làm giảm khả năng tư duy phản biện của sinh viên hay không...",
  [ArticleType.Email]:
    "Ví dụ: Viết email công sở xin gia hạn deadline dự án thêm 3 ngày vì chờ phản hồi thiết kế từ đối tác...",
};

interface AiGenerateArticleFormBodyProps {
  defaultTopicId: string;
  defaultType: ArticleType;
  defaultLevel: ArticleLevel;
  isGenerating: boolean;
  onGenerate: (
    payload: GenerateArticleAiPayload,
    signal: AbortSignal
  ) => Promise<GeneratedArticleResultDto>;
  onClose: () => void;
  onApply: (data: GeneratedArticleResultDto, topicName?: string) => void;
}

function AiGenerateArticleFormBody({
  defaultTopicId,
  defaultType,
  defaultLevel,
  isGenerating,
  onGenerate,
  onClose,
  onApply,
}: AiGenerateArticleFormBodyProps) {
  const { data: topics = [] } = useTopics();
  const abortControllerRef = useRef<AbortController | null>(null);

  const [topicId, setTopicId] = useState(defaultTopicId);
  const [type, setType] = useState<ArticleType>(defaultType);
  const [level, setLevel] = useState<ArticleLevel>(defaultLevel);
  const [prompt, setPrompt] = useState("");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!isGenerating) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isGenerating]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const topicItems = useMemo(() => {
    const map: Record<string, string> = {};
    topics.forEach((t) => {
      map[t.id] = t.name;
    });
    return map;
  }, [topics]);

  const articleTypeItems = useMemo(() => {
    const map: Record<string, string> = {};
    ARTICLE_TYPE_OPTIONS.forEach((opt) => {
      map[opt.value] = opt.label;
    });
    return map;
  }, []);

  const handleGenerate = async () => {
    if (!topicId) {
      toast.error("Vui lòng chọn chủ đề liên kết cho bài học.");
      return;
    }
    if (!prompt.trim()) {
      toast.error("Vui lòng nhập yêu cầu hoặc bối cảnh để AI biên soạn.");
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    setElapsedSeconds(0);

    try {
      const result = await onGenerate(
        {
          topicId,
          type,
          level,
          prompt: prompt.trim(),
        },
        controller.signal
      );

      if (controller.signal.aborted) return;

      const selectedTopic = topics.find((t) => t.id === result.topicId || t.id === topicId);
      onApply(result, selectedTopic?.name);
      onClose();
    } catch (err: unknown) {
      if (
        controller.signal.aborted ||
        axios.isCancel(err) ||
        (err as { code?: string })?.code === "ERR_CANCELED"
      ) {
        return;
      }
      const error = err as { message?: string };
      toast.error(error?.message || "Không thể tạo nội dung bằng AI. Vui lòng thử lại!");
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  };

  const handleCancelGeneration = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    toast.info("Đã hủy yêu cầu. Bạn có thể chỉnh sửa lại nội dung yêu cầu.");
  };

  return (
    <>
      <div className="space-y-4 py-1">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs sm:text-sm font-semibold text-foreground/90 block">
              Chủ đề liên kết <span className="text-destructive">*</span>
            </label>
            <Select
              items={topicItems}
              value={topicId}
              onValueChange={(val) => val && setTopicId(val)}
              disabled={isGenerating}
            >
              <SelectTrigger className="w-full h-10 rounded-xl text-sm bg-background">
                <SelectValue placeholder="-- Chọn chủ đề --" />
              </SelectTrigger>
              <SelectContent>
                {topics.map((t) => (
                  <SelectItem key={t.id} value={t.id} className="text-sm">
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs sm:text-sm font-semibold text-foreground/90 block">
              Phân loại bài học
            </label>
            <Select
              items={articleTypeItems}
              value={type}
              onValueChange={(val) => val && setType(val as ArticleType)}
              disabled={isGenerating}
            >
              <SelectTrigger className="w-full h-10 rounded-xl text-sm bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ARTICLE_TYPE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value} className="text-sm">
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs sm:text-sm font-semibold text-foreground/90 block">
              Cấp độ bài đọc
            </label>
            <Select
              items={ARTICLE_LEVEL_LABELS}
              value={level}
              onValueChange={(val) => val && setLevel(val as ArticleLevel)}
              disabled={isGenerating}
            >
              <SelectTrigger className="w-full h-10 rounded-xl text-sm bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.values(ArticleLevel).map((lvl) => (
                  <SelectItem key={lvl} value={lvl} className="text-sm">
                    {ARTICLE_LEVEL_LABELS[lvl]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs sm:text-sm font-semibold text-foreground/90 block">
            Yêu cầu / Bối cảnh bài học <span className="text-destructive">*</span>
          </label>
          <Textarea
            rows={5}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isGenerating}
            placeholder={PROMPT_PLACEHOLDERS[type]}
            className="rounded-2xl text-sm leading-relaxed bg-background p-3.5 resize-y"
          />
          <p className="text-xs text-muted-foreground">
            AI sẽ tự động sinh tiêu đề song ngữ, phân đoạn, bóc tách từng cặp câu EN-VI, gợi ý từ vựng và cấu trúc ngữ pháp để bạn rà soát lại trước khi lưu.
          </p>
        </div>
      </div>

      <DialogFooter className="gap-2 sm:gap-2 pt-3 border-t border-border/50">
        {isGenerating ? (
          <Button
            type="button"
            variant="outline"
            onClick={handleCancelGeneration}
            className="rounded-xl text-sm px-4 cursor-pointer gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
          >
            <XCircle className="size-4" />
            <span>Hủy yêu cầu</span>
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="rounded-xl text-sm px-4 cursor-pointer"
          >
            Đóng
          </Button>
        )}
        <Button
          type="button"
          onClick={handleGenerate}
          disabled={isGenerating || !topicId || !prompt.trim()}
          className="rounded-xl text-sm font-semibold px-4 cursor-pointer gap-1.5 bg-primary text-primary-foreground"
        >
          {isGenerating ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>
                Đang biên soạn bằng AI{elapsedSeconds > 0 ? ` (${elapsedSeconds}s)` : "..."}
              </span>
            </>
          ) : (
            <>
              <Sparkles className="size-4" />
              <span>Sinh nội dung bài học</span>
            </>
          )}
        </Button>
      </DialogFooter>
    </>
  );
}

export function AiGenerateArticleModal({
  isOpen,
  onOpenChange,
  defaultTopicId,
  defaultType,
  defaultLevel,
  onApply,
}: AiGenerateArticleModalProps) {
  const generateMutation = useGenerateArticleAi();

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!generateMutation.isPending) {
          onOpenChange(open);
        }
      }}
    >
      <DialogContent className="sm:max-w-2xl w-[95vw] flex flex-col p-6 sm:p-7 rounded-3xl gap-4">
        <DialogHeader className="gap-1.5 pb-3 border-b border-border/50">
          <div className="flex items-center gap-2.5">
            <div className="size-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Sparkles className="size-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-foreground flex items-center gap-2">
                <span>Biên soạn bài học bằng AI</span>
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                Nhập chủ đề và yêu cầu nội dung để AI tự tạo bài học song ngữ hoàn chỉnh đổ vào biểu mẫu.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {isOpen && (
          <AiGenerateArticleFormBody
            defaultTopicId={defaultTopicId}
            defaultType={defaultType}
            defaultLevel={defaultLevel}
            isGenerating={generateMutation.isPending}
            onGenerate={(payload, signal) =>
              generateMutation.mutateAsync({ payload, signal })
            }
            onClose={() => onOpenChange(false)}
            onApply={onApply}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
