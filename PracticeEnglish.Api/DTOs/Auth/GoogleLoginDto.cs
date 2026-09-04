using System.ComponentModel.DataAnnotations;

namespace PracticeEnglish.Api.DTOs;

public class GoogleLoginDto
{
    [Required(ErrorMessage = "IdToken không được để trống.")]
    public required string IdToken { get; set; }
}