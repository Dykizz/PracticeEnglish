/**
 * Các tiện ích chuẩn hóa văn bản, xử lý Regex và nhận diện chuỗi dùng chung
 * cho toàn bộ hệ thống (tránh định nghĩa Regex rời rạc và không đồng bộ).
 */

const GUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Kiểm tra xem một chuỗi có phải là UUID/GUID hợp lệ (RFC 4122) hay không.
 */
export function isGuid(val?: string | null): boolean {
  if (!val || typeof val !== "string") return false;
  return GUID_REGEX.test(val.trim());
}

/**
 * Thoát các ký tự đặc biệt trước khi đưa vào RegExp động.
 */
export function escapeRegExp(str: string): string {
  return str.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
}

/**
 * Chuẩn hóa từ hoặc cụm từ tiếng Anh phục vụ tra cứu từ điển:
 * - Thay thế dấu nháy đơn cong Unicode (`’`, `‘`) thành dấu nháy chuẩn (`'`)
 * - Thay thế dấu gạch ngang dài (`–`, `—`) thành dấu gạch nối (`-`)
 * - Loại bỏ ký tự đặc biệt, dấu câu đầu/cuối và ngoài phạm vi a-z
 * - Gộp các khoảng trắng liên tiếp thành 1 khoảng trắng duy nhất
 */
export function cleanLookupWord(raw?: string | null): string {
  if (!raw) return "";

  return raw
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/[^a-z\s'-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Làm sạch cụm từ khi người dùng bôi đen văn bản trên bài đọc (giữ ngữ cảnh).
 */
export function cleanSelectionPhrase(raw?: string | null): string {
  if (!raw) return "";

  return raw
    .replace(/[’‘`]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/^[^\w'-]+|[^\w'-]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Tạo slug an toàn cho URL hoặc key đặt tên file Cloudflare R2 / S3.
 */
export function slugifyText(text?: string | null, maxLength = 60): string {
  if (!text) return "";

  const slug = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug.slice(0, maxLength);
}

