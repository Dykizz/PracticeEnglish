namespace PracticeEnglish.Api.DTOs.Media;

public class SignUploadRequestDto
{
    public string ResourceType { get; set; } = "image";
    public string Folder { get; set; } = "general";
}
