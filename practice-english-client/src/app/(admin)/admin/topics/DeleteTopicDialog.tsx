"use client";

import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useDeleteTopic } from "@/hooks/useTopics";
import { TopicDto } from "@/types/topic";

interface DeleteTopicDialogProps {
  topic: TopicDto | null;
  onClose: () => void;
}

export function DeleteTopicDialog({ topic, onClose }: DeleteTopicDialogProps) {
  const deleteTopicMutation = useDeleteTopic();

  const handleConfirmDelete = async () => {
    if (!topic || topic.totalEssays > 0) return;
    await deleteTopicMutation.mutateAsync(topic.id);
    onClose();
  };

  const isDeleting = deleteTopicMutation.isPending;
  const hasEssays = !!topic && topic.totalEssays > 0;

  return (
    <Dialog open={!!topic} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md p-6 rounded-2xl">
        <DialogHeader className="gap-2 text-left">
          <DialogTitle className="text-lg font-bold text-foreground">
            Xóa chủ đề
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
            Bạn có chắc chắn muốn xóa chủ đề{" "}
            <span className="font-semibold text-foreground">
              &ldquo;{topic?.name}&rdquo;
            </span>
            ? Thao tác này không thể hoàn tác.
          </DialogDescription>
        </DialogHeader>

        {hasEssays && (
          <p className="text-xs text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-2">
            Chủ đề đang có <strong>{topic.totalEssays} bài luận</strong>. Vui lòng chuyển hoặc xóa bài luận trước khi xóa chủ đề.
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-xl"
          >
            {hasEssays ? "Đóng" : "Hủy"}
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={handleConfirmDelete}
            disabled={isDeleting || hasEssays}
            title={hasEssays ? "Không thể xóa chủ đề khi vẫn còn bài học liên kết" : "Xóa chủ đề"}
            className="gap-2 rounded-xl px-4 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isDeleting && <Loader2 className="size-4 animate-spin" />}
            <span>Xóa chủ đề</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
