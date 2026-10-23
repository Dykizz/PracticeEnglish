namespace PracticeEnglish.Api.DTOs.Media;

public class PresignedUploadResponseDto
{
    public string UploadUrl { get; set; } = string.Empty;
    public string PublicUrl { get; set; } = string.Empty;
}
