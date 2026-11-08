namespace PracticeEnglish.Api.Interfaces;

public record PresignedUrlResult(string UploadUrl, string PublicUrl);

public interface IStorageService
{
    Task<string> UploadAsync(IFormFile file, string folder = "general", CancellationToken cancellationToken = default);
    Task<string> UploadAsync(byte[] bytes, string fileName, string contentType, string folder = "general", CancellationToken cancellationToken = default);
    Task DeleteAsync(string fileUrl, CancellationToken cancellationToken = default);
    Task DeleteRangeAsync(IEnumerable<string> fileUrls, CancellationToken cancellationToken = default);
    PresignedUrlResult GetPresignedUploadUrl(string fileName, string folder = "general", string? contentType = null, int expiresInMinutes = 15);
}
