using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;

namespace PracticeEnglish.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public abstract class BaseApiController : ControllerBase
{
    protected string? CurrentUserId => User.FindFirstValue(ClaimTypes.NameIdentifier);
    protected string? CurrentUserEmail => User.FindFirstValue(ClaimTypes.Email);
    protected Guid? CurrentSessionId =>
        Guid.TryParse(User.FindFirstValue(JwtRegisteredClaimNames.Sid), out var sid)
            ? sid
            : null;
}