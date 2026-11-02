import { ttsService } from "@/services/tts-service";
import { mediaService } from "@/services/media-service";

/**
 * Tải một tệp audio dạng blob:http... lên Cloudflare R2 (qua mediaService).
 * Trả về secureUrl vĩnh viễn trên R2.
 */
export async function uploadBlobAudioToR2(
  blobUrl: string,
  namePrefix: string,
  folder = "audio"
): Promise<string> {
  if (!blobUrl || !blobUrl.startsWith("blob:")) return blobUrl;

  try {
    const response = await fetch(blobUrl);
    const blob = await response.blob();
    const file = new File([blob], `${namePrefix}-${Date.now()}.opus`, { type: "audio/ogg" });
    const res = await mediaService.uploadMedia(file, folder);
    return res.secureUrl;
  } catch (error) {
    console.error(`Lỗi tải audio lên Cloudflare R2 (${namePrefix}):`, error);
    throw new Error(`Tải audio (${namePrefix}) lên Cloudflare R2 thất bại.`);
  }
}

/**
 * Sinh giọng đọc Kokoro AI cho 1 câu/từ đơn lẻ, trả về blob:http... URL.
 * Tận dụng cache URL tự động để không gọi lại API nếu trùng chuỗi text.
 */
export async function synthesizeSingleAudio(text: string, speed = 1.0): Promise<string> {
  const trimmed = (text || "").trim();
  if (!trimmed) return "";
  return await ttsService.synthesizeToUrl({ text: trimmed, speed });
}

/**
 * Hàm hỗ trợ chạy tác vụ bất đồng bộ với giới hạn số luồng đồng thời (Concurrency Control),
 * thu thập kết quả theo cơ chế Promise.allSettled để tránh sập toàn bộ hàng đợi khi 1 tác vụ lỗi.
 */
export async function runWithConcurrency<T, R>(
  items: T[],
  limit: number,
  task: (item: T, index: number) => Promise<R>,
  onProgress?: (completed: number, total: number) => void
): Promise<PromiseSettledResult<R>[]> {
  if (items.length === 0) return [];

  const results: PromiseSettledResult<R>[] = new Array(items.length);
  let currentIndex = 0;
  let completed = 0;

  const concurrency = Math.max(1, Math.min(limit, items.length));
  const workers = Array.from({ length: concurrency }, async () => {
    while (currentIndex < items.length) {
      const idx = currentIndex++;
      try {
        const val = await task(items[idx], idx);
        results[idx] = { status: "fulfilled", value: val };
      } catch (err) {
        results[idx] = { status: "rejected", reason: err };
      } finally {
        completed++;
        onProgress?.(completed, items.length);
      }
    }
  });

  await Promise.all(workers);
  return results;
}

export interface BatchAudioItem {
  index: number;
  text: string;
  blobUrl: string | null;
  blob: Blob | null;
  error?: string;
}

export interface BatchAudioSynthesizerOptions {
  concurrency?: number;
  speed?: number;
  onProgress?: (completed: number, total: number) => void;
}

export type BatchAudioOptions = BatchAudioSynthesizerOptions;

export interface BatchAudioResult {
  results: BatchAudioItem[];
  urls: (string | null)[];
  urlMap: Map<string, string>;
  successCount: number;
  failedCount: number;
}

/**
 * Hàm util sinh audio hàng loạt từ mảng văn bản tiếng Anh:
 * - Hỗ trợ Concurrency Control (mặc định 3 luồng song song)
 * - Tự động Deduplicate (tránh gọi trùng API cho các câu giống nhau)
 * - Trả về cả mảng URL `urls` và file raw `Blob`
 */
export async function synthesizeAudioBatch(
  texts: string[],
  options?: BatchAudioOptions
): Promise<BatchAudioResult> {
  const concurrency = Math.max(1, options?.concurrency ?? 3);
  const speed = options?.speed ?? 1.0;

  if (texts.length === 0) {
    return { results: [], urls: [], urlMap: new Map(), successCount: 0, failedCount: 0 };
  }

  const validTargets: { index: number; text: string }[] = [];
  texts.forEach((raw, index) => {
    const text = (raw || "").trim();
    if (text) validTargets.push({ index, text });
  });

  const results: BatchAudioItem[] = texts.map((t, idx) => ({
    index: idx,
    text: t,
    blobUrl: null,
    blob: null,
  }));

  if (validTargets.length === 0) {
    return { results, urls: results.map(() => null), urlMap: new Map(), successCount: 0, failedCount: 0 };
  }

  const uniqueTexts = Array.from(new Set(validTargets.map((t) => t.text)));
  const textCache = new Map<string, { blob: Blob; blobUrl: string }>();

  await runWithConcurrency(
    uniqueTexts,
    concurrency,
    async (text) => {
      const blob = await ttsService.synthesize({ text, speed });
      const blobUrl = URL.createObjectURL(blob);
      textCache.set(text, { blob, blobUrl });
      return { text, blobUrl };
    },
    options?.onProgress
  );

  let successCount = 0;
  let failedCount = 0;
  const urlMap = new Map<string, string>();

  validTargets.forEach((target) => {
    const cached = textCache.get(target.text);
    if (cached) {
      results[target.index] = {
        index: target.index,
        text: target.text,
        blobUrl: cached.blobUrl,
        blob: cached.blob,
      };
      urlMap.set(target.text, cached.blobUrl);
      successCount++;
    } else {
      results[target.index] = {
        index: target.index,
        text: target.text,
        blobUrl: null,
        blob: null,
        error: "Sinh audio thất bại.",
      };
      failedCount++;
    }
  });

  return { results, urls: results.map((r) => r.blobUrl), urlMap, successCount, failedCount };
}

/**
 * Hàm util sinh audio hàng loạt và trả về danh sách đối tượng File chuẩn (WAV/OPUS)
 */
export async function synthesizeAudioFilesBatch(
  texts: string[],
  options?: BatchAudioOptions & { filePrefix?: string }
): Promise<(File | null)[]> {
  const batchRes = await synthesizeAudioBatch(texts, options);
  const prefix = options?.filePrefix || "audio";

  return batchRes.results.map((item, idx) => {
    if (!item.blob) return null;
    const safeName = item.text.toLowerCase().replace(/[^a-z0-9]/g, "-").slice(0, 30) || `${prefix}-${idx + 1}`;
    return new File([item.blob], `${safeName}-${Date.now()}.opus`, { type: "audio/ogg" });
  });
}
