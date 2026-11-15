import { TOEIC_PART_CONFIGS } from "@/types/toeic";
import { ToeicPartNumber, ToeicSessionStateDto } from "@/types/toeic-dto";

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
