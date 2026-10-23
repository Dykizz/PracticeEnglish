namespace PracticeEnglish.Api.DTOs.Media;

public class PresignedUploadRequestDto
{
    public string FileName { get; set; } = string.Empty;
    public string Folder { get; set; } = "general";
    public string? ContentType { get; set; }
}
