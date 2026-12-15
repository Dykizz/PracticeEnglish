using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Interfaces;
using PracticeEnglish.Api.Services;

namespace PracticeEnglish.Api.Hubs;

[AllowAnonymous]
public partial class PresenceHub(
    StudyPresenceTracker presenceTracker,
    IAnalyticsService analyticsService,
    IUserSecurityCacheService securityCache) : Hub
{
    private const string RawGuestIdItem = "PresenceRawGuestId";

    [GeneratedRegex("^[a-zA-Z0-9_-]{8,64}$")]
    private static partial Regex GuestIdPattern();

    public override async Task OnConnectedAsync()
    {
        var httpContext = Context.GetHttpContext();
        var module = httpContext?.Request.Query["module"].FirstOrDefault();
        var userId = Context.UserIdentifier;

        if (!string.IsNullOrWhiteSpace(userId))
        {
            presenceTracker.RegisterStudyConnection(Context.ConnectionId, userId, isGuest: false, module);
            await base.OnConnectedAsync();
            return;
        }

        var guestId = httpContext?.Request.Query["guestId"].FirstOrDefault()?.Trim();
        if (!string.IsNullOrEmpty(guestId) && GuestIdPattern().IsMatch(guestId))
        {
            var actorKey = $"guest:{guestId}";
            Context.Items[RawGuestIdItem] = guestId;
            presenceTracker.RegisterStudyConnection(Context.ConnectionId, actorKey, isGuest: true, module);
        }

        await base.OnConnectedAsync();
    }

    public Task UpdateModule(string? module)
    {
        presenceTracker.UpdateStudyModule(Context.ConnectionId, module);
        return Task.CompletedTask;
    }

    public async Task ReportStudyTime(string module, int elapsedSeconds, int timezoneOffsetMinutes)
    {
        presenceTracker.UpdateStudyModule(Context.ConnectionId, module);

        if (!AnalyticsService.TryNormalizeStudyModule(module, out _))
        {
            return;
        }

        var userId = Context.UserIdentifier;
        if (!string.IsNullOrWhiteSpace(userId))
        {
            var snapshot = await securityCache.GetUserSecurityAsync(userId, Context.ConnectionAborted);
            if (snapshot is null || !snapshot.IsActive || snapshot.Permissions.Contains(AppPermissions.AdminPanel.Access))
            {
                return;
            }

            await analyticsService.RecordStudyTimeOnlyAsync(
                userId,
                isGuest: false,
                module,
                elapsedSeconds,
                timezoneOffsetMinutes,
                Context.ConnectionAborted);
            return;
        }

        if (Context.Items.TryGetValue(RawGuestIdItem, out var guestObj) && guestObj is string guestId)
        {
            await analyticsService.RecordStudyTimeOnlyAsync(
                guestId,
                isGuest: true,
                module,
                elapsedSeconds,
                timezoneOffsetMinutes,
                Context.ConnectionAborted);
        }
    }

    public override Task OnDisconnectedAsync(Exception? exception)
    {
        presenceTracker.RemovePresenceConnection(Context.ConnectionId);
        return base.OnDisconnectedAsync(exception);
    }
}
