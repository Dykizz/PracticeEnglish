import { VocabularyDto } from "@/types/vocabulary";
import { QuizOption } from "@/types/srs";

const FALLBACK_DISTRACTORS = [
  "Khả năng thích ứng linh hoạt với hoàn cảnh mới",
  "Tính cách kiên định, không dễ bị lay chuyển",
  "Sự chu đáo, cẩn trọng trong từng hành động",
  "Trực giác nhạy bén khi đối mặt với thử thách",
  "Khát vọng vươn lên đạt được mục tiêu lớn",
  "Sự thấu hiểu sâu sắc cảm xúc của đối phương",
];

/**
 * Thuật toán xáo trộn mảng Fisher-Yates Shuffle chuẩn mực (O(n), phân phối đồng đều không thiên lệch)
 */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Sinh ngẫu nhiên 4 phương án trắc nghiệm (1 đáp án đúng + 3 đáp án gây nhiễu duy nhất):
 * - Triệt tiêu nguy cơ trùng từ: Loại bỏ các từ có cùng từ tiếng Anh (`word`) hoặc cùng nghĩa (`vietnameseMeaning`).
 * - Phân tầng ưu tiên ngữ pháp: Ưu tiên chọn từ cùng Loại từ (`partOfSpeech`) và Cấp độ (`cefrLevel`) để tạo câu hỏi bẫy chất lượng cao.
 * - ID phương án được đặt trung tính để tránh lộ đáp án qua DOM / DevTools.
 */
export function generateQuizOptions(
  targetVocab: VocabularyDto,
  allVocabs: VocabularyDto[]
): QuizOption[] {
  const correctMeaning = targetVocab.vietnameseMeaning?.trim() || "";
  const targetWordLower = targetVocab.word?.trim().toLowerCase() || "";
  const correctLower = correctMeaning.toLowerCase();
  const targetPos = targetVocab.partOfSpeech?.toLowerCase();
  const targetLevel = targetVocab.cefrLevel?.toUpperCase();

  // 1. Phân tầng ứng viên theo độ tương đồng ngữ pháp:
  // - Tier 1: Cùng Loại từ (partOfSpeech) VÀ cùng Cấp độ (cefrLevel)
  // - Tier 2: Cùng Loại từ (partOfSpeech)
  // - Tier 3: Các từ hợp lệ khác trong phiên học
  const tier1Meanings = new Set<string>();
  const tier2Meanings = new Set<string>();
  const tier3Meanings = new Set<string>();

  for (const v of allVocabs) {
    const vWordLower = v.word?.trim().toLowerCase() || "";
    const meaning = v.vietnameseMeaning?.trim();

    // BẮT BUỘC: Bỏ qua nếu rỗng, trùng từ tiếng Anh, hoặc trùng nghĩa tiếng Việt với từ mục tiêu
    if (!vWordLower || !meaning) continue;
    if (vWordLower === targetWordLower) continue;
    if (meaning.toLowerCase() === correctLower) continue;

    const vPos = v.partOfSpeech?.toLowerCase();
    const vLevel = v.cefrLevel?.toUpperCase();

    if (vPos && targetPos && vPos === targetPos) {
      if (vLevel && targetLevel && vLevel === targetLevel) {
        tier1Meanings.add(meaning);
      } else {
        tier2Meanings.add(meaning);
      }
    } else {
      tier3Meanings.add(meaning);
    }
  }

  // 2. Thu thập tối đa 3 đáp án gây nhiễu theo thứ tự ưu tiên các tầng
  const pickedDistractors: string[] = [];
  const candidatePools = [
    shuffleArray(Array.from(tier1Meanings)),
    shuffleArray(Array.from(tier2Meanings)),
    shuffleArray(Array.from(tier3Meanings)),
  ];

  for (const pool of candidatePools) {
    for (const meaning of pool) {
      if (pickedDistractors.length >= 3) break;
      if (!pickedDistractors.includes(meaning)) {
        pickedDistractors.push(meaning);
      }
    }
    if (pickedDistractors.length >= 3) break;
  }

  // 3. Nếu vẫn chưa đủ 3 distractor, bổ sung từ danh sách dự phòng
  if (pickedDistractors.length < 3) {
    const shuffledFallbacks = shuffleArray(FALLBACK_DISTRACTORS);
    for (const fb of shuffledFallbacks) {
      if (pickedDistractors.length >= 3) break;
      if (fb.toLowerCase() !== correctLower && !pickedDistractors.includes(fb)) {
        pickedDistractors.push(fb);
      }
    }
  }

  // 4. Tạo 4 phương án (1 đúng + 3 nhiễu) và xáo trộn vị trí bằng Fisher-Yates
  const rawOptions = [
    { text: correctMeaning, isCorrect: true },
    ...pickedDistractors.map((text) => ({ text, isCorrect: false })),
  ];

  const shuffled = shuffleArray(rawOptions);

  // 5. Gán ID trung tính theo chỉ số sau xáo trộn
  return shuffled.map((opt, idx) => ({
    id: `opt-${targetVocab.id}-${idx + 1}`,
    text: opt.text,
    isCorrect: opt.isCorrect,
  }));
}
