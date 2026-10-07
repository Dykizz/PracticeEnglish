using Microsoft.SemanticKernel;
using PracticeEnglish.Api.DTOs.Pictures;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class PictureGenerationService(
    IAiEvaluationEngine aiEngine,
    IHttpClientFactory httpClientFactory,
    ILogger<PictureGenerationService> logger) : IPictureGenerationService
{
    public async Task<GeneratedPictureSentenceResultDto> GenerateSentenceAsync(
        GeneratePictureSentenceRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var hasFirstWord = !string.IsNullOrWhiteSpace(request.FirstWord);
        var hasSecondWord = !string.IsNullOrWhiteSpace(request.SecondWord);

        var keywordRequirement = (hasFirstWord, hasSecondWord) switch
        {
            (true, true) =>
                $"Người dùng đã chỉ định 2 từ khóa bắt buộc: Từ 1 = \"{request.FirstWord!.Trim()}\", Từ 2 = \"{request.SecondWord!.Trim()}\". BẮT BUỘC giữ nguyên 2 từ khóa này trong kết quả và tất cả các câu trả lời mẫu phải kết hợp đúng 2 từ khóa này.",
            (true, false) =>
                $"Người dùng đã chỉ định Từ khóa 1: \"{request.FirstWord!.Trim()}\". Giữ nguyên Từ khóa 1 này, và hãy tự động đề xuất Từ khóa 2 phù hợp nhất với hành động hoặc đối tượng trong bức tranh. Các câu mẫu phải kết hợp cả 2 từ khóa.",
            (false, true) =>
                $"Người dùng đã chỉ định Từ khóa 2: \"{request.SecondWord!.Trim()}\". Giữ nguyên Từ khóa 2 này, và hãy tự động đề xuất Từ khóa 1 phù hợp nhất với bức tranh. Các câu mẫu phải kết hợp cả 2 từ khóa.",
            _ =>
                "Người dùng chưa cung cấp từ khóa. Hãy phân tích bức tranh và tự động đề xuất 2 từ khóa cốt lõi (1 danh từ/đại từ hoặc 1 động từ miêu tả hành động/bối cảnh chính) theo chuẩn đề thi TOEIC Writing Part 1."
        };

        var systemMessage =
            "Bạn là chuyên gia khảo thí và biên soạn học liệu đề thi TOEIC Writing Part 1 (Write a Sentence Based on a Picture) chuẩn ETS. " +
            "Nhiệm vụ của bạn là quan sát bức tranh được cung cấp, nhận diện hành động, chủ thể, bối cảnh chính và biên soạn dữ liệu câu hỏi hoàn chỉnh chuẩn kỳ thi.";

        var userPrompt = $$"""
            Hãy quan sát kỹ bức ảnh và biên soạn dữ liệu câu hỏi luyện viết TOEIC Writing Part 1 theo yêu cầu:
            {{keywordRequirement}}
            """;

        logger.LogInformation(
            "Bắt đầu yêu cầu AI sinh câu hỏi tranh TOEIC cho ảnh '{ImageUrl}' với từ khóa: '{FirstWord}' & '{SecondWord}'",
            request.ImageUrl,
            request.FirstWord ?? "(tự động)",
            request.SecondWord ?? "(tự động)");

        ImageContent imageContent;
        try
        {
            var httpClient = httpClientFactory.CreateClient();
            using var responseMessage = await httpClient.GetAsync(request.ImageUrl.Trim(), cancellationToken);
            responseMessage.EnsureSuccessStatusCode();

            var mimeType = responseMessage.Content.Headers.ContentType?.MediaType;
            if (string.IsNullOrWhiteSpace(mimeType))
            {
                var cleanUrl = request.ImageUrl.Split('?')[0];
                var extension = Path.GetExtension(cleanUrl).ToLowerInvariant();
                mimeType = extension switch
                {
                    ".png" => "image/png",
                    ".webp" => "image/webp",
                    ".gif" => "image/gif",
                    ".bmp" => "image/bmp",
                    _ => "image/jpeg"
                };
            }

            var imageBytes = await responseMessage.Content.ReadAsByteArrayAsync(cancellationToken);
            imageContent = new ImageContent(new ReadOnlyMemory<byte>(imageBytes), mimeType);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Không thể tải dữ liệu ảnh từ URL '{ImageUrl}'", request.ImageUrl);
            throw new InvalidOperationException($"Không thể tải hình ảnh từ URL: {request.ImageUrl}. Vui lòng kiểm tra lại đường dẫn ảnh.", ex);
        }

        var result = await aiEngine.EvaluateWithMediaAsync<GeneratedPictureSentenceResultDto>(
            systemMessage,
            userPrompt,
            [imageContent],
            temperature: 0.35f,
            cancellationToken: cancellationToken);

        if (result == null || string.IsNullOrWhiteSpace(result.ContextDescription))
        {
            throw new InvalidOperationException("AI không thể phân tích hình ảnh hoặc tạo nội dung theo yêu cầu. Vui lòng thử lại.");
        }

        if (hasFirstWord)
        {
            result.FirstWord = request.FirstWord!.Trim();
        }

        if (hasSecondWord)
        {
            result.SecondWord = request.SecondWord!.Trim();
        }

        return result;
    }
}
