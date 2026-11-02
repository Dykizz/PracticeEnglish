"use client";

import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { topicService } from "@/services/topic-service";
import { CreateTopicDto, UpdateTopicDto } from "@/types/topic";
import { toast } from "sonner";

export const TOPICS_QUERY_KEY = ["topics"] as const;

export function useTopics() {
  return useQuery({
    queryKey: TOPICS_QUERY_KEY,
    queryFn: () => topicService.getTopics(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useTopicMap() {
  const query = useTopics();
  const topics = useMemo(() => query.data ?? [], [query.data]);
  const topicMap = useMemo(
    () => new Map((query.data ?? []).map((t) => [t.id, t.name])),
    [query.data]
  );

  return {
    ...query,
    topics,
    topicMap,
  };
}

export function useCreateTopic() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTopicDto) => topicService.createTopic(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TOPICS_QUERY_KEY });
      toast.success("Tạo chủ đề mới thành công!");
    },
  });
}

export function useUpdateTopic() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTopicDto }) =>
      topicService.updateTopic(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TOPICS_QUERY_KEY });
      toast.success("Cập nhật chủ đề thành công!");
    },
  });
}

export function useDeleteTopic() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => topicService.deleteTopic(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TOPICS_QUERY_KEY });
      toast.success("Xóa chủ đề thành công!");
    },
  });
}
