using Microsoft.SemanticKernel;
using PracticeEnglish.Api.DTOs.Speaking;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Helpers;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class SpeakingPracticeGenerationService(
    IAiEvaluationEngine aiEngine,
    ILogger<SpeakingPracticeGenerationService> logger) : ISpeakingPracticeGenerationService
{
    private const string SystemMessage =
        "Bạn là chuyên gia khảo thí và giám khảo kỳ thi TOEIC Speaking (ETS) nhiều năm kinh nghiệm. " +
        "Nhiệm vụ của bạn là quan sát kỹ bức ảnh đề thi được cung cấp và biên soạn trọn bộ tài liệu luyện nói chuẩn cấu trúc TOEIC Speaking Part 2 (Describe a Picture) bao gồm: " +
        "1. Thông tin cơ bản & Mẹo chiến thuật làm bài. " +
        "2. Từ khóa Brainstorm trong 45 giây chuẩn bị (Subjects, Objects, Places). " +
        "3. Bài mẫu gồm chính xác 5 câu theo thứ tự cố định: Intro (khái quát), Subject (người chính), Object (đồ vật/người phụ), Background (bối cảnh), Conclusion (cảm nhận) — mỗi câu kèm ngữ âm chi tiết (IPA, nối âm, từ nhấn).";

    private static readonly Dictionary<string, string> SentenceLabelMap = new(StringComparer.OrdinalIgnoreCase)
    {
        ["Intro"] = "1. Khái quát",
        ["Subject"] = "2. Người chính",
        ["Object"] = "3. Người phụ / Đồ vật",
        ["Background"] = "4. Bối cảnh",
        ["Conclusion"] = "5. Cảm nhận"
    };

    public async Task<GeneratedSpeakingPracticeResultDto> GenerateSuggestionAsync(
        GenerateSpeakingPracticeSuggestionRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var imageContent = await LoadImageContentAsync(request.ImageFile, cancellationToken);
        var userPrompt = BuildUserPrompt(request);

        var aiResult = await aiEngine.EvaluateWithMediaAsync<AiGeneratedSpeakingPracticeDto>(
            SystemMessage,
            userPrompt,
            [imageContent],
            temperature: 0.35f,
            cancellationToken: cancellationToken,
            usageContext: new AiUsageContext(null, "Tạo gợi ý luyện nói bằng AI"));

        if (aiResult == null || string.IsNullOrWhiteSpace(aiResult.BasicInfo?.Title))
        {
            throw new AppException("AI không thể phân tích hình ảnh hoặc sinh nội dung gợi ý bài nói TOEIC. Vui lòng thử lại sau giây lát.", System.Net.HttpStatusCode.BadRequest);
        }

        return MapToResult(aiResult);
    }

    private static GeneratedSpeakingPracticeResultDto MapToResult(AiGeneratedSpeakingPracticeDto raw)
    {
        return new GeneratedSpeakingPracticeResultDto
        {
            BasicInfo = raw.BasicInfo ?? new(),
            BrainstormGuide = raw.BrainstormGuide,
            ModelAnswer = new SpeakingModelAnswerResultDto
            {
                Sections = raw.ModelAnswer.Sentences
                    .Select(s => new SpeakingModelSentenceDto
                    {
                        Type = s.Type,
                        Label = SentenceLabelMap.GetValueOrDefault(s.Type, s.Type),
                        English = s.English,
                        Vietnamese = s.Vietnamese,
                        Ipa = s.Ipa,
                        StressedWords = s.StressedWords,
                        PhoneticTags = s.PhoneticTags
                    }).ToList()
            }
        };
    }

    private static string BuildUserPrompt(GenerateSpeakingPracticeSuggestionRequestDto request)
    {
        var contextPrompt = string.IsNullOrWhiteSpace(request.ContextHint)
            ? "Tự động phân tích toàn diện bức ảnh."
            : $"Lưu ý yêu cầu bổ sung từ giáo viên/admin: \"{request.ContextHint.Trim()}\".";

        return $$"""
            Hãy quan sát kỹ bức ảnh đề thi TOEIC Speaking Part 2 và biên soạn dữ liệu đề thi hoàn chỉnh theo định hướng:
            - Yêu cầu bổ sung: {{contextPrompt}}
            - Định hướng bài mẫu: Tập trung tả chi tiết hành động của người chính và đồ vật nổi bật xung quanh chuẩn cấu trúc TOEIC.
            """;
    }

    private async Task<ImageContent> LoadImageContentAsync(
        Microsoft.AspNetCore.Http.IFormFile imageFile,
        CancellationToken cancellationToken)
    {
        try
        {
            logger.LogInformation(
                "Đang đọc trực tiếp file ảnh '{FileName}' ({Length} bytes) để gửi cho AI...",
                imageFile.FileName,
                imageFile.Length);

            var mimeType = ImageMediaHelper.ResolveMimeType(
                imageFile.ContentType,
                imageFile.FileName);

            using var memoryStream = new MemoryStream((int)imageFile.Length);
            await imageFile.CopyToAsync(memoryStream, cancellationToken);

            return new ImageContent(new ReadOnlyMemory<byte>(memoryStream.ToArray()), mimeType);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Không thể đọc tệp ảnh tải lên '{FileName}'", imageFile.FileName);
            throw new InvalidOperationException("Không thể đọc dữ liệu tệp ảnh tải lên. Vui lòng kiểm tra lại định dạng tệp ảnh.", ex);
        }
    }
}
