"use client";

import { useEffect, useRef, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { audioJobService } from "@/services/audio-job-service";
import {
  AudioJobStatus,
  AudioJobStatusDto,
  AudioJobTargetType,
  isAudioJobRunning,
  isAudioJobCompleted,
  isAudioJobCancelled,
  isAudioJobFailed,
} from "@/types/audio-job";

export const audioJobKeys = {
  all: ["audio-job"] as const,
  active: (type?: AudioJobTargetType) => [...audioJobKeys.all, "active", type ?? "all"] as const,
  byTarget: (type: AudioJobTargetType, id: string) => [...audioJobKeys.all, type, id] as const,
};

export function useActiveAudioJobs(targetType?: AudioJobTargetType) {
  return useQuery<AudioJobStatusDto[]>({
    queryKey: audioJobKeys.active(targetType),
    queryFn: () => audioJobService.getActiveJobs(targetType),
    refetchInterval: (query) => {
      const hasActive = (query.state.data?.length ?? 0) > 0;
      return hasActive ? 2000 : 10000;
    },
    staleTime: 1000,
  });
}

interface UseAudioJobOptions {
  onProgress?: (job: AudioJobStatusDto) => void;
  onCompleted?: (job: AudioJobStatusDto) => void;
  onCancelled?: (job: AudioJobStatusDto) => void;
}

export function useAudioJob(
  targetType: AudioJobTargetType,
  targetId: string,
  options: UseAudioJobOptions = {}
) {
  const queryClient = useQueryClient();
  const prevStatusRef = useRef<AudioJobStatus | null>(null);
  const prevCompletedRef = useRef<number>(0);

  const {
    data: job,
    isLoading,
    refetch,
  } = useQuery<AudioJobStatusDto | null>({
    queryKey: audioJobKeys.byTarget(targetType, targetId),
    queryFn: () => audioJobService.getActiveJobByTarget(targetType, targetId),
    enabled: Boolean(targetId),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return isAudioJobRunning(status) ? 1000 : false;
    },
    staleTime: 500,
  });

  const isRunning = isAudioJobRunning(job?.status);

  // Theo dõi sự thay đổi trạng thái và tiến độ đếm hoàn thành
  useEffect(() => {
    if (!job) return;

    const currentStatus = job.status;
    const prevStatus = prevStatusRef.current;
    prevStatusRef.current = currentStatus;

    // Khi có thêm từ hoàn thành trong lúc đang chạy
    if (isRunning && job.completed > prevCompletedRef.current) {
      prevCompletedRef.current = job.completed;
      options.onProgress?.(job);
    }

    if (isAudioJobRunning(prevStatus) || prevStatus === null) {
      if (isAudioJobCompleted(currentStatus)) {
        if (isAudioJobRunning(prevStatus)) {
          toast.success(`Đã hoàn thành sinh toàn bộ ${job.completed} audio ví dụ!`);
        }
        options.onCompleted?.(job);
      } else if (isAudioJobCancelled(currentStatus)) {
        if (isAudioJobRunning(prevStatus)) {
          toast.warning(`Đã dừng tiến trình sinh audio (đã hoàn thành ${job.completed}/${job.total} mục).`);
        }
        options.onCancelled?.(job);
      } else if (isAudioJobFailed(currentStatus)) {
        if (isAudioJobRunning(prevStatus)) {
          toast.error(`Tiến trình sinh audio gặp lỗi: ${job.errorMessage || "Không xác định"}`);
        }
      }
    }
  }, [job, isRunning, options]);

  const cancelMutation = useMutation({
    mutationFn: async () => {
      if (!job) return;
      if (job.jobId) {
        await audioJobService.cancelJob(job.jobId);
      } else {
        await audioJobService.cancelActiveJobByTarget(targetType, targetId);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: audioJobKeys.byTarget(targetType, targetId),
      });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Không thể gửi yêu cầu dừng.";
      toast.error(msg);
    },
  });

  const cancelJob = useCallback(async () => {
    await cancelMutation.mutateAsync().catch(() => {});
  }, [cancelMutation]);

  return {
    job,
    isLoading,
    isRunning,
    cancelJob,
    isCancelling: cancelMutation.isPending,
    refresh: refetch,
  };
}

