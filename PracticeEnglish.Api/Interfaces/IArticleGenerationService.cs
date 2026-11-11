using PracticeEnglish.Api.DTOs.Articles;

namespace PracticeEnglish.Api.Interfaces;

public interface IArticleGenerationService
{
    Task<GeneratedArticleResultDto> GenerateArticleAsync(
        GenerateArticleAiRequestDto request,
        CancellationToken cancellationToken = default);
}

