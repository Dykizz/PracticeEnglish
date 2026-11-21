using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Crypto;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

public sealed class CryptoController(ICryptoSessionService cryptoSessionService) : BaseApiController
{
    [HttpPost("handshake")]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResponse<CryptoHandshakeResponse>>> Handshake(
        [FromBody] CryptoHandshakeRequest request,
        CancellationToken ct)
    {
        var result = await cryptoSessionService.CreateSessionAsync(request.ClientPublicKey, ct);
        return Ok(ApiResponse<CryptoHandshakeResponse>.SuccessResult(result, "Thiết lập phiên mã hóa thành công."));
    }
}
