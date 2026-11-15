export interface CompressImageOptions {
  quality?: number;
  maxWidth?: number;
  maxHeight?: number;
  outputType?: "image/webp" | "image/jpeg";
}

export interface CompressAudioOptions {
  targetSampleRate?: number;
  channelCount?: number;
}

export async function compressImage(
  file: File,
  options: CompressImageOptions = {}
): Promise<File> {
  const {
    quality = 0.8,
    maxWidth = 1920,
    maxHeight = 1920,
    outputType = "image/webp",
  } = options;

  if (!file.type.startsWith("image/")) {
    return file;
  }

  const uncompressibleTypes = ["image/svg+xml", "image/gif"];
  if (uncompressibleTypes.includes(file.type.toLowerCase())) {
    return file;
  }

  try {
    let width = 0;
    let height = 0;
    let source: ImageBitmap | HTMLImageElement;

    if (typeof createImageBitmap === "function") {
      source = await createImageBitmap(file);
      width = source.width;
      height = source.height;
    } else {
      source = await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = URL.createObjectURL(file);
      });
      width = source.width;
      height = source.height;
    }

    let targetWidth = width;
    let targetHeight = height;

    if (targetWidth > maxWidth || targetHeight > maxHeight) {
      const ratio = Math.min(maxWidth / targetWidth, maxHeight / targetHeight);
      targetWidth = Math.round(targetWidth * ratio);
      targetHeight = Math.round(targetHeight * ratio);
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      if ("close" in source && typeof source.close === "function") {
        source.close();
      }
      return file;
    }

    ctx.drawImage(source, 0, 0, targetWidth, targetHeight);

    if ("close" in source && typeof source.close === "function") {
      source.close();
    }

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), outputType, quality);
    });

    if (!blob) {
      return file;
    }

    const extension = outputType === "image/webp" ? ".webp" : ".jpg";
    const baseName = file.name.substring(0, file.name.lastIndexOf(".")) || file.name;
    const newFileName = `${baseName}${extension}`;

    return new File([blob], newFileName, {
      type: outputType,
      lastModified: Date.now(),
    });
  } catch (error) {
    console.warn("Lỗi khi nén ảnh, sử dụng ảnh gốc:", error);
    return file;
  }
}

export async function compressAudio(
  file: File,
  options: CompressAudioOptions = {}
): Promise<File> {
  const { targetSampleRate = 16000, channelCount = 1 } = options;

  if (!file.type.startsWith("audio/")) {
    return file;
  }

  try {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) {
      return file;
    }

    const audioCtx = new AudioContextClass();
    const arrayBuffer = await file.arrayBuffer();
    const decodedBuffer = await audioCtx.decodeAudioData(arrayBuffer);

    const OfflineContextClass =
      window.OfflineAudioContext ||
      (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext;
    if (!OfflineContextClass) {
      return file;
    }

    const totalTargetSamples = Math.ceil(decodedBuffer.duration * targetSampleRate);
    const offlineCtx = new OfflineContextClass(channelCount, totalTargetSamples, targetSampleRate);

    const source = offlineCtx.createBufferSource();
    source.buffer = decodedBuffer;
    source.connect(offlineCtx.destination);
    source.start(0);

    const renderedBuffer = await offlineCtx.startRendering();
    const wavBlob = audioBufferToWav(renderedBuffer);

    if (!wavBlob || wavBlob.size >= file.size) {
      return file;
    }

    const baseName = file.name.substring(0, file.name.lastIndexOf(".")) || file.name;
    const newFileName = `${baseName}.wav`;

    return new File([wavBlob], newFileName, {
      type: "audio/wav",
      lastModified: Date.now(),
    });
  } catch (error) {
    console.warn("Lỗi khi nén audio, sử dụng file gốc:", error);
    return file;
  }
}

export async function compressMedia(
  file: File,
  options?: {
    image?: CompressImageOptions;
    audio?: CompressAudioOptions;
  }
): Promise<File> {
  if (file.type.startsWith("image/")) {
    return compressImage(file, options?.image);
  }
  if (file.type.startsWith("audio/")) {
    return compressAudio(file, options?.audio);
  }
  return file;
}

export function getOptimizedAudioRecorderOptions(bitrate = 32000): MediaRecorderOptions {
  const preferredTypes = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
  ];

  const mimeType = preferredTypes.find(
    (type) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(type)
  );

  return {
    ...(mimeType ? { mimeType } : {}),
    audioBitsPerSecond: bitrate,
  };
}

function audioBufferToWav(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const bitDepth = 16;
  const bytesPerSample = bitDepth / 8;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = buffer.length * blockAlign;
  const headerSize = 44;
  const totalSize = headerSize + dataSize;

  const arrayBuffer = new ArrayBuffer(totalSize);
  const view = new DataView(arrayBuffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, "RIFF");
  view.setUint32(4, totalSize - 8, true);
  writeString(8, "WAVE");

  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);

  writeString(36, "data");
  view.setUint32(40, dataSize, true);

  let offset = 44;
  const channelData: Float32Array[] = [];
  for (let i = 0; i < numChannels; i++) {
    channelData.push(buffer.getChannelData(i));
  }

  for (let i = 0; i < buffer.length; i++) {
    for (let channel = 0; channel < numChannels; channel++) {
      const sample = Math.max(-1, Math.min(1, channelData[channel][i]));
      const intSample = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
      view.setInt16(offset, intSample, true);
      offset += 2;
    }
  }

  return new Blob([view], { type: "audio/wav" });
}

import { compressAudioToOpus as encodeAudioToOpus } from "./ogg-opus-encoder";

/**
 * Nén file âm thanh sang Ogg/Opus bằng WebCodecs, dự phòng sang MediaRecorder nếu không hỗ trợ.
 */
export function compressAudioToOpus(file: File, bitrate = 32000): Promise<File> {
  return encodeAudioToOpus(file, bitrate, compressAudio);
}
