using System.ComponentModel.DataAnnotations;

namespace PracticeEnglish.Api.DTOs.Decks;

public class RecordStudyRatingDto : IValidatableObject
{
    [Required(ErrorMessage = "Mã từ vựng không được để trống.")]
    public Guid VocabularyId { get; set; }

    [Range(1, 4, ErrorMessage = "Đánh giá SM-2 phải từ 1 (Again), 2 (Hard), 3 (Good) đến 4 (Easy).")]
    public int Rating { get; set; }

    public Guid? DeckId { get; set; }

    /// <summary>
    /// Độ lệch múi giờ của người dùng so với UTC tính bằng phút (ví dụ: 420 cho UTC+7).
    /// </summary>
    [Range(-720, 840, ErrorMessage = "Độ lệch múi giờ phải nằm trong khoảng -720 đến 840 phút.")]
    public required int TimezoneOffsetMinutes { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (VocabularyId == Guid.Empty)
        {
            yield return new ValidationResult("Mã từ vựng không hợp lệ.", [nameof(VocabularyId)]);
        }
    }
}

