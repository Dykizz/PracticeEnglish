using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Authorization;

public sealed class PermissionAuthorizationHandler(IUserSecurityCacheService securityCache)
    : AuthorizationHandler<PermissionRequirement>
{
    public const string AccountLockedCode = "ACCOUNT_LOCKED";
    public const string PermissionDeniedCode = "PERMISSION_DENIED";

    protected override async Task HandleRequirementAsync(
        AuthorizationHandlerContext context,
        PermissionRequirement requirement)
    {
        var userId = context.User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
            return;

        var snapshot = await securityCache.GetUserSecurityAsync(userId);
        if (snapshot is null || !snapshot.IsActive)
        {
            var reason = snapshot?.GetLockedMessage() ?? "Tài khoản của bạn đã bị khóa.";
            context.Fail(new AuthorizationFailureReason(this, $"{AccountLockedCode}:{reason}"));
            return;
        }

        if (snapshot.HasPermission(requirement.Permission))
        {
            context.Succeed(requirement);
            return;
        }

        context.Fail(new AuthorizationFailureReason(
            this,
            $"{PermissionDeniedCode}:Bạn không có quyền '{requirement.Permission}' để thực hiện thao tác này."));
    }
}
