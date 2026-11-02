import {
  ContextParagraph,
  VocabularyItem,
  CefrLevel,
  PartOfSpeech,
} from "@/types/vocabulary";
import { contextArticleService } from "@/services/context-article-service";
import {
  runWithConcurrency,
  synthesizeAudioBatch,
} from "./audio-batch-synthesizer";

export { runWithConcurrency };

interface SentenceTarget {
  pIdx: number;
  sIdx: number;
  text: string;
}

/**
 * Sinh giọng đọc Kokoro AI hàng loạt cho các câu trong các đoạn văn.
 * Trả về URL dạng blob:http... để nghe thử trực tiếp trên trình duyệt.
 */
export async function bulkSynthesizeParagraphsAudio(
  paragraphs: ContextParagraph[],
  options?: {
    onlyMissing?: boolean;
    concurrency?: number;
    onProgress?: (done: number, total: number) => void;
  }
): Promise<{
  paragraphs: ContextParagraph[];
  successCount: number;
  failedCount: number;
}> {
  const onlyMissing = options?.onlyMissing ?? false;

  // Lọc danh sách câu cần sinh audio
  const targets: SentenceTarget[] = [];
  paragraphs.forEach((p, pIdx) => {
    (p.sentences || []).forEach((s, sIdx) => {
      const text = (s.englishText || "").trim();
      if (!text) return;
      if (onlyMissing && s.audioUrl) return;
      targets.push({ pIdx, sIdx, text });
    });
  });

  if (targets.length === 0) {
    return { paragraphs, successCount: 0, failedCount: 0 };
  }

  // Sử dụng hàm util sinh audio hàng loạt dùng chung
  const batchRes = await synthesizeAudioBatch(
    targets.map((t) => t.text),
    {
      concurrency: options?.concurrency,
      onProgress: options?.onProgress,
    }
  );

  // Clone mảng paragraphs để đảm bảo tính bất biến (immutability)
  const nextParagraphs: ContextParagraph[] = paragraphs.map((p) => ({
    ...p,
    sentences: [...(p.sentences || [])],
  }));

  targets.forEach((target, i) => {
    const url = batchRes.urls[i];
    if (url && nextParagraphs[target.pIdx]?.sentences?.[target.sIdx]) {
      nextParagraphs[target.pIdx].sentences[target.sIdx] = {
        ...nextParagraphs[target.pIdx].sentences[target.sIdx],
        audioUrl: url,
      };
    }
  });

  return {
    paragraphs: nextParagraphs,
    successCount: batchRes.successCount,
    failedCount: batchRes.failedCount,
  };
}

/**
 * Quét toàn bộ các câu có audioUrl dạng blob: (chưa upload lên Cloudflare R2),
 * tải lên Cloudflare R2 để lấy secureUrl vĩnh viễn trước khi lưu bài đọc vào DB.
 */
export async function uploadPendingBlobAudios(
  paragraphs: ContextParagraph[],
  onProgress?: (done: number, total: number) => void
): Promise<ContextParagraph[]> {
  interface BlobTarget {
    pIdx: number;
    sIdx: number;
    blobUrl: string;
  }

  const targets: BlobTarget[] = [];
  paragraphs.forEach((p, pIdx) => {
    (p.sentences || []).forEach((s, sIdx) => {
      if (s.audioUrl && s.audioUrl.startsWith("blob:")) {
        targets.push({ pIdx, sIdx, blobUrl: s.audioUrl });
      }
    });
  });

  if (targets.length === 0) {
    return paragraphs;
  }

  const uploadResults = await runWithConcurrency(
    targets,
    3,
    async (target) => {
      const secureUrl = await contextArticleService.uploadBlobAudioToR2(
        target.blobUrl,
        `ctx-p${target.pIdx + 1}-s${target.sIdx + 1}`
      );
      return { ...target, secureUrl };
    },
    onProgress
  );

  // Kiểm tra nếu có tác vụ upload nào bị lỗi
  const failed = uploadResults.find((r) => r.status === "rejected");
  if (failed && failed.status === "rejected") {
    throw new Error(
      failed.reason instanceof Error
        ? failed.reason.message
        : "Tải một số tệp audio lên Cloudflare R2 thất bại."
    );
  }

  const nextParagraphs: ContextParagraph[] = paragraphs.map((p) => ({
    ...p,
    sentences: [...(p.sentences || [])],
  }));

  uploadResults.forEach((res) => {
    if (res.status === "fulfilled") {
      const { pIdx, sIdx, secureUrl } = res.value;
      if (nextParagraphs[pIdx]?.sentences?.[sIdx]) {
        nextParagraphs[pIdx].sentences[sIdx] = {
          ...nextParagraphs[pIdx].sentences[sIdx],
          audioUrl: secureUrl,
        };
      }
    }
  });

  return nextParagraphs;
}

/**
 * Sinh giọng đọc AI Kokoro cho toàn bộ câu ví dụ của danh sách từ vựng.
 */
export async function bulkSynthesizeVocabularyAudio(
  vocabularyList: VocabularyItem[],
  options?: {
    onlyMissing?: boolean;
    concurrency?: number;
    onProgress?: (done: number, total: number) => void;
  }
): Promise<{
  vocabularyList: VocabularyItem[];
  successCount: number;
  failedCount: number;
}> {
  const onlyMissing = options?.onlyMissing ?? false;

  interface VocabTarget {
    index: number;
    text: string;
  }

  const targets: VocabTarget[] = [];
  vocabularyList.forEach((v, index) => {
    const text = (v.example || "").trim();
    if (!text) return;
    if (onlyMissing && (v.exampleAudioUrl || v.audioUrl)) return;
    targets.push({ index, text });
  });

  if (targets.length === 0) {
    return { vocabularyList, successCount: 0, failedCount: 0 };
  }

  // Sử dụng hàm util sinh audio hàng loạt dùng chung
  const batchRes = await synthesizeAudioBatch(
    targets.map((t) => t.text),
    {
      concurrency: options?.concurrency,
      onProgress: options?.onProgress,
    }
  );

  const nextList = vocabularyList.map((item) => ({ ...item }));

  targets.forEach((target, i) => {
    const url = batchRes.urls[i];
    if (url && nextList[target.index]) {
      nextList[target.index] = {
        ...nextList[target.index],
        exampleAudioUrl: url,
        audioUrl: url,
      };
    }
  });

  return {
    vocabularyList: nextList,
    successCount: batchRes.successCount,
    failedCount: batchRes.failedCount,
  };
}

/**
 * Quét toàn bộ từ vựng có exampleAudioUrl dạng blob: (chưa tải lên Cloudflare R2),
 * tải lên Cloudflare R2 trước khi lưu vào DB.
 */
export async function uploadPendingBlobVocabularyAudios(
  vocabularyList: VocabularyItem[],
  onProgress?: (done: number, total: number) => void
): Promise<VocabularyItem[]> {
  interface BlobTarget {
    index: number;
    blobUrl: string;
    word: string;
  }

  const targets: BlobTarget[] = [];
  vocabularyList.forEach((v, index) => {
    const audio = v.exampleAudioUrl || v.audioUrl;
    if (audio && audio.startsWith("blob:")) {
      targets.push({ index, blobUrl: audio, word: v.word });
    }
  });

  if (targets.length === 0) {
    return vocabularyList;
  }

  const uploadResults = await runWithConcurrency(
    targets,
    3,
    async (target) => {
      const safeWord = target.word.toLowerCase().replace(/[^a-z0-9]/g, "-") || "word";
      const secureUrl = await contextArticleService.uploadBlobAudioToR2(
        target.blobUrl,
        `vocab-${safeWord}-${target.index + 1}`
      );
      return { ...target, secureUrl };
    },
    onProgress
  );

  const failed = uploadResults.find((r) => r.status === "rejected");
  if (failed && failed.status === "rejected") {
    throw new Error(
      failed.reason instanceof Error
        ? failed.reason.message
        : "Tải một số tệp audio câu ví dụ lên Cloudflare R2 thất bại."
    );
  }

  const nextList = vocabularyList.map((v) => ({ ...v }));
  uploadResults.forEach((res) => {
    if (res.status === "fulfilled") {
      const { index, secureUrl } = res.value;
      if (nextList[index]) {
        nextList[index] = {
          ...nextList[index],
          exampleAudioUrl: secureUrl,
          audioUrl: secureUrl,
        };
      }
    }
  });

  return nextList;
}

export function createEmptyVocabularyItem(index: number): VocabularyItem {
  return {
    id: `vocab-${Date.now().toString(36)}-${index + 1}`,
    word: "",
    phonetic: "",
    partOfSpeech: PartOfSpeech.Noun,
    cefrLevel: CefrLevel.B1,
    vietnameseMeaning: "",
    englishDefinition: "",
    example: "",
    exampleVi: "",
    collocations: [],
    mnemonic: "",
  };
}

