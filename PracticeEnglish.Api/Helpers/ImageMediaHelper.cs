namespace PracticeEnglish.Api.Helpers;

public static class ImageMediaHelper
{
    /// <summary>
    /// Xác định MimeType từ contentType hoặc phần mở rộng của URL/tên tệp.
    /// Mặc định trả về "image/jpeg" nếu không nhận diện được.
    /// </summary>
    public static string ResolveMimeType(string? contentType, string? fallbackUrlOrFileName = null)
    {
        if (!string.IsNullOrWhiteSpace(contentType) 
            && contentType.StartsWith("image/", StringComparison.OrdinalIgnoreCase)
            && !contentType.Equals("image/svg+xml", StringComparison.OrdinalIgnoreCase))
        {
            return contentType;
        }

        if (string.IsNullOrWhiteSpace(fallbackUrlOrFileName))
        {
            return "image/jpeg";
        }

        var cleanPath = fallbackUrlOrFileName.Split('?')[0];
        var extension = Path.GetExtension(cleanPath).ToLowerInvariant();

        return extension switch
        {
            ".png" => "image/png",
            ".webp" => "image/webp",
            ".gif" => "image/gif",
            ".bmp" => "image/bmp",
            _ => "image/jpeg"
        };
    }

    /// <summary>
    /// Lấy MimeType từ HttpResponseMessage, nếu rỗng thì suy luận từ fallbackUrl.
    /// </summary>
    public static string ResolveMimeType(this HttpResponseMessage responseMessage, string? fallbackUrl = null)
    {
        var mediaType = responseMessage.Content.Headers.ContentType?.MediaType;
        return ResolveMimeType(mediaType, fallbackUrl);
    }
}
