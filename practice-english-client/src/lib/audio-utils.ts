/**
 * Chuyển đổi và resample file âm thanh (Blob) về định dạng 16kHz mono (Float32Array)
 * theo chuẩn đầu vào của các mô hình Speech-to-Text (như Whisper).
 */
export async function convertAudioBlobTo16kMono(blob: Blob): Promise<Float32Array> {
  const arrayBuffer = await blob.arrayBuffer();
  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

  const audioContext = new AudioContextClass();

  try {
    // 1. Giải mã file âm thanh gốc
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

    const targetSampleRate = 16000;
    const targetLength = Math.ceil(audioBuffer.duration * targetSampleRate);

    // 2. Resample về 16kHz mono bằng OfflineAudioContext
    const OfflineAudioContextClass =
      window.OfflineAudioContext ||
      (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext })
        .webkitOfflineAudioContext;

    const offlineCtx = new OfflineAudioContextClass(1, targetLength, targetSampleRate);

    const source = offlineCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(offlineCtx.destination);
    source.start(0);

    const resampledBuffer = await offlineCtx.startRendering();
    return resampledBuffer.getChannelData(0);
  } finally {
    if (audioContext.state !== "closed") {
      audioContext.close().catch(() => {});
    }
  }
}

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

/**
 * Đóng gói mảng mẫu Float32Array thành file WAV 16-bit PCM chuẩn.
 * Tạo header RIFF chuẩn kèm thời lượng chính xác (khắc phục lỗi thời lượng Infinity của WebM).
 */
export function float32ToWavBlob(samples: Float32Array, sampleRate = 16000): Blob {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  // Header RIFF
  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(view, 8, "WAVE");

  // Chunk định dạng (fmt)
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);

  // Chunk dữ liệu âm thanh (data)
  writeString(view, 36, "data");
  view.setUint32(40, samples.length * 2, true);

  // Ghi các mẫu biên độ PCM 16-bit
  let offset = 44;
  for (let i = 0; i < samples.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }

  return new Blob([buffer], { type: "audio/wav" });
}

/**
 * Chuyển đổi file âm thanh ghi từ trình duyệt sang định dạng WAV chuẩn 16kHz.
 */
export async function convertBlobToWav(blob: Blob): Promise<Blob> {
  const pcm = await convertAudioBlobTo16kMono(blob);
  return float32ToWavBlob(pcm, 16000);
}

/**
 * Phát âm thanh beep đếm ngược hoặc báo hiệu bằng Web Audio API
 */
export function playCountdownBeep(frequency = 500, duration = 0.1) {
  try {
    if (typeof window === "undefined") return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, (duration + 0.1) * 1000);
  } catch {
    // Bỏ qua lỗi hạn chế autoplay âm thanh của trình duyệt
  }
}
