using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Interfaces;
using PracticeEnglish.Api.Services;

namespace PracticeEnglish.Api.Hubs;

[Authorize]
public class NotificationHub(
    IUserSecurityCacheService securityCache,
    StudyPresenceTracker presenceTracker) : Hub<INotificationClient>
{
    public const string FeedbackStaffGroup = "feedback-staff";
    public const string AdminDashboardGroup = "admin-dashboard";
    public const string AudioJobsStaffGroup = "audio-jobs-staff";
    public const string UsersStaffGroup = "users-staff";

    public override async Task OnConnectedAsync()
    {
        var userId = Context.UserIdentifier;
        if (!string.IsNullOrWhiteSpace(userId))
        {
            var snapshot = await securityCache.GetUserSecurityAsync(userId, Context.ConnectionAborted);
            if (snapshot is { IsActive: true })
            {
                if (snapshot.Permissions.Contains(AppPermissions.Feedbacks.View))
                {
                    await Groups.AddToGroupAsync(Context.ConnectionId, FeedbackStaffGroup, Context.ConnectionAborted);
                }

                if (snapshot.Permissions.Contains(AppPermissions.AdminPanel.DashboardView))
                {
                    await Groups.AddToGroupAsync(Context.ConnectionId, AdminDashboardGroup, Context.ConnectionAborted);
                    presenceTracker.RegisterAdminDashboardViewer(Context.ConnectionId, userId);
                }

                if (snapshot.Permissions.Contains(AppPermissions.AdminPanel.Access))
                {
                    await Groups.AddToGroupAsync(Context.ConnectionId, AudioJobsStaffGroup, Context.ConnectionAborted);
                }

                if (snapshot.Permissions.Contains(AppPermissions.Users.View))
                {
                    await Groups.AddToGroupAsync(Context.ConnectionId, UsersStaffGroup, Context.ConnectionAborted);
                }

                // Đếm tất cả người dùng đăng nhập (bao gồm user có chức/quyền); trang Admin tự loại trừ user hiện tại khi hiển thị
                presenceTracker.RegisterOnlineVisitor(Context.ConnectionId, userId, isGuest: false);
            }
        }

        await base.OnConnectedAsync();
    }

    public override Task OnDisconnectedAsync(Exception? exception)
    {
        presenceTracker.RemoveAdminDashboardViewer(Context.ConnectionId);
        presenceTracker.RemoveOnlineVisitor(Context.ConnectionId);
        return base.OnDisconnectedAsync(exception);
    }
}
