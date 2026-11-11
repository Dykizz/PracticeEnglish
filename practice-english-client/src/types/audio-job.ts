export enum AudioJobTargetType {
  Deck = "Deck",
  Article = "Article",
  SpeakingPractice = "SpeakingPractice",
  Vocabulary = "Vocabulary",
}

export enum AudioJobStatus {
  Idle = "Idle",
  Pending = "Pending",
  Processing = "Processing",
  Completed = "Completed",
  Cancelled = "Cancelled",
  Failed = "Failed",
}

export interface AudioJobStatusDto {
  jobId: string;
  targetType: AudioJobTargetType;
  targetId: string;
  status: AudioJobStatus;
  total: number;
  completed: number;
  failed: number;
  currentItemName?: string | null;
  errorMessage?: string | null;
  startedAt: string;
  completedAt?: string | null;
}

export function isAudioJobRunning(status?: AudioJobStatus | string | null): boolean {
  return status === AudioJobStatus.Pending || status === AudioJobStatus.Processing;
}

export function isAudioJobCompleted(status?: AudioJobStatus | string | null): boolean {
  return status === AudioJobStatus.Completed;
}

export function isAudioJobCancelled(status?: AudioJobStatus | string | null): boolean {
  return status === AudioJobStatus.Cancelled;
}

export function isAudioJobFailed(status?: AudioJobStatus | string | null): boolean {
  return status === AudioJobStatus.Failed;
}

export function isAudioJobFinished(status?: AudioJobStatus | string | null): boolean {
  return (
    status === AudioJobStatus.Completed ||
    status === AudioJobStatus.Cancelled ||
    status === AudioJobStatus.Failed
  );
}

export function getAudioJobProgress(job?: AudioJobStatusDto | null): number {
  if (!job || !job.total || job.total <= 0) return 0;
  return Math.min(100, Math.round((job.completed / job.total) * 100));
}
