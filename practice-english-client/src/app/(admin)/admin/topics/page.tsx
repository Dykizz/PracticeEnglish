"use client";

import { useState, useMemo } from "react";
import { Layers, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/DataTable";
import { useTopics, useDeleteTopic } from "@/hooks/useTopics";
import { TopicDto } from "@/types/topic";
import { getTopicColumns } from "./columns";
import { TopicStats } from "./TopicStats";
import { TopicModal } from "./TopicModal";
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";

export default function AdminTopicsPage() {
  const { data: topics = [], isPending: isLoading } = useTopics();
  const deleteTopicMutation = useDeleteTopic();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<TopicDto | null>(null);
  const [deletingTopic, setDeletingTopic] = useState<TopicDto | null>(null);

  const handleOpenCreate = () => {
    setEditingTopic(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (topic: TopicDto) => {
    setEditingTopic(topic);
    setIsModalOpen(true);
  };

  const handleOpenDelete = (topic: TopicDto) => {
    setDeletingTopic(topic);
  };

  const columns = useMemo(
    () =>
      getTopicColumns({
        onEdit: handleOpenEdit,
        onDelete: handleOpenDelete,
      }),
    []
  );

  const totalContentCount = useMemo(() => {
    if (!deletingTopic) return 0;
    return (
      (deletingTopic.totalEssays || 0) +
      (deletingTopic.totalSpeakingPractices || 0) +
      (deletingTopic.totalPicturePracticeSets || 0) +
      (deletingTopic.totalContextArticles || 0)
    );
  }, [deletingTopic]);

  const hasContent = totalContentCount > 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <Layers className="size-7 text-primary" />
            <span>Quản lý Chủ đề</span>
          </h1>
          <p className="text-sm md:text-base text-muted-foreground max-w-2xl">
            Tạo, cập nhật và quản lý các danh mục phân loại dùng chung cho các bài tập viết luận và miêu tả tranh.
          </p>
        </div>

        <Button
          onClick={handleOpenCreate}
          size="sm"
          className="gap-2 self-start sm:self-auto font-medium shadow-xs rounded-xl h-10 px-4 cursor-pointer"
        >
          <Plus className="size-4" />
          <span className="text-sm md:text-base font-semibold">Thêm chủ đề mới</span>
        </Button>
      </div>

      <TopicStats topics={topics} isLoading={isLoading} />

      <DataTable
        columns={columns}
        data={topics}
        searchKey="name"
        searchPlaceholder="Tìm kiếm theo tên chủ đề..."
        isLoading={isLoading}
        emptyMessage="Chưa có chủ đề nào trong hệ thống."
      />

      <TopicModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        topic={editingTopic}
      />

      <DeleteConfirmDialog
        open={!!deletingTopic}
        onClose={() => setDeletingTopic(null)}
        canDelete={!hasContent}
        onConfirm={async () => {
          if (deletingTopic && !hasContent) {
            await deleteTopicMutation.mutateAsync(deletingTopic.id);
            setDeletingTopic(null);
          }
        }}
        isPending={deleteTopicMutation.isPending}
        itemTitle={deletingTopic?.name}
        itemTypeLabel="chủ đề"
        description={
          hasContent ? (
            <div className="space-y-2.5">
              <p className="text-sm text-foreground/85">
                Chủ đề{" "}
                <strong className="text-foreground">
                  &ldquo;{deletingTopic?.name}&rdquo;
                </strong>{" "}
                hiện đang chứa <strong>{totalContentCount} nội dung liên kết</strong> (bài luận, luyện nói, luyện tranh hoặc bài đọc).
              </p>
              <p className="text-xs text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/25 rounded-xl px-3.5 py-2.5 leading-relaxed font-medium">
                Vui lòng xóa hoặc chuyển các nội dung liên kết sang chủ đề khác trước khi thực hiện xóa chủ đề này.
              </p>
            </div>
          ) : undefined
        }
      />
    </div>
  );
}
