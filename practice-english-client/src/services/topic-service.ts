import { apiClient } from "@/lib/api-client";
import { ApiResponse } from "@/types/api";
import { TopicDto } from "@/types/topic";

export const topicService = {
  async getTopics(): Promise<TopicDto[]> {
    const response = await apiClient.get<ApiResponse<TopicDto[]>>("/topics");
    return response.data.data ?? [];
  },

  async getTopicBySlug(slug: string): Promise<TopicDto> {
    const response = await apiClient.get<ApiResponse<TopicDto>>(`/topics/${slug}`);
    if (!response.data.data) {
      throw new Error(response.data.message || "Không tìm thấy chủ đề.");
    }
    return response.data.data;
  },
};
