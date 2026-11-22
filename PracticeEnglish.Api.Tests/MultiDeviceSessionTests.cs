using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using FluentAssertions;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Account;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Interfaces;
using PracticeEnglish.Api.Services;
using PracticeEnglish.Api.Tests.Infrastructure;
using Xunit;

namespace PracticeEnglish.Api.Tests;

[Collection(IntegrationTestCollection.Name)]
public class MultiDeviceSessionTests(ApiIntegrationFixture fixture)
{
    private async Task<AppUser> CreateUserAsync(string role = AppRoles.User)
    {
        using var scope = fixture.Services.CreateScope();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<AppUser>>();
        var email = $"multi_{Guid.NewGuid():N}@example.com";
        var user = new AppUser
        {
            UserName = email,
            Email = email,
            FullName = "Multi Device User",
            IsActive = true
        };
        var result = await userManager.CreateAsync(user, "TestPass123!");
        result.Succeeded.Should().BeTrue();
        await userManager.AddToRoleAsync(user, role);
        return user;
    }

    private async Task<(UserSession Session, string RawRefreshToken, string AccessToken)> CreateSessionAsync(
        AppUser user,
        string deviceName,
        DateTime lastUsedAt)
    {
        using var scope = fixture.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var tokenService = scope.ServiceProvider.GetRequiredService<ITokenService>();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<AppUser>>();

        var rawToken = tokenService.GenerateRefreshToken();
        var session = new UserSession
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            TokenHash = tokenService.HashRefreshToken(rawToken),
            DeviceName = deviceName,
            Browser = "Chrome",
            OperatingSystem = "Windows",
            IpAddress = "127.0.0.1",
            CreatedAt = lastUsedAt,
            LastUsedAt = lastUsedAt,
            ExpiresAt = DateTime.UtcNow.AddDays(7)
        };

        db.UserSessions.Add(session);
        await db.SaveChangesAsync();

        var roles = await userManager.GetRolesAsync(user);
        var jwt = tokenService.CreateToken(user, session.Id, roles);
        return (session, rawToken, jwt);
    }

    [Fact]
    public async Task MultipleDevices_CanRefreshIndependently_WithoutEvictingEachOther()
    {
        var user = await CreateUserAsync();
        var (_, rawToken1, jwt1) = await CreateSessionAsync(user, "Chrome trên Windows", DateTime.UtcNow.AddMinutes(-10));
        var (_, rawToken2, jwt2) = await CreateSessionAsync(user, "Safari trên iOS", DateTime.UtcNow);

        using var scope = fixture.Services.CreateScope();
        var authService = scope.ServiceProvider.GetRequiredService<IAuthService>();

        var refreshed1 = await authService.RefreshTokenAsync(rawToken1, new SessionClientInfo("Chrome/120 Windows", "10.0.0.1"));
        var refreshed2 = await authService.RefreshTokenAsync(rawToken2, new SessionClientInfo("Safari/17 iPhone", "10.0.0.2"));

        refreshed1.RefreshToken.Should().NotBeNullOrEmpty();
        refreshed2.RefreshToken.Should().NotBeNullOrEmpty();
        refreshed1.User.Token.Should().NotBeNullOrEmpty();
        refreshed2.User.Token.Should().NotBeNullOrEmpty();

        // Cả 2 phiên đều gọi API bình thường
        var client1 = fixture.CreateClient();
        client1.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", jwt1);
        (await client1.GetAsync("/api/account/sessions")).StatusCode.Should().Be(HttpStatusCode.OK);

        var client2 = fixture.CreateClient();
        client2.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", jwt2);
        var sessionsResponse = await client2.GetFromJsonAsync<ApiResponse<List<UserSessionDto>>>("/api/account/sessions");
        sessionsResponse!.Data.Should().HaveCount(2);
        sessionsResponse.Data!.Single(s => s.IsCurrent).DeviceName.Should().Be("Safari trên iOS");
    }

    [Fact]
    public async Task RefreshTokenRotation_AllowsGraceWindow_AndRevokesOnLateReuse()
    {
        var user = await CreateUserAsync();
        var (session, rawToken, _) = await CreateSessionAsync(user, "Chrome trên Windows", DateTime.UtcNow);

        using (var scope = fixture.Services.CreateScope())
        {
            var authService = scope.ServiceProvider.GetRequiredService<IAuthService>();

            // Lần refresh hợp lệ đầu tiên: xoay token
            var firstRefresh = await authService.RefreshTokenAsync(rawToken, new SessionClientInfo("Chrome/120 Windows", "127.0.0.1"));
            firstRefresh.RefreshToken.Should().NotBeNullOrEmpty();

            // Lần dùng lại token cũ trong grace window <= 15s (multi-tab): vẫn cho qua và không xoay thêm token
            var graceRefresh = await authService.RefreshTokenAsync(rawToken, new SessionClientInfo("Chrome/120 Windows", "127.0.0.1"));
            graceRefresh.RefreshToken.Should().BeNull();
            graceRefresh.User.Token.Should().NotBeNullOrEmpty();
        }

        // Lùi RotatedAt về quá 15 giây trước để mô phỏng reuse ngoài grace window
        using (var dbScope = fixture.Services.CreateScope())
        {
            var db = dbScope.ServiceProvider.GetRequiredService<AppDbContext>();
            var entity = await db.UserSessions.FirstAsync(s => s.Id == session.Id);
            entity.RotatedAt = DateTime.UtcNow.AddSeconds(-30);
            await db.SaveChangesAsync();
        }

        using (var reuseScope = fixture.Services.CreateScope())
        {
            var authService = reuseScope.ServiceProvider.GetRequiredService<IAuthService>();
            var act = () => authService.RefreshTokenAsync(rawToken, new SessionClientInfo("Chrome/120 Windows", "127.0.0.1"));
            await act.Should().ThrowAsync<UnauthorizedAccessException>();
        }

        using (var verifyScope = fixture.Services.CreateScope())
        {
            var db = verifyScope.ServiceProvider.GetRequiredService<AppDbContext>();
            var entity = await db.UserSessions.AsNoTracking().FirstAsync(s => s.Id == session.Id);
            entity.RevokedAt.Should().NotBeNull();
            entity.RevokedReason.Should().Be("TokenReuseDetected");
        }
    }

    [Fact]
    public async Task RevokeSession_And_RevokeOtherSessions_ImmediatelyBlockAccessTokenWith401()
    {
        var user = await CreateUserAsync();
        var (s1, _, jwt1) = await CreateSessionAsync(user, "Device 1", DateTime.UtcNow.AddMinutes(-5));
        var (s2, _, jwt2) = await CreateSessionAsync(user, "Device 2", DateTime.UtcNow.AddMinutes(-2));
        var (s3, _, jwt3) = await CreateSessionAsync(user, "Device 3", DateTime.UtcNow);

        var client1 = fixture.CreateClient();
        client1.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", jwt1);

        var client2 = fixture.CreateClient();
        client2.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", jwt2);

        var client3 = fixture.CreateClient();
        client3.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", jwt3);

        // Device 3 thu hồi riêng Device 1
        var delOne = await client3.DeleteAsync($"/api/account/sessions/{s1.Id}");
        delOne.StatusCode.Should().Be(HttpStatusCode.OK);

        // Device 1 bị 401 tức thì ngay cả khi JWT còn hạn
        (await client1.GetAsync("/api/account/me")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        // Device 2 vẫn hoạt động bình thường
        (await client2.GetAsync("/api/account/me")).StatusCode.Should().Be(HttpStatusCode.OK);

        // Device 3 bấm "Đăng xuất tất cả thiết bị khác"
        var delOthers = await client3.DeleteAsync("/api/account/sessions/others");
        delOthers.StatusCode.Should().Be(HttpStatusCode.OK);

        // Device 2 bị 401 tức thì, Device 3 vẫn sống
        (await client2.GetAsync("/api/account/me")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await client3.GetAsync("/api/account/me")).StatusCode.Should().Be(HttpStatusCode.OK);

        // Xác nhận trong DB chỉ còn s3 active
        using var verifyScope = fixture.Services.CreateScope();
        var db = verifyScope.ServiceProvider.GetRequiredService<AppDbContext>();
        var activeIds = await db.UserSessions
            .Where(s => s.UserId == user.Id && s.RevokedAt == null)
            .Select(s => s.Id)
            .ToListAsync();
        activeIds.Should().Equal(s3.Id);
    }

    [Fact]
    public async Task AdminRevokeSession_ImmediatelyRevokesAllActiveSessionsInDbAndRedis()
    {
        var (_, adminToken) = await fixture.CreateUserWithTokenAsync(AppRoles.SuperAdmin);
        var targetUser = await CreateUserAsync();
        var (_, _, jwt1) = await CreateSessionAsync(targetUser, "Device A", DateTime.UtcNow.AddMinutes(-5));
        var (_, _, jwt2) = await CreateSessionAsync(targetUser, "Device B", DateTime.UtcNow);

        var adminClient = fixture.CreateClient();
        adminClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", adminToken);

        var revokeResp = await adminClient.PostAsync($"/api/admin/users/{targetUser.Id}/revoke-session", null);
        revokeResp.StatusCode.Should().Be(HttpStatusCode.OK);

        var client1 = fixture.CreateClient();
        client1.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", jwt1);
        (await client1.GetAsync("/api/account/me")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);

        var client2 = fixture.CreateClient();
        client2.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", jwt2);
        (await client2.GetAsync("/api/account/me")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task CreateSessionWithSoftLimit_EvictsLeastRecentlyUsedSessionInDbAndRedis()
    {
        var user = await CreateUserAsync();
        var now = DateTime.UtcNow;

        // Seed 5 phiên active với mốc LastUsedAt tăng dần (s1 là cũ nhất)
        var (oldestSession, _, oldestJwt) = await CreateSessionAsync(user, "Oldest Device", now.AddHours(-5));
        await CreateSessionAsync(user, "Device 2", now.AddHours(-4));
        await CreateSessionAsync(user, "Device 3", now.AddHours(-3));
        await CreateSessionAsync(user, "Device 4", now.AddHours(-2));
        await CreateSessionAsync(user, "Device 5", now.AddHours(-1));

        // Đăng nhập thiết bị thứ 6 vượt MaxActiveSessionsPerUser = 5
        using (var scope = fixture.Services.CreateScope())
        {
            var authService = (AuthService)scope.ServiceProvider.GetRequiredService<IAuthService>();
            var (sixthSession, _) = await authService.CreateSessionWithSoftLimitAsync(
                user.Id,
                new SessionClientInfo("Mozilla/5.0 (Windows NT 10.0) Chrome/125.0", "10.0.0.6"),
                now);
            sixthSession.DeviceName.Should().Be("Chrome trên Windows");
        }

        // Kiểm tra DB chỉ còn đúng 5 phiên active và phiên cũ nhất đã bị thu hồi
        using (var verifyScope = fixture.Services.CreateScope())
        {
            var db = verifyScope.ServiceProvider.GetRequiredService<AppDbContext>();
            var activeCount = await db.UserSessions
                .CountAsync(s => s.UserId == user.Id && s.RevokedAt == null && s.ExpiresAt > now);
            activeCount.Should().Be(5);

            var evicted = await db.UserSessions.AsNoTracking().FirstAsync(s => s.Id == oldestSession.Id);
            evicted.RevokedAt.Should().NotBeNull();
            evicted.RevokedReason.Should().Be("MaxSessionsExceeded");
        }

        // Kiểm tra Access Token của phiên bị đẩy nhận 401 tức thì qua Redis blacklist
        var evictedClient = fixture.CreateClient();
        evictedClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", oldestJwt);
        (await evictedClient.GetAsync("/api/account/me")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }
}
