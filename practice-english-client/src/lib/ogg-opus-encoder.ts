// Bộ mã hóa WebCodecs Ogg/Opus (nén âm thanh offline tốc độ cao)

const OGG_CRC_LOOKUP = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let r = i << 24;
    for (let j = 0; j < 8; j++) {
      r = (r & 0x80000000) !== 0 ? ((r << 1) ^ 0x04c11db7) >>> 0 : (r << 1) >>> 0;
    }
    table[i] = r;
  }
  return table;
})();

function computeOggCrc32(data: Uint8Array): number {
  let crc = 0;
  for (let i = 0; i < data.length; i++) {
    crc = ((crc << 8) ^ OGG_CRC_LOOKUP[((crc >>> 24) ^ data[i]) & 0xff]) >>> 0;
  }
  return crc;
}

function buildOggPage(
  packets: Uint8Array[],
  headerType: number,
  granulePosition: bigint,
  serialNumber: number,
  pageSequence: number
): Uint8Array {
  const lacingValues: number[] = [];
  let payloadSize = 0;

  for (const pkt of packets) {
    payloadSize += pkt.length;
    let remaining = pkt.length;
    while (remaining >= 255) {
      lacingValues.push(255);
      remaining -= 255;
    }
    lacingValues.push(remaining);
  }

  const headerSize = 27 + lacingValues.length;
  const page = new Uint8Array(headerSize + payloadSize);
  const view = new DataView(page.buffer);

  page[0] = 0x4f;
  page[1] = 0x67;
  page[2] = 0x67;
  page[3] = 0x53;
  page[4] = 0;
  page[5] = headerType;
  view.setBigUint64(6, granulePosition, true);
  view.setUint32(14, serialNumber, true);
  view.setUint32(18, pageSequence, true);
  view.setUint32(22, 0, true);
  page[26] = lacingValues.length;
  for (let i = 0; i < lacingValues.length; i++) {
    page[27 + i] = lacingValues[i];
  }

  let offset = headerSize;
  for (const pkt of packets) {
    page.set(pkt, offset);
    offset += pkt.length;
  }

  view.setUint32(22, computeOggCrc32(page), true);
  return page;
}

function buildOpusHeadPacket(channels: number, inputSampleRate: number): Uint8Array {
  const buf = new Uint8Array(19);
  const view = new DataView(buf.buffer);
  const magic = "OpusHead";
  for (let i = 0; i < magic.length; i++) buf[i] = magic.charCodeAt(i);
  buf[8] = 1;
  buf[9] = channels;
  view.setUint16(10, 312, true); // pre-skip tại 48kHz
  view.setUint32(12, inputSampleRate, true);
  view.setInt16(16, 0, true);
  buf[18] = 0;
  return buf;
}

function buildOpusTagsPacket(): Uint8Array {
  const vendor = new TextEncoder().encode("PracticeEnglish");
  const buf = new Uint8Array(16 + vendor.length);
  const view = new DataView(buf.buffer);
  const magic = "OpusTags";
  for (let i = 0; i < magic.length; i++) buf[i] = magic.charCodeAt(i);
  view.setUint32(8, vendor.length, true);
  buf.set(vendor, 12);
  view.setUint32(12 + vendor.length, 0, true);
  return buf;
}

/**
 * Nén file âm thanh sang Ogg/Opus bằng WebCodecs AudioEncoder + OfflineAudioContext.
 * Gọi `onFallback` nếu trình duyệt không hỗ trợ hoặc quá trình nén WebCodecs thất bại.
 */
export async function compressAudioToOpus(
  file: File,
  bitrate = 32000,
  onFallback?: (file: File) => Promise<File>
): Promise<File> {
  const runFallback = () => (onFallback ? onFallback(file) : Promise.resolve(file));

  if (!file.type.startsWith("audio/")) {
    return file;
  }

  // Đã ở định dạng Opus/WebM/Ogg Opus thì giữ nguyên
  const lowerType = file.type.toLowerCase();
  const lowerName = file.name.toLowerCase();
  if (lowerType.includes("opus") || lowerName.endsWith(".opus")) {
    return file;
  }

  if (typeof window === "undefined" || typeof AudioEncoder === "undefined") {
    return runFallback();
  }

  try {
    const targetSampleRate = 48000;
    const channels = 1;
    const support = await AudioEncoder.isConfigSupported({
      codec: "opus",
      sampleRate: targetSampleRate,
      numberOfChannels: channels,
      bitrate,
    });

    if (!support.supported) {
      return runFallback();
    }

    const arrayBuffer = await file.arrayBuffer();
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const audioCtx = new AudioContextClass();
    const decoded = await audioCtx.decodeAudioData(arrayBuffer);
    await audioCtx.close();

    // Chuyển đổi sang mono 48kHz bằng OfflineAudioContext
    const OfflineCtx =
      window.OfflineAudioContext ||
      (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext })
        .webkitOfflineAudioContext;
    const totalSamples = Math.ceil(decoded.duration * targetSampleRate);
    const offlineCtx = new OfflineCtx(channels, totalSamples, targetSampleRate);
    const source = offlineCtx.createBufferSource();
    source.buffer = decoded;
    source.connect(offlineCtx.destination);
    source.start(0);
    const rendered = await offlineCtx.startRendering();
    const monoSamples = rendered.getChannelData(0);

    const encodedPackets: { data: Uint8Array; frames: number }[] = [];
    let encoderError: unknown = null;

    const encoder = new AudioEncoder({
      output: (chunk) => {
        const bytes = new Uint8Array(chunk.byteLength);
        chunk.copyTo(bytes);
        // Khung chuẩn Opus là 20ms = 960 mẫu @ 48kHz
        const samples = Math.max(
          960,
          Math.round(((chunk.duration ?? 20000) / 1_000_000) * targetSampleRate)
        );
        encodedPackets.push({ data: bytes, frames: samples });
      },
      error: (err) => {
        encoderError = err;
      },
    });

    encoder.configure({
      codec: "opus",
      sampleRate: targetSampleRate,
      numberOfChannels: channels,
      bitrate,
    });

    // Đưa từng đoạn 1 giây vào AudioEncoder
    const chunkSize = targetSampleRate;
    for (let offset = 0; offset < monoSamples.length; offset += chunkSize) {
      const slice = monoSamples.subarray(
        offset,
        Math.min(offset + chunkSize, monoSamples.length)
      );
      const timestampUs = Math.round((offset / targetSampleRate) * 1_000_000);
      const audioData = new AudioData({
        format: "f32-planar",
        sampleRate: targetSampleRate,
        numberOfFrames: slice.length,
        numberOfChannels: channels,
        timestamp: timestampUs,
        data: slice,
      });
      encoder.encode(audioData);
      audioData.close();
    }

    await encoder.flush();
    encoder.close();

    if (encoderError || encodedPackets.length === 0) {
      return runFallback();
    }

    const serial = Math.floor(Math.random() * 0xffffffff);
    const pages: Uint8Array[] = [];
    let seq = 0;

    pages.push(
      buildOggPage(
        [buildOpusHeadPacket(channels, decoded.sampleRate)],
        0x02,
        BigInt(0),
        serial,
        seq++
      )
    );
    pages.push(buildOggPage([buildOpusTagsPacket()], 0x00, BigInt(0), serial, seq++));

    // Gom khoảng 50 packet vào mỗi trang Ogg
    let granule = BigInt(312);
    const maxPacketsPerPage = 50;
    for (let i = 0; i < encodedPackets.length; i += maxPacketsPerPage) {
      const batch = encodedPackets.slice(i, i + maxPacketsPerPage);
      for (const pkt of batch) {
        granule += BigInt(pkt.frames);
      }
      const isLast = i + maxPacketsPerPage >= encodedPackets.length;
      pages.push(
        buildOggPage(
          batch.map((b) => b.data),
          isLast ? 0x04 : 0x00,
          granule,
          serial,
          seq++
        )
      );
    }

    const opusBlob = new Blob(pages as BlobPart[], { type: "audio/ogg;codecs=opus" });
    if (opusBlob.size === 0 || opusBlob.size >= file.size) {
      return file;
    }

    const baseName = file.name.substring(0, file.name.lastIndexOf(".")) || file.name;
    return new File([opusBlob], `${baseName}.opus`, {
      type: "audio/ogg",
      lastModified: Date.now(),
    });
  } catch (error) {
    console.warn("Lỗi khi nén audio sang Opus, thử fallback:", error);
    return runFallback();
  }
}
