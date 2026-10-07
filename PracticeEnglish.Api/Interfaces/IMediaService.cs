using PracticeEnglish.Api.DTOs.Media;

namespace PracticeEnglish.Api.Interfaces;

public interface IMediaService
{
    SignUploadResponseDto GenerateSignature(SignUploadRequestDto request);
    Task DeleteByUrlAsync(string imageUrl);
}
