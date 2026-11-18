import { TOEIC_PART_CONFIGS } from "@/types/toeic";
import {
  SaveToeicSessionRequest,
  ToeicExamMode,
  ToeicPartNumber,
  ToeicReviewDto,
  ToeicSessionStateDto,
} from "@/types/toeic-dto";

const LOCAL_DRAFT_PREFIX = "toeic_exam_draft";
const GUEST_LATEST_SCORES_KEY = "guest_toeic_latest_scores";
const SESSION_EXPIRATION_MS = 6 * 60 * 60 * 1000;

export interface GuestToeicLatestResult {
  submissionId: string;
  totalScore: number;
  listeningScore: number;
  readingScore: number;
  completedAt: string;
}

export interface LocalToeicSessionDraft extends SaveToeicSessionRequest {
  userId: string;
  examId: string;
  updatedAt: string;
}

function getLocalDraftKey(userId: string, examId: string, mode: ToeicExamMode): string {
  return `${LOCAL_DRAFT_PREFIX}_${userId}_${examId}_${mode}`;
}

function isTimestampExpired(isoDate: string): boolean {
  const timestamp = Date.parse(isoDate);
  if (!Number.isFinite(timestamp)) return true;
  return Date.now() - timestamp > SESSION_EXPIRATION_MS;
}

/**
 * Đọc bản nháp phiên làm bài lưu cục bộ trên trình duyệt (tự xóa nếu quá 6 giờ).
 */
export function readLocalToeicSessionDraft(
  userId: string,
  examId: string,
  mode: ToeicExamMode
): LocalToeicSessionDraft | null {
  if (typeof window === "undefined" || !userId) return null;
  try {
    const raw = window.localStorage.getItem(getLocalDraftKey(userId, examId, mode));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalToeicSessionDraft;
    if (!parsed || parsed.userId !== userId || parsed.examId !== examId || parsed.mode !== mode) {
      return null;
    }
    if (isTimestampExpired(parsed.updatedAt)) {
      clearLocalToeicSessionDraft(userId, examId, mode);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Lưu bản nháp phiên làm bài vào localStorage để chống mất dữ liệu tức thời.
 */
export function writeLocalToeicSessionDraft(
  userId: string,
  examId: string,
  payload: SaveToeicSessionRequest
): void {
  if (typeof window === "undefined" || !userId) return;
  try {
    const draft: LocalToeicSessionDraft = {
      ...payload,
      userId,
      examId,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(
      getLocalDraftKey(userId, examId, payload.mode),
      JSON.stringify(draft)
    );
  } catch {
    // Bỏ qua lỗi quota hoặc trình duyệt chặn localStorage
  }
}

/**
 * Xóa bản nháp phiên làm bài khỏi localStorage sau khi nộp hoặc hủy phiên.
 */
export function clearLocalToeicSessionDraft(
  userId: string,
  examId: string,
  mode: ToeicExamMode
): void {
  if (typeof window === "undefined" || !userId) return;
  try {
    window.localStorage.removeItem(getLocalDraftKey(userId, examId, mode));
  } catch {
    // Bỏ qua lỗi truy cập localStorage
  }
}

function toSessionStateDto(draft: LocalToeicSessionDraft): ToeicSessionStateDto {
  return {
    id: `local-${draft.examId}-${draft.mode}`,
    examId: draft.examId,
    mode: draft.mode,
    selectedParts: draft.selectedParts,
    currentQuestionNumber: draft.currentQuestionNumber,
    remainingTimeSeconds: draft.remainingTimeSeconds,
    elapsedTimeSeconds: draft.elapsedTimeSeconds,
    totalDurationSeconds: draft.totalDurationSeconds,
    answers: draft.answers,
    flags: draft.flags,
    partTimeSpentSeconds: draft.partTimeSpentSeconds,
    startedAt: draft.updatedAt,
    lastActiveAt: draft.updatedAt,
    isSubmitted: false,
  };
}

/**
 * Chọn nguồn khôi phục mới nhất giữa session trên DB và bản nháp localStorage.
 */
export function resolveRestoredToeicSession(
  userId: string,
  examId: string,
  mode: ToeicExamMode,
  remoteSession: ToeicSessionStateDto | null
): ToeicSessionStateDto | null {
  const localDraft = readLocalToeicSessionDraft(userId, examId, mode);
  if (!localDraft) return remoteSession;
  if (!remoteSession) return toSessionStateDto(localDraft);

  const localTime = Date.parse(localDraft.updatedAt);
  const remoteTime = Date.parse(remoteSession.lastActiveAt);

  if (Number.isFinite(localTime) && (!Number.isFinite(remoteTime) || localTime > remoteTime)) {
    return toSessionStateDto(localDraft);
  }

  return remoteSession;
}

/**
 * Tính tổng số câu hỏi cho các Part TOEIC đã chọn.
 */
export function calculateSelectedQuestionsCount(parts: ToeicPartNumber[]): number {
  return parts.reduce((sum, p) => sum + TOEIC_PART_CONFIGS[p].questionCount, 0);
}

/**
 * Kiểm tra phiên làm bài chưa nộp có tiến trình đáng kể để khôi phục hay không.
 */
export function hasActiveSessionProgress(
  session: ToeicSessionStateDto | null | undefined
): boolean {
  if (!session || session.isSubmitted) return false;
  const answered = Object.values(session.answers ?? {}).filter(
    (v) => v !== null && v !== undefined
  ).length;
  return (
    answered > 0 ||
    session.elapsedTimeSeconds > 0 ||
    session.currentQuestionNumber > 1
  );
}

/**
 * Định dạng thời lượng ngắn gọn (ví dụ: "45s", "12p", "12p 30s").
 */
export function formatDurationShort(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  return secs > 0 ? `${mins}p ${secs}s` : `${mins}p`;
}

/**
 * Hiển thị nhãn danh sách Part TOEIC đã chọn.
 */
export function formatPartsLabel(parts: ToeicPartNumber[]): string {
  if (!parts || parts.length === 0 || parts.length === 7) return "Tất cả 7 Part";
  return `Part ${[...parts].sort((a, b) => a - b).join(", ")}`;
}

/**
 * Đọc danh sách điểm thi thử gần nhất của khách từ localStorage.
 */
export function readGuestToeicLatestScores(): Record<string, GuestToeicLatestResult> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(GUEST_LATEST_SCORES_KEY);
    return raw ? (JSON.parse(raw) as Record<string, GuestToeicLatestResult>) : {};
  } catch {
    return {};
  }
}

/**
 * Lưu điểm thi thử gần nhất của khách vào localStorage và chi tiết review vào sessionStorage.
 */
export function saveGuestToeicLatestResult(examId: string, review: ToeicReviewDto): void {
  if (typeof window === "undefined") return;
  try {
    const current = readGuestToeicLatestScores();
    current[examId] = {
      submissionId: review.submission.id,
      totalScore: review.submission.totalScore,
      listeningScore: review.submission.listeningScore,
      readingScore: review.submission.readingScore,
      completedAt: review.submission.completedAt,
    };
    window.localStorage.setItem(GUEST_LATEST_SCORES_KEY, JSON.stringify(current));
    window.sessionStorage.setItem(
      `guest_toeic_review:${review.submission.id}`,
      JSON.stringify(review)
    );
  } catch {
    // Bỏ qua nếu bộ nhớ trình duyệt bị đầy hoặc bị chặn
  }
}
