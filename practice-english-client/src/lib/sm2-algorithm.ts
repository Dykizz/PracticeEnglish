import { SM2Result, SRSRatingPreview } from "@/types/srs";
import { SrsState, SrsRating, UserVocabProgressDto } from "@/types/deck";

const MIN_EASE_FACTOR = 1.3;
const DEFAULT_EASE_FACTOR = 2.5;

/**
 * Khởi tạo tiến trình học mặc định cho một từ vựng mới
 */
export function createDefaultProgress(vocabularyId: string): UserVocabProgressDto {
  return {
    vocabularyId,
    state: SrsState.New,
    repetition: 0,
    intervalDays: 0,
    easeFactor: DEFAULT_EASE_FACTOR,
    lastReviewedAt: null,
    nextReviewAt: new Date().toISOString(),
    againCount: 0,
  };
}

/**
 * Định dạng số ngày thành chuỗi mô tả thân thiện (VD: "< 10 phút", "1 ngày", "4 ngày")
 */
export function formatIntervalText(days: number): string {
  if (days <= 0) return "< 10 phút";
  if (days === 1) return "1 ngày";
  if (days < 30) return `${days} ngày`;
  const months = Math.round(days / 30);
  return `${months} tháng`;
}

/**
 * Tính toán trạng thái SM-2 tiếp theo sau khi người dùng đánh giá thẻ
 */
export function calculateSM2(current: UserVocabProgressDto, rating: SrsRating): SM2Result {
  let { repetition, intervalDays, easeFactor } = current;
  const now = new Date();

  let nextState: SrsState = current.state;

  switch (rating) {
    case SrsRating.Again: {
      repetition = 0;
      intervalDays = 0;
      easeFactor = Math.max(MIN_EASE_FACTOR, easeFactor - 0.2);
      nextState = SrsState.Learning;
      break;
    }
    case SrsRating.Hard: {
      repetition = Math.max(1, repetition);
      intervalDays = intervalDays === 0 ? 1 : Math.max(1, Math.round(intervalDays * 1.2));
      easeFactor = Math.max(MIN_EASE_FACTOR, easeFactor - 0.15);
      nextState = intervalDays >= 21 ? SrsState.Mastered : (intervalDays >= 6 ? SrsState.Review : SrsState.Learning);
      break;
    }
    case SrsRating.Good: {
      if (repetition === 0) {
        intervalDays = 1;
      } else if (repetition === 1) {
        intervalDays = 4;
      } else {
        intervalDays = Math.round(intervalDays * easeFactor);
      }
      repetition += 1;
      nextState = intervalDays >= 21 ? SrsState.Mastered : (intervalDays >= 6 ? SrsState.Review : SrsState.Learning);
      break;
    }
    case SrsRating.Easy: {
      if (repetition === 0) {
        intervalDays = 3;
      } else if (repetition === 1) {
        intervalDays = 7;
      } else {
        intervalDays = Math.round(intervalDays * easeFactor * 1.3);
      }
      repetition += 1;
      easeFactor += 0.15;
      nextState = intervalDays >= 21 ? SrsState.Mastered : SrsState.Review;
      break;
    }
  }

  // Tính thời điểm ôn tập tiếp theo
  const nextDate = new Date(now);
  if (intervalDays === 0) {
    // Với thẻ Again trong session, lặp lại sau 10 phút
    nextDate.setMinutes(nextDate.getMinutes() + 10);
  } else {
    nextDate.setDate(nextDate.getDate() + intervalDays);
    // Chuẩn hóa về 04:00 sáng của ngày ôn tập tiếp theo
    nextDate.setHours(4, 0, 0, 0);
  }

  return {
    intervalDays,
    repetition,
    easeFactor: Number(easeFactor.toFixed(2)),
    nextReviewAt: nextDate.toISOString(),
    state: nextState,
    previewIntervalText: formatIntervalText(intervalDays),
  };
}

/**
 * Trả về danh sách preview nhãn thời gian cho 4 nút đánh giá
 */
export function getRatingPreviews(current: UserVocabProgressDto): SRSRatingPreview[] {
  const againResult = calculateSM2(current, SrsRating.Again);
  const hardResult = calculateSM2(current, SrsRating.Hard);
  const goodResult = calculateSM2(current, SrsRating.Good);
  const easyResult = calculateSM2(current, SrsRating.Easy);

  return [
    {
      rating: SrsRating.Again,
      label: "Quên",
      badge: "Again",
      intervalText: againResult.previewIntervalText,
      colorClass: "hover:border-rose-500/50 hover:bg-rose-500/10 text-rose-500",
    },
    {
      rating: SrsRating.Hard,
      label: "Khó",
      badge: "Hard",
      intervalText: hardResult.previewIntervalText,
      colorClass: "hover:border-amber-500/50 hover:bg-amber-500/10 text-amber-500",
    },
    {
      rating: SrsRating.Good,
      label: "Tốt",
      badge: "Good",
      intervalText: goodResult.previewIntervalText,
      colorClass: "hover:border-sky-500/50 hover:bg-sky-500/10 text-sky-500",
    },
    {
      rating: SrsRating.Easy,
      label: "Dễ",
      badge: "Easy",
      intervalText: easyResult.previewIntervalText,
      colorClass: "hover:border-emerald-500/50 hover:bg-emerald-500/10 text-emerald-500",
    },
  ];
}

