using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Media;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

[Authorize(Roles = AppRoles.Admin)]
public class MediaController(IMediaService mediaService) : BaseApiController
{

    [HttpPost("sign")]
    public ActionResult<ApiResponse<SignUploadResponseDto>> SignUpload([FromBody] SignUploadRequestDto request)
    {
        var result = mediaService.GenerateSignature(request);
        return Ok(ApiResponse<SignUploadResponseDto>.SuccessResult(result, "Tạo chữ ký tải lên thành công."));
    }

    [HttpDelete]
    public async Task<ActionResult<ApiResponse<object?>>> DeleteMedia([FromBody] DeleteMediaRequestDto request)
    {
        await mediaService.DeleteByUrlAsync(request.ImageUrl);
        return Ok(ApiResponse<object?>.SuccessResult(null, "Xóa tệp thành công."));
    }
}
