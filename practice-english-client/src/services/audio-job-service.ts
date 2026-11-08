import { apiClient } from "@/lib/api-client";
import { ApiResponse } from "@/types/api";
import { AudioJobStatusDto, AudioJobTargetType } from "@/types/audio-job";

export const audioJobService = {
  async getJobStatus(jobId: string): Promise<AudioJobStatusDto> {
    const res = await apiClient.get<ApiResponse<AudioJobStatusDto>>(`/audio-jobs/${jobId}`);
    if (!res.data.data) {
      throw new Error(res.data.message || "Không thể tải thông tin tiến trình âm thanh.");
    }
    return res.data.data;
  },

  async getActiveJobs(targetType?: AudioJobTargetType): Promise<AudioJobStatusDto[]> {
    const res = await apiClient.get<ApiResponse<AudioJobStatusDto[]>>("/audio-jobs/active", {
      params: targetType ? { targetType } : undefined,
    });
    return res.data.data ?? [];
  },

  async getActiveJobByTarget(
    targetType: AudioJobTargetType,
    targetId: string
  ): Promise<AudioJobStatusDto | null> {
    const res = await apiClient.get<ApiResponse<AudioJobStatusDto | null>>(
      `/audio-jobs/target/${targetType}/${targetId}`
    );
    return res.data.data ?? null;
  },

  async cancelJob(jobId: string): Promise<void> {
    await apiClient.post<ApiResponse<void>>(`/audio-jobs/${jobId}/cancel`);
  },

  async cancelActiveJobByTarget(
    targetType: AudioJobTargetType,
    targetId: string
  ): Promise<void> {
    await apiClient.post<ApiResponse<void>>(
      `/audio-jobs/target/${targetType}/${targetId}/cancel`
    );
  },
};

