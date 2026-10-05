"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreateTopic, useUpdateTopic } from "@/hooks/useTopics";
import { TopicDto } from "@/types/topic";

interface TopicModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  topic: TopicDto | null;
}

interface TopicFormProps {
  topic: TopicDto | null;
  onOpenChange: (open: boolean) => void;
}

function generateSlugPreview(text: string): string {
  if (!text) return "";
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function TopicForm({ topic, onOpenChange }: TopicFormProps) {
  const createTopicMutation = useCreateTopic();
  const updateTopicMutation = useUpdateTopic();

  const [name, setName] = useState(topic?.name || "");
  const [slug, setSlug] = useState(topic?.slug || "");
  const [description, setDescription] = useState(topic?.description || "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (topic) {
      await updateTopicMutation.mutateAsync({
        id: topic.id,
        data: {
          name: name.trim(),
          slug: slug.trim() || undefined,
          description: description.trim() || undefined,
        },
      });
    } else {
      await createTopicMutation.mutateAsync({
        name: name.trim(),
        slug: slug.trim() || undefined,
        description: description.trim() || undefined,
      });
    }
    onOpenChange(false);
  };

  const isSaving = createTopicMutation.isPending || updateTopicMutation.isPending;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col">
      <DialogHeader className="px-6 py-5 border-b border-border/60 bg-muted/20 pr-12">
        <DialogTitle className="text-lg font-bold text-foreground">
          {topic ? "Chỉnh sửa chủ đề" : "Thêm chủ đề mới"}
        </DialogTitle>
        <DialogDescription className="text-xs text-muted-foreground mt-1">
          {topic
            ? "Cập nhật tên, đường dẫn URL hoặc mô tả cho chủ đề này."
            : "Nhập thông tin để tạo danh mục phân loại bài học mới."}
        </DialogDescription>
      </DialogHeader>

      <div className="px-6 py-5 space-y-4">
        <div className="space-y-1.5">
          <label className="text-sm md:text-base font-semibold text-foreground">
            Tên chủ đề <span className="text-destructive">*</span>
          </label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="vd: Khoa học & Công nghệ"
            className="h-10 text-sm! md:text-base! rounded-xl"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm md:text-base font-semibold text-foreground flex items-center justify-between">
            <span>Slug URL (Tùy chọn)</span>
            <span className="text-xs md:text-sm text-muted-foreground font-normal">
              Để trống sẽ tự động tạo từ tên
            </span>
          </label>
          <Input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder={name ? generateSlugPreview(name) : "vd: science-technology"}
            className="h-10 font-mono text-sm! md:text-base! rounded-xl"
          />
          <p className="text-xs md:text-sm text-muted-foreground">
            Xem trước:{" "}
            <span className="font-mono text-primary font-medium">
              /topics/{slug.trim() || generateSlugPreview(name) || "slug-chu-de"}
            </span>
          </p>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm md:text-base font-semibold text-foreground">Mô tả ngắn</label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mô tả tóm tắt về nhóm chủ đề bài học..."
            className="rounded-xl text-sm! md:text-base! min-h-24 resize-none"
          />
        </div>
      </div>

      <div className="px-6 py-4 bg-muted/20 border-t border-border/60 flex items-center justify-end gap-2.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onOpenChange(false)}
          disabled={isSaving}
          className="rounded-xl"
        >
          Hủy bỏ
        </Button>
        <Button
          type="submit"
          size="sm"
          disabled={isSaving || !name.trim()}
          className="gap-2 rounded-xl px-4"
        >
          {isSaving && <Loader2 className="size-4 animate-spin" />}
          <span>{topic ? "Lưu thay đổi" : "Tạo chủ đề"}</span>
        </Button>
      </div>
    </form>
  );
}

export function TopicModal({ open, onOpenChange, topic }: TopicModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden rounded-2xl">
        {open && (
          <TopicForm
            key={topic?.id ?? "new"}
            topic={topic}
            onOpenChange={onOpenChange}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
