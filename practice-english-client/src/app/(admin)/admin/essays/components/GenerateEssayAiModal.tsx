"use client";

import { useState, useMemo, useEffect } from "react";
import {  Loader2, Wand2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTopics } from "@/hooks/useTopics";
import { useGenerateEssayAi } from "@/hooks/useEssays";
import { GeneratedEssayResultDto } from "@/types/essay";
import { toast } from "sonner";

interface GenerateEssayAiModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultTopicId?: string;
  onSuccess: (result: GeneratedEssayResultDto) => void;
}

export function GenerateEssayAiModal({
  open,
  onOpenChange,
  defaultTopicId,
  onSuccess,
}: GenerateEssayAiModalProps) {
  const { data: topics = [] } = useTopics();
  const generateAiMutation = useGenerateEssayAi();

  const [topicId, setTopicId] = useState<string>(defaultTopicId || "");
  const [prompt, setPrompt] = useState<string>("");

  useEffect(() => {
    if (open) {
      if (defaultTopicId) {
        setTopicId(defaultTopicId);
      } else if (topics.length > 0 && !topicId) {
        setTopicId(topics[0].id);
      }
    }
  }, [open, defaultTopicId, topics]);

  const topicItems = useMemo(() => {
    const map: Record<string, string> = { none: "-- Chọn chủ đề --" };
    topics.forEach((t) => {
      map[t.id] = t.name;
    });
    return map;
  }, [topics]);

  const handleGenerate = async () => {
    if (!topicId || topicId === "none") {
      toast.error("Vui lòng chọn chủ đề liên kết.");
      return;
    }

    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt) {
      toast.error("Vui lòng nhập ý tưởng hoặc yêu cầu đề bài.");
      return;
    }

    try {
      const result = await generateAiMutation.mutateAsync({
        topicId,
        prompt: trimmedPrompt,
      });

      toast.success("AI đã tạo xong toàn bộ bài luận và gợi ý học tập!");
      onSuccess(result);
      onOpenChange(false);
    } catch {
      // Error is handled in useGenerateEssayAi onError toast
    }
  };

  return (
    <Dialog open={open} onOpenChange={generateAiMutation.isPending ? () => {} : onOpenChange}>
      <DialogContent className="sm:max-w-xl flex flex-col p-6 gap-5 overflow-hidden">
        <DialogHeader className="gap-2 border-b border-border/60 pb-3">
          <DialogTitle className="text-xl font-bold flex items-center gap-2 text-foreground">
            <span>Soạn bài luận tự động với AI</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
            Chọn chủ đề và nhập ý tưởng hoặc đề bài mong muốn. AI sẽ tạo tiêu đề, đề bài song ngữ, bài luận mẫu và tự động bóc tách từng câu kèm từ vựng.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-foreground/85 flex items-center gap-1">
              Chủ đề liên kết <span className="text-destructive">*</span>
            </label>
            <Select
              items={topicItems}
              value={topicId || "none"}
              onValueChange={(val) => {
                setTopicId(val === "none" ? "" : (val as string));
              }}
              disabled={generateAiMutation.isPending}
            >
              <SelectTrigger className="h-10 w-full rounded-xl text-sm bg-background">
                <SelectValue placeholder="-- Chọn chủ đề --" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none" className="text-sm text-muted-foreground">
                  -- Chọn chủ đề --
                </SelectItem>
                {topics.map((t) => (
                  <SelectItem key={t.id} value={t.id} className="text-sm">
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-foreground/85 flex items-center gap-1">
              Ý tưởng hoặc Yêu cầu đề bài <span className="text-destructive">*</span>
            </label>
            <Textarea
              placeholder="Ví dụ: Viết bài luận IELTS Task 2 về ưu nhược điểm của làm việc từ xa, hướng tới band B2-C1..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={generateAiMutation.isPending}
              className="min-h-[130px] text-sm! md:text-base! leading-relaxed resize-none rounded-xl bg-background"
            />
          </div>

          <div className="rounded-xl border border-primary/20 bg-primary/5 px-3.5 py-2.5 text-sm text-muted-foreground leading-relaxed flex items-center gap-2">
            <span className="text-primary text-base shrink-0">💡</span>
            <span>Quá trình tạo có thể mất 5 - 15 giây. Bạn có thể xem và chỉnh sửa lại toàn bộ trước khi lưu.</span>
          </div>
        </div>

        <DialogFooter className="border-t border-border/60 pt-3 gap-2 sm:gap-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={generateAiMutation.isPending}
            className="text-sm h-10 px-4 rounded-xl"
          >
            Hủy bỏ
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={handleGenerate}
            disabled={generateAiMutation.isPending || !topicId || !prompt.trim()}
            className="text-sm h-10 px-5 rounded-xl gap-2 font-semibold bg-linear-to-r from-primary to-primary/80 hover:opacity-95 shadow-sm"
          >
            {generateAiMutation.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Đang tạo bài viết...</span>
              </>
            ) : (
              <>
                <Wand2 className="size-4" />
                <span>Tạo bài luận với AI</span>
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
