using System.ComponentModel.DataAnnotations;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Decks;

public class UpdateWordProgressStateDto
{
    [Required(ErrorMessage = "Trạng thái học (State) không được để trống.")]
    public SrsState State { get; set; } = SrsState.New;
}

