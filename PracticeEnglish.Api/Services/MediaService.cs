using CloudinaryDotNet;
using PracticeEnglish.Api.DTOs.Media;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class MediaService : IMediaService
{
    private readonly Cloudinary _cloudinary;
    private readonly string _cloudName;
    private readonly string _apiKey;

    public MediaService(IConfiguration config)
    {
        _cloudName = config["Cloudinary:CloudName"] ?? string.Empty;
        _apiKey = config["Cloudinary:ApiKey"] ?? string.Empty;
        var apiSecret = config["Cloudinary:ApiSecret"] ?? string.Empty;

        var account = new Account(_cloudName, _apiKey, apiSecret);
        _cloudinary = new Cloudinary(account);
    }

    public SignUploadResponseDto GenerateSignature(SignUploadRequestDto request)
    {
        if (string.IsNullOrWhiteSpace(_cloudName) || string.IsNullOrWhiteSpace(_apiKey))
        {
            throw new AppException("Chưa cấu hình Cloudinary. Vui lòng cấu hình CloudName, ApiKey và ApiSecret trong appsettings.json.");
        }

        var timestamp = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
        
        var sanitizedFolder = string.IsNullOrWhiteSpace(request.Folder) ? "general" : request.Folder.Trim().Trim('/');
        var targetFolder = $"practice-english/{sanitizedFolder}";

        var parametersToSign = new SortedDictionary<string, object>
        {
            { "folder", targetFolder },
            { "timestamp", timestamp }
        };

        var signature = _cloudinary.Api.SignParameters(parametersToSign);

        return new SignUploadResponseDto
        {
            Signature = signature,
            Timestamp = timestamp,
            ApiKey = _apiKey,
            CloudName = _cloudName,
            Folder = targetFolder,
            ResourceType = string.IsNullOrWhiteSpace(request.ResourceType) ? "image" : request.ResourceType.ToLowerInvariant()
        };
    }

    public async Task DeleteByUrlAsync(string imageUrl)
    {
        if (string.IsNullOrWhiteSpace(imageUrl))
        {
            throw new AppException("Đường dẫn tệp không được để trống.");
        }

        if (string.IsNullOrWhiteSpace(_cloudName) || string.IsNullOrWhiteSpace(_apiKey))
        {
            throw new AppException("Chưa cấu hình Cloudinary.");
        }

        var expectedPrefix = $"https://res.cloudinary.com/{_cloudName}/";
        if (!imageUrl.StartsWith(expectedPrefix, StringComparison.OrdinalIgnoreCase))
        {
            throw new AppException("Tệp không thuộc hệ thống lưu trữ Cloudinary của ứng dụng.");
        }

        var remainingPath = imageUrl.Substring(expectedPrefix.Length);
        var segments = remainingPath.Split('/', StringSplitOptions.RemoveEmptyEntries);

        if (segments.Length < 3)
        {
            throw new AppException("Định dạng đường dẫn Cloudinary không hợp lệ.");
        }

        var resourceTypeStr = segments[0].ToLowerInvariant();
        var resourceType = resourceTypeStr switch
        {
            "video" => CloudinaryDotNet.Actions.ResourceType.Video,
            "raw" => CloudinaryDotNet.Actions.ResourceType.Raw,
            _ => CloudinaryDotNet.Actions.ResourceType.Image
        };

        var uploadIndex = Array.FindIndex(segments, s => s.Equals("upload", StringComparison.OrdinalIgnoreCase));
        if (uploadIndex == -1 || uploadIndex >= segments.Length - 1)
        {
            throw new AppException("Không tìm thấy phân đoạn upload trong URL.");
        }

        var publicIdSegmentsStartIndex = uploadIndex + 1;
        if (publicIdSegmentsStartIndex < segments.Length &&
            System.Text.RegularExpressions.Regex.IsMatch(segments[publicIdSegmentsStartIndex], @"^v\d+$"))
        {
            publicIdSegmentsStartIndex++;
        }

        if (publicIdSegmentsStartIndex >= segments.Length)
        {
            throw new AppException("Không thể xác định PublicId từ URL.");
        }

        var publicIdWithExt = string.Join("/", segments.Skip(publicIdSegmentsStartIndex));

        string publicId;
        if (resourceType == CloudinaryDotNet.Actions.ResourceType.Raw)
        {
            publicId = publicIdWithExt;
        }
        else
        {
            var lastDotIndex = publicIdWithExt.LastIndexOf('.');
            publicId = lastDotIndex > 0 ? publicIdWithExt.Substring(0, lastDotIndex) : publicIdWithExt;
        }

        var deletionParams = new CloudinaryDotNet.Actions.DeletionParams(publicId)
        {
            ResourceType = resourceType
        };

        var destroyResult = await _cloudinary.DestroyAsync(deletionParams);

        if (destroyResult.Result != "ok" && destroyResult.Result != "not found")
        {
            throw new AppException($"Xóa tệp trên Cloudinary thất bại: {destroyResult.Error?.Message ?? destroyResult.Result}");
        }
    }
}
