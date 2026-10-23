using Concentus;
using Concentus.Enums;
using Concentus.Oggfile;

namespace PracticeEnglish.Api.Helpers;

public static class OpusAudioHelper
{
    /// <summary>
    /// Chuyển đổi mảng byte PCM 16-bit (từ Kokoro TTS) sang định dạng Ogg Opus để truyền về client siêu nhanh
    /// </summary>
    /// <param name="pcmBytes">PCM bytes 16-bit little-endian</param>
    /// <param name="sampleRate">Tần số mẫu (mặc định Kokoro là 24000Hz)</param>
    /// <param name="channels">Số kênh (mặc định 1 - Mono cho giọng đọc)</param>
    /// <param name="bitrate">Bitrate nén (mặc định 32000 bps = 32kbps cực nét cho giọng nói)</param>
    /// <returns>Mảng byte Ogg Opus (Content-Type: audio/ogg hoặc audio/webm)</returns>
    public static byte[] ConvertPcmToOpusOgg(
        byte[] pcmBytes,
        int sampleRate = 24000,
        int channels = 1,
        int bitrate = 32000)
    {
        if (pcmBytes == null || pcmBytes.Length == 0)
        {
            return [];
        }

        using var outputStream = new MemoryStream();
        var encoder = OpusCodecFactory.CreateEncoder(sampleRate, channels, OpusApplication.OPUS_APPLICATION_VOIP);
        encoder.Bitrate = bitrate;

        var oggStream = new OpusOggWriteStream(encoder, outputStream);

        var sampleCount = pcmBytes.Length / 2;
        var pcmSamples = new short[sampleCount];
        Buffer.BlockCopy(pcmBytes, 0, pcmSamples, 0, pcmBytes.Length);

        oggStream.WriteSamples(pcmSamples, 0, pcmSamples.Length);
        oggStream.Finish();

        return outputStream.ToArray();
    }
}
