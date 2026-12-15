using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using PracticeEnglish.Api.Constants;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Feedbacks;
using PracticeEnglish.Api.Entities.Enums;
using PracticeEnglish.Api.Tests.Infrastructure;
using Xunit;

namespace PracticeEnglish.Api.Tests;

[Collection(IntegrationTestCollection.Name)]
public class FeedbackTests(ApiIntegrationFixture fixture)
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true,
        Converters = { new JsonStringEnumConverter() }
    };

    private static readonly byte[] ValidPngBytes =
    [
        0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A,
        0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52
    ];

    private static MultipartFormDataContent BuildFeedbackForm(
        string category,
        string content,
        string? contactEmail = null,
        string? pageUrl = null,
        string? website = null,
        IEnumerable<(string FileName, string ContentType, byte[] Bytes)>? files = null)
    {
        var form = new MultipartFormDataContent();
        form.Add(new StringContent(category), "category");
        form.Add(new StringContent(content), "content");
        if (contactEmail is not null) form.Add(new StringContent(contactEmail), "contactEmail");
        if (pageUrl is not null) form.Add(new StringContent(pageUrl), "pageUrl");
        if (website is not null) form.Add(new StringContent(website), "website");

        if (files is not null)
        {
            foreach (var (fileName, contentType, bytes) in files)
            {
                var fileContent = new ByteArrayContent(bytes);
                fileContent.Headers.ContentType = MediaTypeHeaderValue.Parse(contentType);
                form.Add(fileContent, "attachments", fileName);
            }
        }

        return form;
    }

    [Fact]
    public async Task AnonymousSubmit_WithValidPng_CreatesFeedbackAndReturns201()
    {
        var client = fixture.CreateClient();
        client.DefaultRequestHeaders.Add("CF-Connecting-IP", "198.51.100.11");

        using var form = BuildFeedbackForm(
            category: nameof(FeedbackCategory.BugReport),
            content: "Nút phát âm bị kẹt ở màn hình đọc bài.",
            contactEmail: "guest@example.com",
            pageUrl: "/articles/test-article",
            files: [("screenshot.png", "image/png", ValidPngBytes)]);

        var response = await client.PostAsync("/api/feedbacks", form);
        response.StatusCode.Should().Be(HttpStatusCode.Created);

        var body = await response.Content.ReadFromJsonAsync<ApiResponse<FeedbackSubmitResultDto>>(JsonOptions);
        body.Should().NotBeNull();
        body!.Success.Should().BeTrue();
        body.Data.Should().NotBeNull();

        using var scope = fixture.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var saved = await db.Feedbacks.AsNoTracking().FirstOrDefaultAsync(f => f.Id == body.Data!.Id);
        saved.Should().NotBeNull();
        saved!.UserId.Should().BeNull();
        saved.ContactEmail.Should().Be("guest@example.com");
        saved.PageUrl.Should().Be("/articles/test-article");
        saved.AttachmentUrls.Should().HaveCount(1);
    }

    [Fact]
    public async Task AnonymousSubmit_WithSpoofedFileExtension_Returns400()
    {
        var client = fixture.CreateClient();
        client.DefaultRequestHeaders.Add("CF-Connecting-IP", "198.51.100.12");

        var fakeBytes = Encoding.UTF8.GetBytes("not-a-real-image-payload");
        using var form = BuildFeedbackForm(
            category: nameof(FeedbackCategory.BugReport),
            content: "Thử gửi tệp giả mạo định dạng ảnh PNG.",
            files: [("fake.png", "image/png", fakeBytes)]);

        var response = await client.PostAsync("/api/feedbacks", form);
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Submit_WithHoneypotFilled_Returns201WithoutPersisting()
    {
        var client = fixture.CreateClient();
        client.DefaultRequestHeaders.Add("CF-Connecting-IP", "198.51.100.13");

        int countBefore;
        using (var scope = fixture.Services.CreateScope())
        {
            countBefore = await scope.ServiceProvider.GetRequiredService<AppDbContext>().Feedbacks.CountAsync();
        }

        using var form = BuildFeedbackForm(
            category: nameof(FeedbackCategory.Other),
            content: "Bot spam message with honeypot filled.",
            website: "https://spam-bot.invalid");

        var response = await client.PostAsync("/api/feedbacks", form);
        response.StatusCode.Should().Be(HttpStatusCode.Created);

        using var verifyScope = fixture.Services.CreateScope();
        var countAfter = await verifyScope.ServiceProvider.GetRequiredService<AppDbContext>().Feedbacks.CountAsync();
        countAfter.Should().Be(countBefore);
    }

    [Fact]
    public async Task AuthenticatedUser_SubmitAndAdminReply_VisibleInMineEndpoint()
    {
        var (userClient, user) = await fixture.CreateAuthenticatedClientAsync(AppRoles.User);
        var (adminClient, _) = await fixture.CreateAuthenticatedClientAsync(AppRoles.Admin);

        using var form = BuildFeedbackForm(
            category: nameof(FeedbackCategory.ContentIssue),
            content: "Câu 102 trong đề Test 1 bị thiếu từ khóa giải thích.",
            contactEmail: "should-be-ignored@example.com",
            pageUrl: "/toeic/lr");

        var submitRes = await userClient.PostAsync("/api/feedbacks", form);
        submitRes.StatusCode.Should().Be(HttpStatusCode.Created);
        var submitBody = await submitRes.Content.ReadFromJsonAsync<ApiResponse<FeedbackSubmitResultDto>>(JsonOptions);
        var feedbackId = submitBody!.Data!.Id;

        // Xác nhận user đăng nhập bỏ qua contactEmail và tự gắn UserId
        using (var scope = fixture.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            var saved = await db.Feedbacks.AsNoTracking().FirstAsync(f => f.Id == feedbackId);
            saved.UserId.Should().Be(user.Id);
            saved.ContactEmail.Should().BeNull();
        }

        // Admin kiểm tra danh sách chưa đọc
        var adminListBefore = await adminClient.GetFromJsonAsync<ApiResponse<AdminFeedbackListResponseDto>>(
            "/api/admin/feedbacks?onlyUnread=true", JsonOptions);
        adminListBefore!.Data!.Page.Items.Should().Contain(x => x.Id == feedbackId && x.IsUnread);

        // Admin gửi phản hồi kèm ảnh PNG và đánh dấu Đã giải quyết
        using var adminMsgForm = new MultipartFormDataContent();
        adminMsgForm.Add(new StringContent("Đã bổ sung giải thích chi tiết cho câu 102."), "content");
        adminMsgForm.Add(new StringContent(nameof(FeedbackStatus.Resolved)), "status");
        var adminPng = new ByteArrayContent(ValidPngBytes);
        adminPng.Headers.ContentType = MediaTypeHeaderValue.Parse("image/png");
        adminMsgForm.Add(adminPng, "attachments", "reply.png");

        var adminReplyRes = await adminClient.PostAsync(
            $"/api/admin/feedbacks/{feedbackId}/messages",
            adminMsgForm);
        adminReplyRes.StatusCode.Should().Be(HttpStatusCode.Created);

        // User kiểm tra summary có UnreadCount và danh sách chưa đọc
        var userListBefore = await userClient.GetFromJsonAsync<ApiResponse<MyFeedbackListResponseDto>>(
            "/api/feedbacks/mine?pageNumber=1&pageSize=10", JsonOptions);
        userListBefore!.Data!.Summary.UnreadCount.Should().BeGreaterThanOrEqualTo(1);
        userListBefore.Data.Summary.ResolvedCount.Should().BeGreaterThanOrEqualTo(1);
        userListBefore.Data.Page.Items.Should().Contain(x => x.Id == feedbackId && x.IsUnread);

        // User kiểm tra chi tiết ở /api/feedbacks/mine/{id} -> tự đánh dấu đã đọc
        var myDetailRes = await userClient.GetAsync($"/api/feedbacks/mine/{feedbackId}");
        myDetailRes.StatusCode.Should().Be(HttpStatusCode.OK);
        var myDetailBody = await myDetailRes.Content.ReadFromJsonAsync<ApiResponse<MyFeedbackDetailDto>>(JsonOptions);
        myDetailBody!.Data!.Status.Should().Be(FeedbackStatus.Resolved);
        myDetailBody.Data.Messages.Should().ContainSingle(m =>
            m.IsFromAdmin &&
            m.Content == "Đã bổ sung giải thích chi tiết cho câu 102." &&
            m.AttachmentUrls.Count == 1);

        var userListAfterRead = await userClient.GetFromJsonAsync<ApiResponse<MyFeedbackListResponseDto>>(
            "/api/feedbacks/mine?pageNumber=1&pageSize=10", JsonOptions);
        userListAfterRead!.Data!.Page.Items.First(x => x.Id == feedbackId).IsUnread.Should().BeFalse();

        // User nhắn phản hồi lại kèm ảnh -> tự động mở lại trạng thái InProgress
        using var userMsgForm = new MultipartFormDataContent();
        userMsgForm.Add(new StringContent("Cảm ơn admin, nhưng đáp án C vẫn bị sai chính tả."), "content");
        var userPng = new ByteArrayContent(ValidPngBytes);
        userPng.Headers.ContentType = MediaTypeHeaderValue.Parse("image/png");
        userMsgForm.Add(userPng, "attachments", "user-proof.png");

        var userReplyRes = await userClient.PostAsync(
            $"/api/feedbacks/{feedbackId}/messages",
            userMsgForm);
        userReplyRes.StatusCode.Should().Be(HttpStatusCode.Created);

        var reopenedDetailRes = await userClient.GetAsync($"/api/feedbacks/mine/{feedbackId}");
        var reopenedDetail = await reopenedDetailRes.Content.ReadFromJsonAsync<ApiResponse<MyFeedbackDetailDto>>(JsonOptions);
        reopenedDetail!.Data!.Status.Should().Be(FeedbackStatus.InProgress);
        reopenedDetail.Data.Messages.Should().HaveCount(2);

        // Admin đóng góp ý -> User không thể nhắn thêm
        var closeRes = await adminClient.PatchAsJsonAsync(
            $"/api/admin/feedbacks/{feedbackId}/status",
            new UpdateFeedbackStatusDto { Status = FeedbackStatus.Closed });
        closeRes.StatusCode.Should().Be(HttpStatusCode.OK);

        using var closedForm = new MultipartFormDataContent();
        closedForm.Add(new StringContent("Thử nhắn khi đã đóng."), "content");
        var closedReplyRes = await userClient.PostAsync(
            $"/api/feedbacks/{feedbackId}/messages",
            closedForm);
        closedReplyRes.StatusCode.Should().Be(HttpStatusCode.BadRequest);

        // User thường không được gọi API admin
        var forbiddenRes = await userClient.GetAsync("/api/admin/feedbacks");
        forbiddenRes.StatusCode.Should().Be(HttpStatusCode.Forbidden);

        // Admin xóa góp ý
        var deleteRes = await adminClient.DeleteAsync($"/api/admin/feedbacks/{feedbackId}");
        deleteRes.StatusCode.Should().Be(HttpStatusCode.OK);

        var detailAfterDelete = await adminClient.GetAsync($"/api/admin/feedbacks/{feedbackId}");
        detailAfterDelete.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }
}
