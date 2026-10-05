"use client";

import { useState, useMemo } from "react";
import { Layers, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/DataTable";
import { useTopics } from "@/hooks/useTopics";
import { TopicDto } from "@/types/topic";
import { getTopicColumns } from "./columns";
import { TopicStats } from "./TopicStats";
import { TopicModal } from "./TopicModal";
import { DeleteTopicDialog } from "./DeleteTopicDialog";

export default function AdminTopicsPage() {
  const { data: topics = [], isPending: isLoading } = useTopics();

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

      <DeleteTopicDialog
        topic={deletingTopic}
        onClose={() => setDeletingTopic(null)}
      />
    </div>
  );
}
