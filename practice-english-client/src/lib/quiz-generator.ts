import { VocabularyDto } from "@/types/context-article";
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
 * Sinh ngẫu nhiên 4 phương án trắc nghiệm (1 đáp án đúng + 3 đáp án gây nhiễu duy nhất)
 */
export function generateQuizOptions(
  targetVocab: VocabularyDto,
  allVocabs: VocabularyDto[]
): QuizOption[] {
  const normalizedCorrectMeaning = targetVocab.vietnameseMeaning?.trim() || "";

  const correctOption: QuizOption = {
    id: `opt-correct-${targetVocab.id}`,
    text: normalizedCorrectMeaning,
    isCorrect: true,
  };

  const distractorSet = new Set<string>();

  // Lọc các nghĩa tiếng Việt khác biệt từ kho từ vựng hiện có
  const candidatePool = allVocabs
    .map((v) => v.vietnameseMeaning?.trim() || "")
    .filter(
      (m) =>
        m.length > 0 &&
        m.toLowerCase() !== normalizedCorrectMeaning.toLowerCase()
    );

  // Xáo trộn candidate pool bằng Fisher-Yates và đưa vào Set để loại trùng lặp
  const shuffledCandidates = shuffleArray(candidatePool);
  for (const m of shuffledCandidates) {
    if (distractorSet.size >= 3) break;
    distractorSet.add(m);
  }

  // Bổ sung fallback nếu chưa đủ 3 distractor duy nhất
  const shuffledFallbacks = shuffleArray(FALLBACK_DISTRACTORS);
  for (const fallback of shuffledFallbacks) {
    if (distractorSet.size >= 3) break;
    if (fallback.toLowerCase() !== normalizedCorrectMeaning.toLowerCase()) {
      distractorSet.add(fallback);
    }
  }

  const distractorOptions: QuizOption[] = Array.from(distractorSet)
    .slice(0, 3)
    .map((text, idx) => ({
      id: `opt-distractor-${targetVocab.id}-${idx}`,
      text,
      isCorrect: false,
    }));

  // Gộp lại và xáo trộn vị trí của 4 đáp án bằng Fisher-Yates
  return shuffleArray([correctOption, ...distractorOptions]);
}

