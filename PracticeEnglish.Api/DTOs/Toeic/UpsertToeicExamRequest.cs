using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Toeic;

public partial class UpsertToeicExamRequest : IValidatableObject
{
    private static readonly Regex GraphicQuestionRegex = MyGraphicQuestionRegex();

    [Required(ErrorMessage = "Slug đề thi không được để trống.")]
    [MaxLength(150, ErrorMessage = "Slug đề thi không vượt quá 150 ký tự.")]
    public string Slug { get; set; } = string.Empty;

    [Required(ErrorMessage = "Tiêu đề đề thi không được để trống.")]
    [MaxLength(255, ErrorMessage = "Tiêu đề đề thi không vượt quá 255 ký tự.")]
    public string Title { get; set; } = string.Empty;

    [MaxLength(1000, ErrorMessage = "Mô tả đề thi không vượt quá 1000 ký tự.")]
    public string Description { get; set; } = string.Empty;

    public ToeicExamSource Source { get; set; } = ToeicExamSource.ETS;

    [Range(2000, 2100, ErrorMessage = "Năm phát hành phải nằm trong khoảng 2000-2100.")]
    public int Year { get; set; } = DateTime.UtcNow.Year;

    [Range(1, 300, ErrorMessage = "Thời lượng làm bài phải từ 1 đến 300 phút.")]
    public int DurationMinutes { get; set; } = 120;

    public string? AudioUrl { get; set; }
    public List<int>? AvailableParts { get; set; }
    public bool IsPublished { get; set; } = true;

    [MinLength(1, ErrorMessage = "Đề thi phải có ít nhất 1 nhóm câu hỏi.")]
    public List<UpsertToeicGroupDto> Groups { get; set; } = [];

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        var seenGroupCodes = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var seenQuestionNumbers = new HashSet<int>();

        foreach (var group in Groups)
        {
            if (!string.IsNullOrWhiteSpace(group.GroupCode) && !seenGroupCodes.Add(group.GroupCode.Trim()))
            {
                yield return new ValidationResult(
                    $"Mã nhóm câu hỏi '{group.GroupCode}' bị trùng lặp.",
                    [nameof(Groups)]);
            }

            foreach (var question in group.Questions)
            {
                if (!seenQuestionNumbers.Add(question.QuestionNumber))
                {
                    yield return new ValidationResult(
                        $"Số thứ tự câu {question.QuestionNumber} bị trùng lặp.",
                        [nameof(Groups)]);
                }
            }
        }

        if (!IsPublished) yield break;

        foreach (var group in Groups)
        {
            if (group.Questions.Count == 0)
            {
                yield return new ValidationResult(
                    $"Part {group.PartNumber} (Nhóm {group.OrderIndex}): chưa có câu hỏi nào.",
                    [nameof(Groups)]);
                continue;
            }

            foreach (var materialError in ValidateGroupMaterials(group))
            {
                yield return new ValidationResult(materialError, [nameof(Groups)]);
            }

            var requiresPromptEn = group.PartNumber is 3 or 4 or 5 or 7;
            var minOptions = group.PartNumber == 2 ? 3 : 4;

            foreach (var question in group.Questions)
            {
                if (group.PartNumber == 2 && question.CorrectChoice == ToeicOptionChoice.D)
                {
                    yield return new ValidationResult(
                        $"Câu {question.QuestionNumber} (Part 2): chỉ chấp nhận đáp án A, B hoặc C.",
                        [nameof(Groups)]);
                }

                if (question.Options.Count < minOptions)
                {
                    yield return new ValidationResult(
                        $"Câu {question.QuestionNumber} (Part {group.PartNumber}): cần ít nhất {minOptions} lựa chọn.",
                        [nameof(Groups)]);
                }

                if (requiresPromptEn && string.IsNullOrWhiteSpace(question.PromptEn))
                {
                    yield return new ValidationResult(
                        $"Câu {question.QuestionNumber} (Part {group.PartNumber}): chưa có nội dung câu hỏi.",
                        [nameof(Groups)]);
                }
            }
        }
    }

    private static IEnumerable<string> ValidateGroupMaterials(UpsertToeicGroupDto group)
    {
        var hasAudio = !string.IsNullOrWhiteSpace(group.AudioUrl);
        var hasImage = !string.IsNullOrWhiteSpace(group.ImageUrl);

        switch (group.PartNumber)
        {
            case 1:
                if (!hasImage) yield return $"Part 1 (Nhóm {group.OrderIndex}): thiếu ảnh.";
                if (!hasAudio) yield return $"Part 1 (Nhóm {group.OrderIndex}): thiếu audio.";
                break;

            case 2:
                if (!hasAudio) yield return $"Part 2 (Nhóm {group.OrderIndex}): thiếu audio.";
                break;

            case 3:
            case 4:
                if (!hasAudio) yield return $"Part {group.PartNumber} (Nhóm {group.OrderIndex}): thiếu audio.";
                var needsGraphic = !string.IsNullOrWhiteSpace(group.ImageAlt) ||
                    group.Questions.Any(q => GraphicQuestionRegex.IsMatch(q.PromptEn));
                var hasGraphic = hasImage || group.Passages.Any(p => !string.IsNullOrWhiteSpace(p.ImageUrl));
                if (needsGraphic && !hasGraphic)
                {
                    yield return $"Part {group.PartNumber} (Nhóm {group.OrderIndex}): thiếu ảnh minh họa (graphic).";
                }
                break;

            case 6:
            case 7:
                var hasPassage = hasImage ||
                    !string.IsNullOrWhiteSpace(group.PassageText) ||
                    group.Passages.Any(p =>
                        !string.IsNullOrWhiteSpace(p.HtmlContent) ||
                        !string.IsNullOrWhiteSpace(p.Content) ||
                        !string.IsNullOrWhiteSpace(p.ImageUrl));
                if (!hasPassage)
                {
                    yield return $"Part {group.PartNumber} (Nhóm {group.OrderIndex}): thiếu đoạn văn / tài liệu.";
                }
                break;
        }
    }

    [GeneratedRegex(
        @"\b(look at the graphic|chart|table|map|schedule|graph|diagram|sign|coupon|receipt|menu|form|list|directory|floor plan|itinerary|timeline)\b",
        RegexOptions.IgnoreCase)]
    private static partial Regex MyGraphicQuestionRegex();
}

public class UpsertToeicGroupDto
{
    [Required(ErrorMessage = "Mã nhóm câu hỏi không được để trống.")]
    public string GroupCode { get; set; } = string.Empty;

    [Range(1, 7, ErrorMessage = "PartNumber phải từ 1 đến 7.")]
    public int PartNumber { get; set; }

    public int OrderIndex { get; set; }
    public string? Title { get; set; }
    public string? Instructions { get; set; }
    public string? AudioUrl { get; set; }
    public string? ImageUrl { get; set; }
    public string? ImageAlt { get; set; }
    public string? PassageText { get; set; }
    public List<ToeicPassageData> Passages { get; set; } = [];
    public List<ToeicTranscriptSentenceDto> TranscriptSentences { get; set; } = [];
    public List<ToeicEvidenceRegionData> EvidenceRegions { get; set; } = [];
    public List<ToeicVocabularyData> TargetVocabularies { get; set; } = [];
    public List<UpsertToeicQuestionDto> Questions { get; set; } = [];
}

public class UpsertToeicQuestionDto
{
    [Range(1, 200, ErrorMessage = "Số thứ tự câu hỏi phải từ 1 đến 200.")]
    public int QuestionNumber { get; set; }

    public string PromptEn { get; set; } = string.Empty;
    public string? PromptVi { get; set; }
    public ToeicOptionChoice CorrectChoice { get; set; }
    public List<string> EvidenceSentenceIds { get; set; } = [];

    [MinLength(3, ErrorMessage = "Mỗi câu hỏi phải có ít nhất 3 lựa chọn.")]
    public List<ToeicQuestionOptionData> Options { get; set; } = [];

    public ToeicExplanationData Explanation { get; set; } = new();
    public List<ToeicVocabularyData> TargetVocabularies { get; set; } = [];
}
