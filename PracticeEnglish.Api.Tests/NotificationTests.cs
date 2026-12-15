using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using FluentAssertions;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Feedbacks;
using PracticeEnglish.Api.DTOs.Notifications;
using PracticeEnglish.Api.Entities.Enums;
using PracticeEnglish.Api.Tests.Infrastructure;
using Xunit;

namespace PracticeEnglish.Api.Tests;

[Collection(IntegrationTestCollection.Name)]
public class NotificationTests(ApiIntegrationFixture fixture)
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true,
        Converters = { new JsonStringEnumConverter() }
    };

    [Fact]
    public async Task BroadcastNotification_MarkReadRepeatedly_IsIdempotentAndUpdatesUnreadCount()
    {
        var (adminClient, _) = await fixture.CreateAuthenticatedClientAsync(AppRoles.Admin);
        var (userClient, _) = await fixture.CreateAuthenticatedClientAsync(AppRoles.User);

        var createRes = await adminClient.PostAsJsonAsync("/api/admin/notifications", new CreateAdminNotificationDto
        {
            Type = NotificationType.SystemAnnouncement,
            IsBroadcast = true,
            Title = "Bảo trì định kỳ cuối tuần",
            Content = "Hệ thống sẽ nâng cấp nhẹ vào lúc 02:00 sáng Chủ nhật.",
            ActionUrl = "/dashboard"
        });
        createRes.StatusCode.Should().Be(HttpStatusCode.Created);

        var createBody = await createRes.Content.ReadFromJsonAsync<ApiResponse<AdminNotificationBatchResultDto>>(JsonOptions);
        var notificationId = createBody!.Data!.FirstNotificationId;

        var unreadBefore = await userClient.GetFromJsonAsync<ApiResponse<UnreadCountDto>>(
            "/api/notifications/unread-count", JsonOptions);
        unreadBefore!.Data!.UnreadCount.Should().BeGreaterThanOrEqualTo(1);

        var listBefore = await userClient.GetFromJsonAsync<ApiResponse<NotificationListResponseDto>>(
            "/api/notifications?pageNumber=1&pageSize=10", JsonOptions);
        listBefore!.Data!.Page.Items.Should().Contain(n => n.Id == notificationId && !n.IsRead && n.IsBroadcast);

        // Bấm đánh dấu đã đọc 2 lần liên tiếp (kiểm tra ON CONFLICT DO NOTHING)
        var mark1 = await userClient.PatchAsync($"/api/notifications/{notificationId}/read", null);
        var mark2 = await userClient.PatchAsync($"/api/notifications/{notificationId}/read", null);
        mark1.StatusCode.Should().Be(HttpStatusCode.OK);
        mark2.StatusCode.Should().Be(HttpStatusCode.OK);

        var listAfter = await userClient.GetFromJsonAsync<ApiResponse<NotificationListResponseDto>>(
            "/api/notifications?pageNumber=1&pageSize=10", JsonOptions);
        listAfter!.Data!.Page.Items.First(n => n.Id == notificationId).IsRead.Should().BeTrue();

        // User xóa thông báo Broadcast -> ẩn với user này nhưng admin vẫn thấy
        var deleteRes = await userClient.DeleteAsync($"/api/notifications/{notificationId}");
        deleteRes.StatusCode.Should().Be(HttpStatusCode.OK);

        var listAfterDelete = await userClient.GetFromJsonAsync<ApiResponse<NotificationListResponseDto>>(
            "/api/notifications?pageNumber=1&pageSize=10", JsonOptions);
        listAfterDelete!.Data!.Page.Items.Should().NotContain(n => n.Id == notificationId);
    }

    [Fact]
    public async Task FeedbackReplies_CoalesceUnreadNotificationByGroupKey()
    {
        var (userClient, _) = await fixture.CreateAuthenticatedClientAsync(AppRoles.User);
        var (adminClient, _) = await fixture.CreateAuthenticatedClientAsync(AppRoles.Admin);

        using var submitForm = new MultipartFormDataContent();
        submitForm.Add(new StringContent(nameof(FeedbackCategory.ContentIssue)), "category");
        submitForm.Add(new StringContent("Câu hỏi này có 2 đáp án gần giống nhau."), "content");

        var submitRes = await userClient.PostAsync("/api/feedbacks", submitForm);
        submitRes.StatusCode.Should().Be(HttpStatusCode.Created);
        var feedbackId = (await submitRes.Content.ReadFromJsonAsync<ApiResponse<FeedbackSubmitResultDto>>(JsonOptions))!.Data!.Id;

        // Staff unread count tăng lên ít nhất 1
        var staffUnread = await adminClient.GetFromJsonAsync<ApiResponse<UnreadCountDto>>(
            "/api/admin/feedbacks/unread-count", JsonOptions);
        staffUnread!.Data!.UnreadCount.Should().BeGreaterThanOrEqualTo(1);

        // Admin trả lời 2 tin liên tiếp khi user chưa đọc
        using var reply1 = new MultipartFormDataContent();
        reply1.Add(new StringContent("Phản hồi lần 1 từ admin."), "content");
        (await adminClient.PostAsync($"/api/admin/feedbacks/{feedbackId}/messages", reply1)).StatusCode.Should().Be(HttpStatusCode.Created);

        using var reply2 = new MultipartFormDataContent();
        reply2.Add(new StringContent("Phản hồi lần 2 cập nhật chi tiết hơn."), "content");
        (await adminClient.PostAsync($"/api/admin/feedbacks/{feedbackId}/messages", reply2)).StatusCode.Should().Be(HttpStatusCode.Created);

        // Nhờ GroupKey coalescing, chỉ có 1 thông báo FeedbackReply trỏ tới góp ý này với nội dung mới nhất
        var notifications = await userClient.GetFromJsonAsync<ApiResponse<NotificationListResponseDto>>(
            "/api/notifications?pageNumber=1&pageSize=20", JsonOptions);
        var matching = notifications!.Data!.Page.Items
            .Where(n => n.Type == NotificationType.FeedbackReply && n.ActionUrl == $"/feedbacks?id={feedbackId}")
            .ToList();

        matching.Should().HaveCount(1);
        matching[0].Content.Should().Contain("Phản hồi lần 2");
        matching[0].IsRead.Should().BeFalse();
    }

    [Fact]
    public async Task RegularUser_CannotAccessAdminNotificationEndpoints()
    {
        var (userClient, _) = await fixture.CreateAuthenticatedClientAsync(AppRoles.User);
        var res = await userClient.GetAsync("/api/admin/notifications");
        res.StatusCode.Should().Be(HttpStatusCode.Forbidden);
    }
}
