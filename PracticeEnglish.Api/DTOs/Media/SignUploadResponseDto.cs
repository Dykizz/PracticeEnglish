namespace PracticeEnglish.Api.DTOs.Media;

public class SignUploadResponseDto
{
    public string Signature { get; set; } = string.Empty;
    public long Timestamp { get; set; }
    public string ApiKey { get; set; } = string.Empty;
    public string CloudName { get; set; } = string.Empty;
    public string Folder { get; set; } = string.Empty;
    public string ResourceType { get; set; } = "image";
}
