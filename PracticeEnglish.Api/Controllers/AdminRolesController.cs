using Microsoft.AspNetCore.Mvc;
using PracticeEnglish.Api.Authorization;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.AdminRoles;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Controllers;

[Route("api/admin/roles")]
public class AdminRolesController(IAdminRoleService adminRoleService) : BaseApiController
{
    [HttpGet("permissions")]
    [HasPermission(AppPermissions.Roles.View)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<PermissionGroupDto>>>> GetPermissions(
        CancellationToken cancellationToken)
    {
        var catalog = await adminRoleService.GetPermissionCatalogAsync(cancellationToken);
        return Ok(ApiResponse<IReadOnlyList<PermissionGroupDto>>.SuccessResult(catalog));
    }

    [HttpGet]
    [HasPermission(AppPermissions.Roles.View)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<AdminRoleListItemDto>>>> GetRoles(
        CancellationToken cancellationToken)
    {
        var actorId = CurrentUserId ?? throw new UnauthorizedException();
        var roles = await adminRoleService.GetRolesAsync(actorId, cancellationToken);
        return Ok(ApiResponse<IReadOnlyList<AdminRoleListItemDto>>.SuccessResult(roles));
    }

    [HttpGet("{id}")]
    [HasPermission(AppPermissions.Roles.View)]
    public async Task<ActionResult<ApiResponse<AdminRoleDetailDto>>> GetRoleDetail(
        string id,
        CancellationToken cancellationToken)
    {
        var actorId = CurrentUserId ?? throw new UnauthorizedException();
        var role = await adminRoleService.GetRoleDetailAsync(actorId, id, cancellationToken);
        return Ok(ApiResponse<AdminRoleDetailDto>.SuccessResult(role));
    }

    [HttpPost]
    [HasPermission(AppPermissions.Roles.Create)]
    public async Task<ActionResult<ApiResponse<AdminRoleDetailDto>>> CreateRole(
        [FromBody] CreateRoleDto dto,
        CancellationToken cancellationToken)
    {
        var actorId = CurrentUserId ?? throw new UnauthorizedException();
        var role = await adminRoleService.CreateRoleAsync(actorId, dto, cancellationToken);
        return StatusCode(201, ApiResponse<AdminRoleDetailDto>.SuccessResult(role, "Tạo vai trò mới thành công."));
    }

    [HttpPut("{id}")]
    [HasPermission(AppPermissions.Roles.Update)]
    public async Task<ActionResult<ApiResponse<AdminRoleDetailDto>>> UpdateRole(
        string id,
        [FromBody] UpdateRoleDto dto,
        CancellationToken cancellationToken)
    {
        var actorId = CurrentUserId ?? throw new UnauthorizedException();
        var role = await adminRoleService.UpdateRoleAsync(actorId, id, dto, cancellationToken);
        return Ok(ApiResponse<AdminRoleDetailDto>.SuccessResult(role, "Cập nhật vai trò thành công."));
    }

    [HttpDelete("{id}")]
    [HasPermission(AppPermissions.Roles.Delete)]
    public async Task<ActionResult<ApiResponse>> DeleteRole(
        string id,
        CancellationToken cancellationToken)
    {
        var actorId = CurrentUserId ?? throw new UnauthorizedException();
        await adminRoleService.DeleteRoleAsync(actorId, id, cancellationToken);
        return Ok(ApiResponse.SuccessResult("Đã xóa vai trò tùy chỉnh."));
    }
}
