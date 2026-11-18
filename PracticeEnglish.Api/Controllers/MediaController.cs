using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using PracticeEnglish.Api.Authorization;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Media;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

public class MediaController(IStorageService storageService) : BaseApiController
{
    [HasPermission(AppPermissions.Media.Upload)]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    [HttpPost("presign")]
    public ActionResult<ApiResponse<PresignedUploadResponseDto>> GetPresignedUrl(
        [FromBody] PresignedUploadRequestDto request)
    {
        if (string.IsNullOrWhiteSpace(request.FileName))
        {
            throw new AppException("Tên tệp không được để trống.", System.Net.HttpStatusCode.BadRequest);
        }

        var folder = string.IsNullOrWhiteSpace(request.Folder) ? "general" : request.Folder;
        var result = storageService.GetPresignedUploadUrl(request.FileName, folder, request.ContentType);

        var response = new PresignedUploadResponseDto
        {
            UploadUrl = result.UploadUrl,
            PublicUrl = result.PublicUrl
        };

        return Ok(ApiResponse<PresignedUploadResponseDto>.SuccessResult(response, "Khởi tạo URL tải lên thành công."));
    }

    [HasPermission(AppPermissions.Media.Upload)]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    [HttpPost("upload")]
    [Consumes("multipart/form-data")]
    public async Task<ActionResult<ApiResponse<UploadMediaResponseDto>>> UploadMedia(
        [FromForm] IFormFile file,
        [FromQuery] string folder = "general",
        CancellationToken cancellationToken = default)
    {
        var url = await storageService.UploadAsync(file, folder, cancellationToken);
        var result = new UploadMediaResponseDto
        {
            Url = url,
            SecureUrl = url
        };

        return Ok(ApiResponse<UploadMediaResponseDto>.SuccessResult(result, "Tải tệp lên thành công."));
    }

    [HasPermission(AppPermissions.Media.Delete)]
    [EnableRateLimiting(RateLimitPolicies.WriteMutation)]
    [HttpDelete]
    public async Task<ActionResult<ApiResponse<object?>>> DeleteMedia([FromBody] DeleteMediaRequestDto request, CancellationToken cancellationToken)
    {
        await storageService.DeleteAsync(request.ImageUrl, cancellationToken);
        return Ok(ApiResponse<object?>.SuccessResult(null, "Xóa tệp thành công."));
    }
}
