using System.Text;
using FluentAssertions;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Feedbacks;
using PracticeEnglish.Api.DTOs.Notifications;
using PracticeEnglish.Api.Entities.Enums;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Interfaces;
using PracticeEnglish.Api.Services;
using Xunit;

namespace PracticeEnglish.Api.Tests;

public class FeedbackValidationUnitTests
{
    private static readonly byte[] ValidPngBytes =
    [
        0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A,
        0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52
    ];

    private static readonly byte[] ValidJpegBytes = [0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10];

    private static readonly byte[] ValidWebpBytes =
    [
        0x52, 0x49, 0x46, 0x46, // RIFF
        0x24, 0x00, 0x00, 0x00,
        0x57, 0x45, 0x42, 0x50  // WEBP
    ];

    private static AppDbContext CreateDummyDbContext()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseNpgsql("Host=localhost;Database=unused_unit_test")
            .Options;
        return new AppDbContext(options);
    }

    private static FeedbackService CreateService(AppDbContext db, IStorageService storage)
        => new(db, storage, new NoopNotificationService(), NullLogger<FeedbackService>.Instance);

    private static IFormFile CreateFormFile(string fileName, string contentType, byte[] bytes)
    {
        var stream = new MemoryStream(bytes);
        return new FormFile(stream, 0, bytes.Length, "attachments", fileName)
        {
            Headers = new HeaderDictionary(),
            ContentType = contentType
        };
    }

    [Fact]
    public async Task SubmitFeedbackAsync_WithHoneypot_ReturnsSuccessWithoutCallingStorage()
    {
        await using var db = CreateDummyDbContext();
        var storage = new SpyStorageService();
        var service = CreateService(db, storage);

        var result = await service.SubmitFeedbackAsync(
            currentUserId: null,
            new CreateFeedbackFormDto
            {
                Category = FeedbackCategory.Other,
                Content = "Spam bot content",
                Website = "https://bot.example"
            },
            userAgent: "TestAgent");

        result.Id.Should().NotBeEmpty();
        storage.UploadedUrls.Should().BeEmpty();
    }

    [Fact]
    public async Task SubmitFeedbackAsync_WithShortContent_ThrowsAppException()
    {
        await using var db = CreateDummyDbContext();
        var storage = new SpyStorageService();
        var service = CreateService(db, storage);

        var act = () => service.SubmitFeedbackAsync(
            null,
            new CreateFeedbackFormDto
            {
                Category = FeedbackCategory.BugReport,
                Content = "abc"
            },
            null);

        await act.Should().ThrowAsync<AppException>()
            .Where(e => e.Message.Contains("5 đến 3000"));
    }

    [Fact]
    public async Task SubmitFeedbackAsync_WithInvalidContactEmail_ThrowsAppException()
    {
        await using var db = CreateDummyDbContext();
        var storage = new SpyStorageService();
        var service = CreateService(db, storage);

        var act = () => service.SubmitFeedbackAsync(
            null,
            new CreateFeedbackFormDto
            {
                Category = FeedbackCategory.BugReport,
                Content = "Nội dung góp ý hợp lệ.",
                ContactEmail = "invalid-email"
            },
            null);

        await act.Should().ThrowAsync<AppException>()
            .Where(e => e.Message.Contains("Email liên hệ"));
    }

    [Fact]
    public async Task SubmitFeedbackAsync_WithMoreThanThreeAttachments_ThrowsAppException()
    {
        await using var db = CreateDummyDbContext();
        var storage = new SpyStorageService();
        var service = CreateService(db, storage);

        var files = Enumerable.Range(1, 4)
            .Select(i => CreateFormFile($"img{i}.png", "image/png", ValidPngBytes))
            .ToList();

        var act = () => service.SubmitFeedbackAsync(
            null,
            new CreateFeedbackFormDto
            {
                Category = FeedbackCategory.BugReport,
                Content = "Nội dung có 4 ảnh đính kèm.",
                Attachments = files
            },
            null);

        await act.Should().ThrowAsync<AppException>()
            .Where(e => e.Message.Contains("tối đa 3 ảnh"));
    }

    [Fact]
    public async Task SubmitFeedbackAsync_WithSpoofedImageSignature_ThrowsAppException()
    {
        await using var db = CreateDummyDbContext();
        var storage = new SpyStorageService();
        var service = CreateService(db, storage);

        var fakeFile = CreateFormFile("fake.png", "image/png", Encoding.UTF8.GetBytes("<html>not-image</html>"));

        var act = () => service.SubmitFeedbackAsync(
            null,
            new CreateFeedbackFormDto
            {
                Category = FeedbackCategory.BugReport,
                Content = "Thử gửi tệp không phải ảnh thật.",
                Attachments = [fakeFile]
            },
            null);

        await act.Should().ThrowAsync<AppException>()
            .Where(e => e.Message.Contains("JPEG, PNG hoặc WebP"));
        storage.UploadedUrls.Should().BeEmpty();
    }

    [Fact]
    public async Task SubmitFeedbackAsync_WhenDbSaveFailsAfterUpload_CleansUpUploadedR2Files()
    {
        await using var db = CreateDummyDbContext();
        var storage = new SpyStorageService();
        var service = CreateService(db, storage);

        var files = new List<IFormFile>
        {
            CreateFormFile("a.png", "image/png", ValidPngBytes),
            CreateFormFile("b.jpg", "image/jpeg", ValidJpegBytes),
            CreateFormFile("c.webp", "image/webp", ValidWebpBytes)
        };

        var act = () => service.SubmitFeedbackAsync(
            "user-1",
            new CreateFeedbackFormDto
            {
                Category = FeedbackCategory.Experience,
                Content = "Kiểm tra rollback R2 khi lưu DB thất bại.",
                Attachments = files
            },
            "Mozilla/5.0");

        // SaveChangesAsync sẽ ném lỗi vì không có Postgres chạy trong unit test; xác nhận rollback R2 được gọi
        await act.Should().ThrowAsync<Exception>();
        storage.UploadedUrls.Should().HaveCount(3);
        storage.DeletedUrls.Should().BeEquivalentTo(storage.UploadedUrls);
    }

    [Fact]
    public void FeedbackMessages_CursorPaginationQuery_TranslatesToValidPostgresSql()
    {
        using var db = CreateDummyDbContext();
        var feedbackId = Guid.NewGuid();
        var anchorCreatedAt = DateTime.UtcNow;
        var anchorId = Guid.NewGuid();

        var sql = db.FeedbackMessages
            .AsNoTracking()
            .Where(m => m.FeedbackId == feedbackId &&
                (m.CreatedAt < anchorCreatedAt ||
                 (m.CreatedAt == anchorCreatedAt && m.Id.CompareTo(anchorId) < 0)))
            .OrderByDescending(m => m.CreatedAt)
            .ThenByDescending(m => m.Id)
            .Take(11)
            .ToQueryString();

        sql.Should().Contain("LIMIT");
        sql.Should().Contain("FeedbackMessages");
    }

    private sealed class SpyStorageService : IStorageService
    {
        public List<string> UploadedUrls { get; } = [];
        public List<string> DeletedUrls { get; } = [];

        public Task<string> UploadAsync(IFormFile file, string folder = "general", CancellationToken cancellationToken = default)
        {
            var url = $"https://cdn.test.local/{folder}/{Guid.NewGuid():N}_{file.FileName}";
            UploadedUrls.Add(url);
            return Task.FromResult(url);
        }

        public Task<string> UploadAsync(byte[] bytes, string fileName, string contentType, string folder = "general", CancellationToken cancellationToken = default)
        {
            var url = $"https://cdn.test.local/{folder}/{fileName}";
            UploadedUrls.Add(url);
            return Task.FromResult(url);
        }

        public Task DeleteAsync(string fileUrl, CancellationToken cancellationToken = default)
        {
            DeletedUrls.Add(fileUrl);
            return Task.CompletedTask;
        }

        public Task DeleteRangeAsync(IEnumerable<string> fileUrls, CancellationToken cancellationToken = default)
        {
            DeletedUrls.AddRange(fileUrls);
            return Task.CompletedTask;
        }

        public PresignedUrlResult GetPresignedUploadUrl(string fileName, string folder = "general", string? contentType = null, int expiresInMinutes = 15)
            => new($"https://upload.test.local/{folder}/{fileName}", $"https://cdn.test.local/{folder}/{fileName}");
    }

    private sealed class NoopNotificationService : INotificationService
    {
        public Task<NotificationListResponseDto> GetMyNotificationsAsync(string userId, NotificationQueryDto query, CancellationToken cancellationToken = default)
            => Task.FromResult(new NotificationListResponseDto());

        public Task<int> GetUnreadCountAsync(string userId, CancellationToken cancellationToken = default)
            => Task.FromResult(0);

        public Task MarkAsReadAsync(string userId, Guid notificationId, CancellationToken cancellationToken = default)
            => Task.CompletedTask;

        public Task MarkAllAsReadAsync(string userId, CancellationToken cancellationToken = default)
            => Task.CompletedTask;

        public Task DeleteMyNotificationAsync(string userId, Guid notificationId, CancellationToken cancellationToken = default)
            => Task.CompletedTask;

        public Task<int> CleanupExpiredReadNotificationsAsync(CancellationToken cancellationToken = default)
            => Task.FromResult(0);

        public Task SendPersonalNotificationAsync(string userId, NotificationType type, string title, string content, string? actionUrl = null, string? groupKey = null, string? createdById = null, CancellationToken cancellationToken = default)
            => Task.CompletedTask;

        public Task NotifyFeedbackUpdatedAsync(string? targetUserId, Guid feedbackId, bool notifyStaff, CancellationToken cancellationToken = default)
            => Task.CompletedTask;

        public Task<AdminNotificationBatchResultDto> CreateAdminNotificationAsync(string adminUserId, CreateAdminNotificationDto dto, CancellationToken cancellationToken = default)
            => Task.FromResult(new AdminNotificationBatchResultDto());

        public Task<PagedResult<AdminNotificationItemDto>> GetAdminNotificationsAsync(AdminNotificationQueryDto query, CancellationToken cancellationToken = default)
            => Task.FromResult(new PagedResult<AdminNotificationItemDto>());

        public Task DeleteAdminNotificationAsync(Guid id, CancellationToken cancellationToken = default)
            => Task.CompletedTask;
    }
}
