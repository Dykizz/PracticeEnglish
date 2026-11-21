using Amazon.S3;
using Amazon.S3.Model;
using Microsoft.Extensions.Options;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Helpers;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class R2StorageService(
    IAmazonS3 s3Client,
    IOptions<R2Settings> options,
    ILogger<R2StorageService> logger) : IStorageService
{
    private readonly R2Settings _settings = options.Value;

    public async Task<string> UploadAsync(
        IFormFile file,
        string folder = "general",
        CancellationToken cancellationToken = default)
    {
        if (file == null || file.Length == 0)
        {
            throw new AppException("Tệp không được để trống.", System.Net.HttpStatusCode.BadRequest);
        }

        var key = BuildKey(folder, Path.GetExtension(file.FileName));
        var contentType = string.IsNullOrWhiteSpace(file.ContentType) ? "application/octet-stream" : file.ContentType;

        await using var stream = file.OpenReadStream();
        await PutObjectAsync(stream, key, contentType, cancellationToken);

        return FormatPublicUrl(key);
    }

    public async Task<string> UploadAsync(
        byte[] bytes,
        string fileName,
        string contentType,
        string folder = "general",
        CancellationToken cancellationToken = default)
    {
        if (bytes == null || bytes.Length == 0)
        {
            throw new AppException("Dữ liệu tệp không được để trống.", System.Net.HttpStatusCode.BadRequest);
        }

        var key = BuildKey(folder, Path.GetExtension(fileName));

        using var stream = new MemoryStream(bytes);
        await PutObjectAsync(stream, key, contentType, cancellationToken);

        return FormatPublicUrl(key);
    }

    public async Task DeleteAsync(string fileUrl, CancellationToken cancellationToken = default)
    {
        if (!TryExtractKey(fileUrl, out var key)) return;

        try
        {
            await s3Client.DeleteObjectAsync(new DeleteObjectRequest
            {
                BucketName = _settings.BucketName,
                Key = key
            }, cancellationToken);

            logger.LogInformation("Đã xóa tệp thành công trên Cloudflare R2: {Key}", key);
        }
        catch (AmazonS3Exception ex)
        {
            logger.LogError(ex, "Lỗi khi xóa file trên Cloudflare R2: {Key}", key);
            throw new AppException($"Xóa file trên R2 thất bại: {ex.Message}", System.Net.HttpStatusCode.BadGateway);
        }
    }

    public async Task DeleteRangeAsync(IEnumerable<string> fileUrls, CancellationToken cancellationToken = default)
    {
        if (fileUrls == null) return;

        var validKeys = new List<KeyVersion>();
        foreach (var url in fileUrls)
        {
            if (TryExtractKey(url, out var key))
            {
                validKeys.Add(new KeyVersion { Key = key });
            }
        }

        if (validKeys.Count == 0) return;

        try
        {
            // Cloudflare R2 / S3 cho phép xóa tối đa 1.000 objects trong 1 request duy nhất
            foreach (var chunk in validKeys.Chunk(1000))
            {
                var request = new DeleteObjectsRequest
                {
                    BucketName = _settings.BucketName,
                    Objects = chunk.ToList()
                };

                await s3Client.DeleteObjectsAsync(request, cancellationToken);
            }

            logger.LogInformation("Đã xóa hàng loạt {Count} tệp thành công trên Cloudflare R2.", validKeys.Count);
        }
        catch (AmazonS3Exception ex)
        {
            logger.LogError(ex, "Lỗi khi xóa hàng loạt {Count} file trên Cloudflare R2", validKeys.Count);
            throw new AppException($"Xóa hàng loạt file trên R2 thất bại: {ex.Message}", System.Net.HttpStatusCode.BadGateway);
        }
    }

    public PresignedUrlResult GetPresignedUploadUrl(
        string fileName,
        string folder = "general",
        string? contentType = null,
        int expiresInMinutes = 15)
    {
        var key = BuildKey(folder, Path.GetExtension(fileName));

        var request = new GetPreSignedUrlRequest
        {
            BucketName = _settings.BucketName,
            Key = key,
            Verb = HttpVerb.PUT,
            Expires = DateTime.UtcNow.AddMinutes(Math.Max(1, expiresInMinutes))
        };

        var uploadUrl = s3Client.GetPreSignedURL(request);
        return new PresignedUrlResult(uploadUrl, FormatPublicUrl(key));
    }

    private async Task PutObjectAsync(Stream stream, string key, string contentType, CancellationToken cancellationToken)
    {
        try
        {
            await s3Client.PutObjectAsync(new PutObjectRequest
            {
                BucketName = _settings.BucketName,
                Key = key,
                InputStream = stream,
                ContentType = contentType,
                Headers =
                {
                    CacheControl = "public, max-age=31536000, immutable"
                },
                DisablePayloadSigning = true
            }, cancellationToken);
        }
        catch (AmazonS3Exception ex)
        {
            logger.LogError(ex, "Lỗi khi upload file lên Cloudflare R2: {Key}", key);
            throw new AppException($"Tải file lên Cloudflare R2 thất bại: {ex.Message}", System.Net.HttpStatusCode.BadGateway);
        }
    }

    private bool TryExtractKey(string fileUrl, out string key)
    {
        key = string.Empty;
        if (string.IsNullOrWhiteSpace(fileUrl)) return false;

        if (Uri.TryCreate(fileUrl, UriKind.Absolute, out var uri))
        {
            var publicDomain = _settings.PublicCustomDomain.TrimEnd('/');
            var isR2Domain = !string.IsNullOrWhiteSpace(publicDomain) && fileUrl.StartsWith(publicDomain, StringComparison.OrdinalIgnoreCase);
            var isR2Host = uri.Host.EndsWith("r2.dev", StringComparison.OrdinalIgnoreCase) ||
                           uri.Host.EndsWith("r2.cloudflarestorage.com", StringComparison.OrdinalIgnoreCase);

            if (!isR2Domain && !isR2Host)
            {
                logger.LogInformation("Bỏ qua xóa tệp vì không thuộc hệ thống Cloudflare R2: {Url}", fileUrl);
                return false;
            }

            key = uri.AbsolutePath.TrimStart('/');
            return !string.IsNullOrEmpty(key);
        }

        key = fileUrl.Trim().TrimStart('/');
        return !string.IsNullOrEmpty(key);
    }

    private string FormatPublicUrl(string key) =>
        $"{_settings.PublicCustomDomain.TrimEnd('/')}/{key}";

    private static string BuildKey(string folder, string extension)
    {
        var cleanFolder = folder.Trim().Trim('/');
        var uniqueName = $"{Guid.NewGuid():N}{extension.ToLowerInvariant()}";
        return string.IsNullOrEmpty(cleanFolder) ? uniqueName : $"{cleanFolder}/{uniqueName}";
    }
}
