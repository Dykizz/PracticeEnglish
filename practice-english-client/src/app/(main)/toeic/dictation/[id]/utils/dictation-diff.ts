/**
 * Loại bỏ ký hiệu đánh dấu của bản transcript (ví dụ "(A) ", "(32) ")
 * vì người học nghe chép nội dung câu nói chứ không gõ nhãn câu hỏi/đáp án.
 */
export function extractDictationTargetText(rawEnglishText: string): string {
  return rawEnglishText
    .trim()
    .replace(/^\(\d+\)\s*/, "")
    .replace(/^\([A-D]\)\s*/i, "")
    .replace(/\(\d+\)\s*/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
