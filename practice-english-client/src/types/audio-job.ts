export type AudioJobTargetType =
  | "Deck"
  | "ContextArticle"
  | "SpeakingPractice"
  | "Vocabulary";

export type AudioJobStatus =
  | "Idle"
  | "Pending"
  | "Processing"
  | "Completed"
  | "Cancelled"
  | "Failed"
  | 0
  | 1
  | 2
  | 3
  | 4
  | 5;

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

export function isAudioJobRunning(status?: AudioJobStatus | string | number | null): boolean {
  if (status === null || status === undefined) return false;
  return (
    status === "Pending" ||
    status === "Processing" ||
    status === "pending" ||
    status === "processing" ||
    status === 1 ||
    status === 2
  );
}

export function isAudioJobCompleted(status?: AudioJobStatus | string | number | null): boolean {
  if (status === null || status === undefined) return false;
  return (
    status === "Completed" ||
    status === "completed" ||
    status === 3
  );
}

export function isAudioJobCancelled(status?: AudioJobStatus | string | number | null): boolean {
  if (status === null || status === undefined) return false;
  return (
    status === "Cancelled" ||
    status === "cancelled" ||
    status === 4
  );
}


