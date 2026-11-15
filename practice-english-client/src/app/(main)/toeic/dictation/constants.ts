import { ToeicPartNumber } from "@/types/toeic";

export interface ListeningPartMeta {
  part: ToeicPartNumber;
  shortLabel: string;
  topic: string;
}

export const LISTENING_PARTS_META: readonly ListeningPartMeta[] = [
  { part: ToeicPartNumber.Part1, shortLabel: "Part 1", topic: "Mô tả tranh" },
  { part: ToeicPartNumber.Part2, shortLabel: "Part 2", topic: "Hỏi - Đáp" },
  { part: ToeicPartNumber.Part3, shortLabel: "Part 3", topic: "Hội thoại" },
  { part: ToeicPartNumber.Part4, shortLabel: "Part 4", topic: "Bài nói" },
] as const;

export const LISTENING_PART_ORDER: ToeicPartNumber[] = LISTENING_PARTS_META.map(
  (item) => item.part
);

export const LISTENING_PART_META_MAP: Record<number, ListeningPartMeta> =
  Object.fromEntries(LISTENING_PARTS_META.map((item) => [item.part, item]));
