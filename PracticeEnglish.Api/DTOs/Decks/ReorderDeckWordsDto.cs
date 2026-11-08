using System.ComponentModel.DataAnnotations;

namespace PracticeEnglish.Api.DTOs.Decks;

public class DeckWordOrderItem
{
    [Required]
    public Guid VocabularyId { get; set; }

    [Range(0, 100000, ErrorMessage = "Thứ tự sắp xếp phải lớn hơn hoặc bằng 0.")]
    public int OrderIndex { get; set; }
}

public class ReorderDeckWordsDto : IValidatableObject
{
    [Required(ErrorMessage = "Danh sách thứ tự từ vựng không được để trống.")]
    public List<DeckWordOrderItem> Items { get; set; } = [];

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (Items == null || Items.Count == 0)
        {
            yield return new ValidationResult("Danh sách thứ tự sắp xếp không được để trống.", [nameof(Items)]);
            yield break;
        }

        var emptyIds = Items.Any(i => i.VocabularyId == Guid.Empty);
        if (emptyIds)
        {
            yield return new ValidationResult("Mã từ vựng không được rỗng.", [nameof(Items)]);
        }

        var distinctCount = Items.Select(i => i.VocabularyId).Distinct().Count();
        if (distinctCount != Items.Count)
        {
            yield return new ValidationResult("Danh sách sắp xếp chứa từ vựng bị trùng lặp.", [nameof(Items)]);
        }
    }
}

