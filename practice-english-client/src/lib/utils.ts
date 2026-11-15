export { cn } from "cn";

export function formatRelativeTime(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return "";

  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return "";

  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return "Vừa xong";
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} phút trước`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} giờ trước`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays === 1) {
    return "Hôm qua";
  }
  if (diffInDays < 30) {
    return `${diffInDays} ngày trước`;
  }

  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) {
    return `${diffInMonths} tháng trước`;
  }

  const diffInYears = Math.floor(diffInMonths / 12);
  return `${diffInYears} năm trước`;
}

export function formatDate(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return "";
 
  try {
    const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
    if (isNaN(date.getTime())) return typeof dateInput === "string" ? dateInput : "";

    return new Intl.DateTimeFormat("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date);
  } catch {
    return typeof dateInput === "string" ? dateInput : "";
  }
}

/**
 * Định dạng chỉ hiển thị ngày theo chuẩn Việt Nam (dd/MM/yyyy), an toàn với null/undefined/invalid date.
 */
export function formatDateOnly(
  dateInput: string | Date | null | undefined,
  fallback: string = "—"
): string {
  if (!dateInput) return fallback;

  try {
    const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
    if (isNaN(date.getTime())) return fallback;

    return date.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch {
    return fallback;
  }
}

/**
 * Đếm số từ trong văn bản
 */
export function countWords(text?: string | null): number {
  if (!text || !text.trim()) return 0;
  return text.trim().split(/\s+/).length;
}

/**
 * Định dạng số giây sang dạng hiển thị thời gian "m:ss" (hoặc "h:mm:ss" nếu thời lượng >= 1 giờ)
 */
export function formatTime(secs: number): string {
  if (!Number.isFinite(secs) || secs < 0) return "0:00";
  const hours = Math.floor(secs / 3600);
  const minutes = Math.floor((secs % 3600) / 60);
  const seconds = Math.floor(secs % 60);
  const formattedSeconds = seconds.toString().padStart(2, "0");

  if (hours > 0) {
    const formattedMinutes = minutes.toString().padStart(2, "0");
    return `${hours}:${formattedMinutes}:${formattedSeconds}`;
  }

  return `${minutes}:${formattedSeconds}`;
}

/**
 * Chuẩn hóa an toàn một giá trị về chuỗi đã trim (trả về "" nếu null, undefined hoặc không phải string).
 */
export function toTrimmedString(val: unknown): string {
  return typeof val === "string" ? val.trim() : "";
}

/**
 * Chuẩn hóa an toàn một giá trị về chuỗi hoặc null (trả về null nếu rỗng, null, undefined hoặc không phải string).
 */
export function toOptionalString(val: unknown): string | null {
  return typeof val === "string" && val.trim() ? val.trim() : null;
}

/**
 * Định dạng thời lượng (giây) sang dạng chữ tiếng Việt "X phút Y giây".
 */
export function formatDurationText(totalSeconds: number): string {
  const safe = Number.isFinite(totalSeconds) && totalSeconds > 0 ? Math.floor(totalSeconds) : 0;
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes} phút ${seconds} giây`;
}

