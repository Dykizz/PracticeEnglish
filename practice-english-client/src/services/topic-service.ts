import { apiClient } from "@/lib/api-client";
import { ApiResponse } from "@/types/api";
import { CreateTopicDto, TopicDto, UpdateTopicDto } from "@/types/topic";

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

  async getTopicById(id: string): Promise<TopicDto> {
    const response = await apiClient.get<ApiResponse<TopicDto>>(`/topics/${id}`);
    if (!response.data.data) {
      throw new Error(response.data.message || "Không tìm thấy chủ đề.");
    }
    return response.data.data;
  },

  async createTopic(data: CreateTopicDto): Promise<TopicDto> {
    const response = await apiClient.post<ApiResponse<TopicDto>>("/topics", data);
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể tạo chủ đề.");
    }
    return response.data.data;
  },

  async updateTopic(id: string, data: UpdateTopicDto): Promise<TopicDto> {
    const response = await apiClient.put<ApiResponse<TopicDto>>(`/topics/${id}`, data);
    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể cập nhật chủ đề.");
    }
    return response.data.data;
  },

  async deleteTopic(id: string): Promise<void> {
    await apiClient.delete<ApiResponse>(`/topics/${id}`);
  },
};
