using System.Threading.Channels;
using PracticeEnglish.Api.DTOs.AudioJobs;

namespace PracticeEnglish.Api.Services.Background;

public class AudioGenerationQueue
{
    private readonly Channel<AudioJobRequest> _queue = Channel.CreateUnbounded<AudioJobRequest>(new UnboundedChannelOptions
    {
        SingleReader = true,
        SingleWriter = false
    });

    public async ValueTask EnqueueAsync(AudioJobRequest request, CancellationToken cancellationToken = default)
    {
        await _queue.Writer.WriteAsync(request, cancellationToken);
    }

    public async ValueTask<AudioJobRequest> DequeueAsync(CancellationToken cancellationToken = default)
    {
        return await _queue.Reader.ReadAsync(cancellationToken);
    }
}

