using System.ComponentModel.DataAnnotations;

namespace PracticeEnglish.Api.DTOs.Decks;

public class RecordStudyRatingDto : IValidatableObject
{
    [Required(ErrorMessage = "Mã từ vựng không được để trống.")]
    public Guid VocabularyId { get; set; }

    [Range(1, 4, ErrorMessage = "Đánh giá SM-2 phải từ 1 (Again), 2 (Hard), 3 (Good) đến 4 (Easy).")]
    public int Rating { get; set; }

    public Guid? DeckId { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (VocabularyId == Guid.Empty)
        {
            yield return new ValidationResult("Mã từ vựng không hợp lệ.", [nameof(VocabularyId)]);
        }
    }
}

