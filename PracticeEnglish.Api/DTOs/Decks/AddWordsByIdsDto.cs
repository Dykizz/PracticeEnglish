using System.ComponentModel.DataAnnotations;

namespace PracticeEnglish.Api.DTOs.Decks;

public class AddWordsByIdsDto
{
    [Required(ErrorMessage = "Danh sách ID từ vựng không được để trống.")]
    [MinLength(1, ErrorMessage = "Cần cung cấp ít nhất một từ vựng để thêm vào bộ thẻ.")]
    public List<Guid> VocabularyIds { get; set; } = [];
}
