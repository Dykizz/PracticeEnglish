using System.ComponentModel.DataAnnotations;
using PracticeEnglish.Api.DTOs.Vocabularies;

namespace PracticeEnglish.Api.DTOs.Decks;

public class AddWordsToDeckDto
{
    [Required(ErrorMessage = "Danh sách từ vựng không được để trống.")]
    [MinLength(1, ErrorMessage = "Cần cung cấp ít nhất một từ vựng để thêm vào bộ thẻ.")]
    public List<CreateVocabularyDto> Words { get; set; } = [];
}
