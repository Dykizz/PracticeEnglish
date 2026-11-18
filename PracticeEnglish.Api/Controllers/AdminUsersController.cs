using Microsoft.AspNetCore.Mvc;
using PracticeEnglish.Api.Authorization;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.AdminUsers;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

[Route("api/admin/users")]
public class AdminUsersController(IAdminUserService adminUserService) : BaseApiController
{
    [HttpGet]
    [HasPermission(AppPermissions.Users.View)]
    public async Task<ActionResult<ApiResponse<PagedResult<AdminUserListItemDto>>>> GetUsers(
        [FromQuery] AdminUserQueryDto query,
        CancellationToken cancellationToken)
    {
        var actorId = CurrentUserId ?? throw new UnauthorizedException();
        var result = await adminUserService.GetUsersAsync(actorId, query, cancellationToken);
        return Ok(ApiResponse<PagedResult<AdminUserListItemDto>>.SuccessResult(result));
    }

    [HttpGet("{id}")]
    [HasPermission(AppPermissions.Users.View)]
    public async Task<ActionResult<ApiResponse<AdminUserDetailDto>>> GetUserDetail(
        string id,
        CancellationToken cancellationToken)
    {
        var actorId = CurrentUserId ?? throw new UnauthorizedException();
        var result = await adminUserService.GetUserDetailAsync(actorId, id, cancellationToken);
        return Ok(ApiResponse<AdminUserDetailDto>.SuccessResult(result));
    }

    [HttpPost]
    [HasPermission(AppPermissions.Users.Create)]
    public async Task<ActionResult<ApiResponse<AdminUserDetailDto>>> CreateUser(
        [FromBody] CreateAdminUserDto dto,
        CancellationToken cancellationToken)
    {
        var actorId = CurrentUserId ?? throw new UnauthorizedException();
        var result = await adminUserService.CreateUserAsync(actorId, dto, cancellationToken);
        return StatusCode(201, ApiResponse<AdminUserDetailDto>.SuccessResult(result, "Tạo trước tài khoản thành công."));
    }

    [HttpPatch("{id}")]
    [HasPermission(AppPermissions.Users.Update)]
    public async Task<ActionResult<ApiResponse<AdminUserDetailDto>>> UpdateUser(
        string id,
        [FromBody] UpdateAdminUserDto dto,
        CancellationToken cancellationToken)
    {
        var actorId = CurrentUserId ?? throw new UnauthorizedException();
        var result = await adminUserService.UpdateUserAsync(actorId, id, dto, cancellationToken);
        return Ok(ApiResponse<AdminUserDetailDto>.SuccessResult(result, "Cập nhật thông tin tài khoản thành công."));
    }

    [HttpPut("{id}/roles")]
    [HasPermission(AppPermissions.Users.AssignRole)]
    public async Task<ActionResult<ApiResponse<AdminUserDetailDto>>> AssignRoles(
        string id,
        [FromBody] AssignUserRolesDto dto,
        CancellationToken cancellationToken)
    {
        var actorId = CurrentUserId ?? throw new UnauthorizedException();
        var result = await adminUserService.AssignRolesAsync(actorId, id, dto, cancellationToken);
        return Ok(ApiResponse<AdminUserDetailDto>.SuccessResult(result, "Cập nhật vai trò tài khoản thành công."));
    }

    [HttpPatch("{id}/lock")]
    [HasPermission(AppPermissions.Users.Lock)]
    public async Task<ActionResult<ApiResponse<AdminUserDetailDto>>> SetLockStatus(
        string id,
        [FromBody] LockUserDto dto,
        CancellationToken cancellationToken)
    {
        var actorId = CurrentUserId ?? throw new UnauthorizedException();
        var result = await adminUserService.SetLockStatusAsync(actorId, id, dto, cancellationToken);
        var message = dto.IsActive ? "Mở khóa tài khoản thành công." : "Khóa tài khoản và thu hồi phiên đăng nhập thành công.";
        return Ok(ApiResponse<AdminUserDetailDto>.SuccessResult(result, message));
    }

    [HttpPost("{id}/revoke-session")]
    [HasPermission(AppPermissions.Users.Lock)]
    public async Task<ActionResult<ApiResponse>> RevokeSession(
        string id,
        CancellationToken cancellationToken)
    {
        var actorId = CurrentUserId ?? throw new UnauthorizedException();
        await adminUserService.RevokeSessionAsync(actorId, id, cancellationToken);
        return Ok(ApiResponse.SuccessResult("Đã thu hồi phiên đăng nhập của tài khoản."));
    }

    [HttpDelete("{id}")]
    [HasPermission(AppPermissions.Users.Delete)]
    public async Task<ActionResult<ApiResponse>> DeletePendingUser(
        string id,
        CancellationToken cancellationToken)
    {
        var actorId = CurrentUserId ?? throw new UnauthorizedException();
        await adminUserService.DeletePendingUserAsync(actorId, id, cancellationToken);
        return Ok(ApiResponse.SuccessResult("Đã xóa tài khoản chưa kích hoạt."));
    }
}
