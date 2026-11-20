using KokoroSharp;
using KokoroSharp.Core;
using KokoroSharp.Processing;
using Microsoft.ML.OnnxRuntime;
using NAudio.Wave;
using PracticeEnglish.Api.Helpers;
using PracticeEnglish.Api.Interfaces;
using OnnxSessionOptions = Microsoft.ML.OnnxRuntime.SessionOptions;

namespace PracticeEnglish.Api.Services;

public class KokoroTtsService(
    ILogger<KokoroTtsService> logger,
    IWebHostEnvironment env,
    IConfiguration configuration) : IKokoroTtsService, IDisposable
{
    public const string DefaultVoice = "af_heart";
    public const string DefaultFormat = "opus";
    public const string WavFormat = "wav";
    public const int AudioSampleRate = 24000;
    public const short AudioChannels = 1;
    public const short AudioBitsPerSample = 16;
    public const int OpusBitrate = 32000;
    public const float MinSpeed = 0.5f;
    public const float MaxSpeed = 2.0f;

    private const int MaxLogSnippetLength = 60;

    private KokoroWavSynthesizer? _synthesizer;
    private KokoroVoice? _voice;

    private readonly SemaphoreSlim _initLock = new(1, 1);
    private readonly SemaphoreSlim _synthesisLock = new(1, 1);

    public async Task<byte[]> SynthesizeSpeechAsync(
        string text,
        float speed = 1.0f,
        string format = DefaultFormat,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(text))
        {
            throw new ArgumentException("Văn bản không được để trống.", nameof(text));
        }

        var (synthesizer, voice) = await GetOrCreateEngineAsync(cancellationToken);
        float normalizedSpeed = Math.Clamp(speed, MinSpeed, MaxSpeed);

        byte[] pcmBytes = await SynthesizePcmAsync(synthesizer, voice, text, normalizedSpeed, cancellationToken);

        if (string.Equals(format, WavFormat, StringComparison.OrdinalIgnoreCase))
        {
            return ConvertPcmToWav(pcmBytes);
        }

        return OpusAudioHelper.ConvertPcmToOpusOgg(
            pcmBytes,
            sampleRate: AudioSampleRate,
            channels: AudioChannels,
            bitrate: OpusBitrate);
    }

    public void Dispose()
    {
        _initLock.Dispose();
        _synthesisLock.Dispose();

        if (_synthesizer is IDisposable disposableSynthesizer)
        {
            disposableSynthesizer.Dispose();
        }

        GC.SuppressFinalize(this);
    }

    private async Task<byte[]> SynthesizePcmAsync(
        KokoroWavSynthesizer synthesizer,
        KokoroVoice voice,
        string text,
        float speed,
        CancellationToken cancellationToken)
    {
        await _synthesisLock.WaitAsync(cancellationToken);
        try
        {
            logger.LogInformation(
                "Synthesizing speech (speed: {Speed}) for: \"{Text}\"",
                speed,
                text.Length > MaxLogSnippetLength ? text[..MaxLogSnippetLength] + "..." : text);

            var config = new KokoroTTSPipelineConfig { Speed = speed };
            return await synthesizer.SynthesizeAsync(text, voice, config);
        }
        finally
        {
            _synthesisLock.Release();
        }
    }

    private async Task<(KokoroWavSynthesizer Synthesizer, KokoroVoice Voice)> GetOrCreateEngineAsync(CancellationToken cancellationToken)
    {
        if (_synthesizer != null && _voice != null)
        {
            return (_synthesizer, _voice);
        }

        await _initLock.WaitAsync(cancellationToken);
        try
        {
            if (_synthesizer == null)
            {
                logger.LogInformation("Initializing Kokoro TTS synthesizer...");

                string modelPath = ResolveModelPath();
                var options = CreateCpuSessionOptions();

                logger.LogInformation("Loading Kokoro ONNX model from: {Path}", modelPath);
                _synthesizer = await Task.Run(() => new KokoroWavSynthesizer(modelPath, options), cancellationToken);
            }

            if (_voice == null)
            {
                logger.LogInformation("Loading default voice: {Voice}", DefaultVoice);
                _voice = await Task.Run(() => KokoroVoiceManager.GetVoice(DefaultVoice), cancellationToken);
            }

            return (_synthesizer, _voice);
        }
        finally
        {
            _initLock.Release();
        }
    }

    private string ResolveModelPath()
    {
        var configuredPath = configuration["KokoroSettings:ModelPath"]?.Trim();
        string[] candidatePaths =
        [
            .. (!string.IsNullOrWhiteSpace(configuredPath) ? [configuredPath] : Array.Empty<string>()),
            Path.Combine(AppContext.BaseDirectory, "kokoro.onnx"),
            Path.Combine(env.ContentRootPath, "kokoro.onnx"),
            "kokoro.onnx"
        ];

        string? foundPath = candidatePaths.FirstOrDefault(File.Exists);
        if (foundPath != null)
        {
            return foundPath;
        }

        string fallbackPath = Path.Combine(AppContext.BaseDirectory, "kokoro.onnx");
        logger.LogWarning("Kokoro ONNX model file not found in candidates, defaulting to: {Path}", fallbackPath);
        return fallbackPath;
    }

    private OnnxSessionOptions CreateCpuSessionOptions()
    {
        int threadCount = Math.Max(1, Environment.ProcessorCount / 2);
        return new OnnxSessionOptions
        {
            GraphOptimizationLevel = GraphOptimizationLevel.ORT_ENABLE_ALL,
            IntraOpNumThreads = threadCount,
            ExecutionMode = ExecutionMode.ORT_SEQUENTIAL
        };
    }

    private static byte[] ConvertPcmToWav(
        byte[] pcmBytes,
        int sampleRate = AudioSampleRate,
        short channels = AudioChannels,
        short bitsPerSample = AudioBitsPerSample)
    {
        using var memoryStream = new MemoryStream();
        using (var writer = new WaveFileWriter(memoryStream, new WaveFormat(sampleRate, bitsPerSample, channels)))
        {
            writer.Write(pcmBytes, 0, pcmBytes.Length);
        }

        return memoryStream.ToArray();
    }
}
