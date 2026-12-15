using System.Linq.Expressions;
using System.Net;
using System.Net.Mail;
using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Data;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Feedbacks;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Entities.Enums;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Helpers;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class FeedbackService(
    AppDbContext context,
    IStorageService storageService,
    INotificationService notificationService,
    ILogger<FeedbackService> logger) : IFeedbackService
{
    private const int MaxAttachmentCount = 3;
    private const long MaxAttachmentBytes = 5 * 1024 * 1024;
    private const int DefaultMessagePageSize = 10;
    private const string FeedbackStorageFolder = "feedback";

    private static readonly Expression<Func<Feedback, bool>> AdminUnreadPredicate =
        f => f.AdminLastReadAt == null ||
             f.Messages.Any(m => !m.IsFromAdmin && m.CreatedAt > f.AdminLastReadAt);

    private static readonly Expression<Func<Feedback, bool>> UserUnreadPredicate =
        f => f.Messages.Any(m =>
            m.IsFromAdmin &&
            (f.UserLastReadAt == null || m.CreatedAt > f.UserLastReadAt));

    public async Task<FeedbackSubmitResultDto> SubmitFeedbackAsync(
        string? currentUserId,
        CreateFeedbackFormDto dto,
        string? userAgent,
        CancellationToken cancellationToken = default)
    {
        if (!string.IsNullOrWhiteSpace(dto.Website))
        {
            logger.LogInformation("Đã chặn bot gửi góp ý thông qua honeypot.");
            return new FeedbackSubmitResultDto
            {
                Id = Guid.NewGuid(),
                CreatedAt = DateTime.UtcNow
            };
        }

        if (!Enum.IsDefined(dto.Category))
        {
            throw new AppException("Phân loại góp ý không hợp lệ.", HttpStatusCode.BadRequest);
        }

        var trimmedContent = dto.Content?.Trim() ?? string.Empty;
        if (trimmedContent.Length is < 5 or > 3000)
        {
            throw new AppException("Nội dung góp ý phải từ 5 đến 3000 ký tự.", HttpStatusCode.BadRequest);
        }

        var normalizedUserId = string.IsNullOrWhiteSpace(currentUserId) ? null : currentUserId;
        var contactEmail = NormalizeContactEmail(normalizedUserId, dto.ContactEmail);
        var uploadedUrls = await UploadValidatedAttachmentsAsync(dto.Attachments, cancellationToken);

        try
        {
            var now = DateTime.UtcNow;
            var feedback = new Feedback
            {
                UserId = normalizedUserId,
                Category = dto.Category,
                Status = FeedbackStatus.New,
                Content = trimmedContent,
                ContactEmail = contactEmail,
                PageUrl = string.IsNullOrWhiteSpace(dto.PageUrl)
                    ? null
                    : DeviceInfoParser.Truncate(dto.PageUrl.Trim(), 500),
                UserAgent = string.IsNullOrWhiteSpace(userAgent)
                    ? null
                    : DeviceInfoParser.Truncate(userAgent.Trim(), 512),
                AttachmentUrls = uploadedUrls,
                UserLastReadAt = normalizedUserId is not null ? now : null,
                AdminLastReadAt = null,
                CreatedAt = now,
                UpdatedAt = now
            };

            context.Feedbacks.Add(feedback);
            await context.SaveChangesAsync(cancellationToken);

            await notificationService.NotifyFeedbackUpdatedAsync(
                null,
                feedback.Id,
                notifyStaff: true,
                cancellationToken);

            return new FeedbackSubmitResultDto
            {
                Id = feedback.Id,
                CreatedAt = feedback.CreatedAt
            };
        }
        catch
        {
            if (uploadedUrls.Count > 0)
            {
                await TryCleanupUploadedFilesAsync(uploadedUrls);
            }

            throw;
        }
    }

    public async Task<MyFeedbackListResponseDto> GetMyFeedbacksAsync(
        string userId,
        MyFeedbackQueryDto query,
        CancellationToken cancellationToken = default)
    {
        var userFeedbacks = context.Feedbacks
            .AsNoTracking()
            .Where(f => f.UserId == userId);

        var statusCounts = await userFeedbacks
            .GroupBy(f => f.Status)
            .Select(g => new { Status = g.Key, Count = g.Count() })
            .ToListAsync(cancellationToken);

        var unreadCount = await userFeedbacks.CountAsync(UserUnreadPredicate, cancellationToken);

        var summary = BuildSummaryCounts(statusCounts.Select(x => (x.Status, x.Count)), unreadCount);

        var filtered = userFeedbacks;
        if (query.Status.HasValue)
        {
            filtered = filtered.Where(f => f.Status == query.Status.Value);
        }

        if (query.OnlyUnread == true)
        {
            filtered = filtered.Where(UserUnreadPredicate);
        }

        var pageNumber = Math.Max(1, query.PageNumber);
        var pageSize = query.PageSize;

        var totalItems = await filtered.CountAsync(cancellationToken);
        var items = await filtered
            .OrderByDescending(f => f.UpdatedAt)
            .ThenByDescending(f => f.CreatedAt)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .Select(f => new MyFeedbackItemDto
            {
                Id = f.Id,
                Category = f.Category,
                Status = f.Status,
                Content = f.Content,
                PageUrl = f.PageUrl,
                AttachmentUrls = f.AttachmentUrls,
                MessageCount = f.Messages.Count(),
                HasAdminReply = f.Messages.Any(m => m.IsFromAdmin),
                IsUnread = f.Messages.Any(m =>
                    m.IsFromAdmin &&
                    (f.UserLastReadAt == null || m.CreatedAt > f.UserLastReadAt)),
                LastMessagePreview = f.Messages
                    .OrderByDescending(m => m.CreatedAt)
                    .Select(m => m.Content != "" ? m.Content : "[Hình ảnh]")
                    .FirstOrDefault(),
                LastMessageAt = f.Messages
                    .OrderByDescending(m => m.CreatedAt)
                    .Select(m => (DateTime?)m.CreatedAt)
                    .FirstOrDefault(),
                RepliedAt = f.RepliedAt,
                CreatedAt = f.CreatedAt,
                UpdatedAt = f.UpdatedAt
            })
            .ToListAsync(cancellationToken);

        return new MyFeedbackListResponseDto
        {
            Page = new PagedResult<MyFeedbackItemDto>(items, pageNumber, pageSize, totalItems),
            Summary = summary
        };
    }

    public async Task<MyFeedbackDetailDto> GetMyFeedbackDetailAsync(
        string userId,
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var detail = await context.Feedbacks
            .AsNoTracking()
            .Where(f => f.Id == id && f.UserId == userId)
            .Select(f => new MyFeedbackDetailDto
            {
                Id = f.Id,
                Category = f.Category,
                Status = f.Status,
                Content = f.Content,
                PageUrl = f.PageUrl,
                AttachmentUrls = f.AttachmentUrls,
                RepliedAt = f.RepliedAt,
                CreatedAt = f.CreatedAt,
                UpdatedAt = f.UpdatedAt,
                TotalMessageCount = f.Messages.Count(),
                HasMoreMessages = f.Messages.Count() > DefaultMessagePageSize,
                Messages = f.Messages
                    .OrderByDescending(m => m.CreatedAt)
                    .ThenByDescending(m => m.Id)
                    .Take(DefaultMessagePageSize)
                    .Select(m => new FeedbackMessageDto
                    {
                        Id = m.Id,
                        IsFromAdmin = m.IsFromAdmin,
                        SenderName = m.IsFromAdmin
                            ? (m.SenderUser != null ? m.SenderUser.FullName : "Quản trị viên")
                            : (m.SenderUser != null ? m.SenderUser.FullName : "Bạn"),
                        Content = m.Content,
                        AttachmentUrls = m.AttachmentUrls,
                        CreatedAt = m.CreatedAt
                    })
                    .ToList()
            })
            .FirstOrDefaultAsync(cancellationToken);

        if (detail is null)
        {
            throw new NotFoundException("Không tìm thấy góp ý.");
        }

        detail.Messages.Reverse();

        await context.Feedbacks
            .Where(f => f.Id == id && f.UserId == userId)
            .ExecuteUpdateAsync(s => s.SetProperty(f => f.UserLastReadAt, DateTime.UtcNow), cancellationToken);

        return detail;
    }

    public async Task<FeedbackMessagePageDto> GetMyFeedbackMessagesAsync(
        string userId,
        Guid feedbackId,
        Guid? beforeId,
        int take = DefaultMessagePageSize,
        CancellationToken cancellationToken = default)
    {
        var ownsFeedback = await context.Feedbacks
            .AsNoTracking()
            .AnyAsync(f => f.Id == feedbackId && f.UserId == userId, cancellationToken);

        if (!ownsFeedback)
        {
            throw new NotFoundException("Không tìm thấy góp ý.");
        }

        return await QueryFeedbackMessagesPageAsync(
            feedbackId,
            beforeId,
            take,
            viewerIsUser: true,
            cancellationToken);
    }

    public async Task<FeedbackMessageDto> AddUserMessageAsync(
        string userId,
        Guid feedbackId,
        CreateFeedbackMessageFormDto dto,
        CancellationToken cancellationToken = default)
    {
        var trimmed = ValidateMessageInput(dto.Content, dto.Attachments);

        var feedback = await context.Feedbacks
            .FirstOrDefaultAsync(f => f.Id == feedbackId && f.UserId == userId, cancellationToken)
            ?? throw new NotFoundException("Không tìm thấy góp ý.");

        if (feedback.Status == FeedbackStatus.Closed)
        {
            throw new AppException("Góp ý này đã đóng, không thể gửi thêm phản hồi.", HttpStatusCode.BadRequest);
        }

        var uploadedUrls = await UploadValidatedAttachmentsAsync(dto.Attachments, cancellationToken);
        try
        {
            var now = DateTime.UtcNow;
            if (feedback.Status == FeedbackStatus.Resolved)
            {
                feedback.Status = FeedbackStatus.InProgress;
            }
            feedback.UserLastReadAt = now;
            feedback.UpdatedAt = now;

            var message = new FeedbackMessage
            {
                FeedbackId = feedback.Id,
                SenderUserId = userId,
                IsFromAdmin = false,
                Content = trimmed,
                AttachmentUrls = uploadedUrls,
                CreatedAt = now
            };

            context.FeedbackMessages.Add(message);
            await context.SaveChangesAsync(cancellationToken);

            await notificationService.NotifyFeedbackUpdatedAsync(
                null,
                feedback.Id,
                notifyStaff: true,
                cancellationToken);

            var senderName = await context.Users
                .AsNoTracking()
                .Where(u => u.Id == userId)
                .Select(u => u.FullName)
                .FirstOrDefaultAsync(cancellationToken) ?? "Bạn";

            return new FeedbackMessageDto
            {
                Id = message.Id,
                IsFromAdmin = false,
                SenderName = senderName,
                Content = message.Content,
                AttachmentUrls = message.AttachmentUrls,
                CreatedAt = message.CreatedAt
            };
        }
        catch
        {
            if (uploadedUrls.Count > 0)
            {
                await TryCleanupUploadedFilesAsync(uploadedUrls);
            }
            throw;
        }
    }

    public Task<int> GetAdminUnreadCountAsync(CancellationToken cancellationToken = default)
    {
        return context.Feedbacks
            .AsNoTracking()
            .CountAsync(AdminUnreadPredicate, cancellationToken);
    }

    public async Task<AdminFeedbackListResponseDto> GetAdminFeedbacksAsync(
        AdminFeedbackQueryDto query,
        CancellationToken cancellationToken = default)
    {
        var allFeedbacks = context.Feedbacks.AsNoTracking();

        var statusCounts = await allFeedbacks
            .GroupBy(f => f.Status)
            .Select(g => new { Status = g.Key, Count = g.Count() })
            .ToListAsync(cancellationToken);

        var unreadCount = await allFeedbacks.CountAsync(AdminUnreadPredicate, cancellationToken);

        var summary = BuildSummaryCounts(statusCounts.Select(x => (x.Status, x.Count)), unreadCount);

        var filtered = allFeedbacks;

        if (query.Status.HasValue)
        {
            filtered = filtered.Where(f => f.Status == query.Status.Value);
        }

        if (query.Category.HasValue)
        {
            filtered = filtered.Where(f => f.Category == query.Category.Value);
        }

        if (query.OnlyUnread == true)
        {
            filtered = filtered.Where(AdminUnreadPredicate);
        }

        var source = query.Source?.Trim().ToLowerInvariant();
        if (source == "user")
        {
            filtered = filtered.Where(f => f.UserId != null);
        }
        else if (source == "anonymous")
        {
            filtered = filtered.Where(f => f.UserId == null);
        }

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.Trim().ToLowerInvariant();
            filtered = filtered.Where(f =>
                f.Content.ToLower().Contains(term) ||
                (f.ContactEmail != null && f.ContactEmail.ToLower().Contains(term)) ||
                (f.PageUrl != null && f.PageUrl.ToLower().Contains(term)) ||
                (f.User != null && (
                    f.User.FullName.ToLower().Contains(term) ||
                    (f.User.Email != null && f.User.Email.ToLower().Contains(term))
                )));
        }

        var pageNumber = Math.Max(1, query.PageNumber);
        var pageSize = query.PageSize;

        var totalItems = await filtered.CountAsync(cancellationToken);
        var rawRows = await filtered
            .OrderByDescending(f => f.UpdatedAt)
            .ThenByDescending(f => f.CreatedAt)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .Select(f => new
            {
                f.Id,
                f.UserId,
                UserFullName = f.User != null ? f.User.FullName : null,
                UserEmail = f.User != null ? f.User.Email : null,
                f.ContactEmail,
                f.Category,
                f.Status,
                f.Content,
                f.PageUrl,
                f.AttachmentUrls,
                MessageCount = f.Messages.Count(),
                HasAdminReply = f.Messages.Any(m => m.IsFromAdmin),
                IsUnread = f.AdminLastReadAt == null ||
                    f.Messages.Any(m => !m.IsFromAdmin && m.CreatedAt > f.AdminLastReadAt),
                f.CreatedAt,
                f.UpdatedAt
            })
            .ToListAsync(cancellationToken);

        var items = rawRows.Select(r => new AdminFeedbackItemDto
        {
            Id = r.Id,
            IsAnonymous = r.UserId == null,
            UserId = r.UserId,
            UserFullName = r.UserFullName,
            UserEmail = r.UserEmail,
            ContactEmail = r.ContactEmail,
            Category = r.Category,
            Status = r.Status,
            Content = r.Content,
            PageUrl = r.PageUrl,
            AttachmentCount = r.AttachmentUrls.Count,
            MessageCount = r.MessageCount,
            HasAdminReply = r.HasAdminReply,
            IsUnread = r.IsUnread,
            CreatedAt = r.CreatedAt,
            UpdatedAt = r.UpdatedAt
        }).ToList();

        return new AdminFeedbackListResponseDto
        {
            Page = new PagedResult<AdminFeedbackItemDto>(items, pageNumber, pageSize, totalItems),
            Summary = summary
        };
    }

    public async Task<AdminFeedbackDetailDto> GetAdminFeedbackDetailAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var detail = await QueryAdminDetailAsync(id, cancellationToken)
            ?? throw new NotFoundException("Không tìm thấy góp ý.");

        await context.Feedbacks
            .Where(f => f.Id == id)
            .ExecuteUpdateAsync(s => s.SetProperty(f => f.AdminLastReadAt, DateTime.UtcNow), cancellationToken);

        return detail;
    }

    public async Task<FeedbackMessagePageDto> GetAdminFeedbackMessagesAsync(
        Guid feedbackId,
        Guid? beforeId,
        int take = DefaultMessagePageSize,
        CancellationToken cancellationToken = default)
    {
        var exists = await context.Feedbacks
            .AsNoTracking()
            .AnyAsync(f => f.Id == feedbackId, cancellationToken);

        if (!exists)
        {
            throw new NotFoundException("Không tìm thấy góp ý.");
        }

        return await QueryFeedbackMessagesPageAsync(
            feedbackId,
            beforeId,
            take,
            viewerIsUser: false,
            cancellationToken);
    }

    public async Task<AdminFeedbackDetailDto> UpdateAdminFeedbackStatusAsync(
        Guid id,
        string adminUserId,
        UpdateFeedbackStatusDto dto,
        CancellationToken cancellationToken = default)
    {
        if (!Enum.IsDefined(dto.Status))
        {
            throw new AppException("Trạng thái xử lý không hợp lệ.", HttpStatusCode.BadRequest);
        }

        var feedback = await context.Feedbacks
            .FirstOrDefaultAsync(f => f.Id == id, cancellationToken)
            ?? throw new NotFoundException("Không tìm thấy góp ý.");

        var previousStatus = feedback.Status;
        var now = DateTime.UtcNow;
        feedback.Status = dto.Status;
        feedback.HandledById = adminUserId;
        feedback.AdminLastReadAt = now;
        feedback.UpdatedAt = now;

        await context.SaveChangesAsync(cancellationToken);

        if (feedback.UserId is not null && previousStatus != dto.Status)
        {
            await notificationService.SendPersonalNotificationAsync(
                feedback.UserId,
                NotificationType.FeedbackStatusChanged,
                "Góp ý đã đổi trạng thái",
                $"Góp ý của bạn đã được chuyển sang trạng thái \"{GetStatusLabel(dto.Status)}\".",
                actionUrl: $"/feedbacks?id={feedback.Id}",
                groupKey: $"feedback-status:{feedback.Id}",
                createdById: adminUserId,
                cancellationToken: cancellationToken);
        }

        await notificationService.NotifyFeedbackUpdatedAsync(
            feedback.UserId,
            feedback.Id,
            notifyStaff: true,
            cancellationToken);

        return await QueryAdminDetailAsync(id, cancellationToken)
            ?? throw new NotFoundException("Không tìm thấy góp ý.");
    }

    public async Task<AdminFeedbackDetailDto> AddAdminMessageAsync(
        Guid feedbackId,
        string adminUserId,
        CreateAdminFeedbackMessageFormDto dto,
        CancellationToken cancellationToken = default)
    {
        var trimmed = ValidateMessageInput(dto.Content, dto.Attachments);

        if (dto.Status.HasValue && !Enum.IsDefined(dto.Status.Value))
        {
            throw new AppException("Trạng thái xử lý không hợp lệ.", HttpStatusCode.BadRequest);
        }

        var feedback = await context.Feedbacks
            .FirstOrDefaultAsync(f => f.Id == feedbackId, cancellationToken)
            ?? throw new NotFoundException("Không tìm thấy góp ý.");

        if (feedback.UserId is null)
        {
            throw new AppException(
                "Không thể nhắn phản hồi trên app cho góp ý ẩn danh. Vui lòng liên hệ qua email (nếu có) và cập nhật trạng thái.",
                HttpStatusCode.BadRequest);
        }

        var uploadedUrls = await UploadValidatedAttachmentsAsync(dto.Attachments, cancellationToken);
        try
        {
            var now = DateTime.UtcNow;
            if (dto.Status.HasValue)
            {
                feedback.Status = dto.Status.Value;
            }
            else if (feedback.Status == FeedbackStatus.New)
            {
                feedback.Status = FeedbackStatus.InProgress;
            }

            feedback.HandledById = adminUserId;
            feedback.AdminLastReadAt = now;
            feedback.RepliedAt = now;
            feedback.UpdatedAt = now;

            context.FeedbackMessages.Add(new FeedbackMessage
            {
                FeedbackId = feedback.Id,
                SenderUserId = adminUserId,
                IsFromAdmin = true,
                Content = trimmed,
                AttachmentUrls = uploadedUrls,
                CreatedAt = now
            });

            await context.SaveChangesAsync(cancellationToken);

            var preview = trimmed.Length > 0
                ? (trimmed.Length > 120 ? $"{trimmed[..120]}..." : trimmed)
                : "Quản trị viên đã gửi hình ảnh phản hồi.";

            await notificationService.SendPersonalNotificationAsync(
                feedback.UserId,
                NotificationType.FeedbackReply,
                "Quản trị viên đã phản hồi góp ý",
                preview,
                actionUrl: $"/feedbacks?id={feedback.Id}",
                groupKey: $"feedback:{feedback.Id}",
                createdById: adminUserId,
                cancellationToken: cancellationToken);

            await notificationService.NotifyFeedbackUpdatedAsync(
                feedback.UserId,
                feedback.Id,
                notifyStaff: true,
                cancellationToken);

            return await QueryAdminDetailAsync(feedbackId, cancellationToken)
                ?? throw new NotFoundException("Không tìm thấy góp ý.");
        }
        catch
        {
            if (uploadedUrls.Count > 0)
            {
                await TryCleanupUploadedFilesAsync(uploadedUrls);
            }
            throw;
        }
    }

    public async Task DeleteAdminFeedbackAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var feedback = await context.Feedbacks
            .Include(f => f.Messages)
            .FirstOrDefaultAsync(f => f.Id == id, cancellationToken)
            ?? throw new NotFoundException("Không tìm thấy góp ý.");

        var urlsToDelete = feedback.AttachmentUrls
            .Concat(feedback.Messages.SelectMany(m => m.AttachmentUrls))
            .Distinct()
            .ToList();

        context.Feedbacks.Remove(feedback);
        await context.SaveChangesAsync(cancellationToken);

        if (urlsToDelete.Count > 0)
        {
            await storageService.DeleteRangeAsync(urlsToDelete, cancellationToken);
        }
    }

    private async Task<AdminFeedbackDetailDto?> QueryAdminDetailAsync(
        Guid id,
        CancellationToken cancellationToken)
    {
        var detail = await context.Feedbacks
            .AsNoTracking()
            .Where(f => f.Id == id)
            .Select(f => new AdminFeedbackDetailDto
            {
                Id = f.Id,
                IsAnonymous = f.UserId == null,
                UserId = f.UserId,
                UserFullName = f.User != null ? f.User.FullName : null,
                UserEmail = f.User != null ? f.User.Email : null,
                ContactEmail = f.ContactEmail,
                Category = f.Category,
                Status = f.Status,
                Content = f.Content,
                PageUrl = f.PageUrl,
                UserAgent = f.UserAgent,
                AttachmentUrls = f.AttachmentUrls,
                HandledByName = f.HandledBy != null ? f.HandledBy.FullName : null,
                RepliedAt = f.RepliedAt,
                CreatedAt = f.CreatedAt,
                UpdatedAt = f.UpdatedAt,
                TotalMessageCount = f.Messages.Count(),
                HasMoreMessages = f.Messages.Count() > DefaultMessagePageSize,
                Messages = f.Messages
                    .OrderByDescending(m => m.CreatedAt)
                    .ThenByDescending(m => m.Id)
                    .Take(DefaultMessagePageSize)
                    .Select(m => new FeedbackMessageDto
                    {
                        Id = m.Id,
                        IsFromAdmin = m.IsFromAdmin,
                        SenderName = m.IsFromAdmin
                            ? (m.SenderUser != null ? m.SenderUser.FullName : "Quản trị viên")
                            : (m.SenderUser != null ? m.SenderUser.FullName : "Người dùng"),
                        Content = m.Content,
                        AttachmentUrls = m.AttachmentUrls,
                        CreatedAt = m.CreatedAt
                    })
                    .ToList()
            })
            .FirstOrDefaultAsync(cancellationToken);

        detail?.Messages.Reverse();
        return detail;
    }

    private async Task<FeedbackMessagePageDto> QueryFeedbackMessagesPageAsync(
        Guid feedbackId,
        Guid? beforeId,
        int take,
        bool viewerIsUser,
        CancellationToken cancellationToken)
    {
        var pageSize = Math.Clamp(take, 1, 50);
        var query = context.FeedbackMessages
            .AsNoTracking()
            .Where(m => m.FeedbackId == feedbackId);

        if (beforeId.HasValue)
        {
            var anchor = await context.FeedbackMessages
                .AsNoTracking()
                .Where(m => m.FeedbackId == feedbackId && m.Id == beforeId.Value)
                .Select(m => new { m.CreatedAt, m.Id })
                .FirstOrDefaultAsync(cancellationToken);

            if (anchor is not null)
            {
                query = query.Where(m =>
                    m.CreatedAt < anchor.CreatedAt ||
                    (m.CreatedAt == anchor.CreatedAt && m.Id.CompareTo(anchor.Id) < 0));
            }
        }

        var raw = await query
            .OrderByDescending(m => m.CreatedAt)
            .ThenByDescending(m => m.Id)
            .Take(pageSize + 1)
            .Select(m => new FeedbackMessageDto
            {
                Id = m.Id,
                IsFromAdmin = m.IsFromAdmin,
                SenderName = m.IsFromAdmin
                    ? (m.SenderUser != null ? m.SenderUser.FullName : "Quản trị viên")
                    : (m.SenderUser != null ? m.SenderUser.FullName : (viewerIsUser ? "Bạn" : "Người dùng")),
                Content = m.Content,
                AttachmentUrls = m.AttachmentUrls,
                CreatedAt = m.CreatedAt
            })
            .ToListAsync(cancellationToken);

        var hasMore = raw.Count > pageSize;
        if (hasMore)
        {
            raw.RemoveAt(raw.Count - 1);
        }

        raw.Reverse();

        return new FeedbackMessagePageDto
        {
            Items = raw,
            HasMore = hasMore
        };
    }

    private static FeedbackSummaryCountsDto BuildSummaryCounts(
        IEnumerable<(FeedbackStatus Status, int Count)> statusCounts,
        int unreadCount)
    {
        var dict = statusCounts.ToDictionary(x => x.Status, x => x.Count);
        var newCount = dict.GetValueOrDefault(FeedbackStatus.New);
        var inProgressCount = dict.GetValueOrDefault(FeedbackStatus.InProgress);
        var resolvedCount = dict.GetValueOrDefault(FeedbackStatus.Resolved);
        var closedCount = dict.GetValueOrDefault(FeedbackStatus.Closed);

        return new FeedbackSummaryCountsDto
        {
            NewCount = newCount,
            InProgressCount = inProgressCount,
            ResolvedCount = resolvedCount,
            ClosedCount = closedCount,
            Total = newCount + inProgressCount + resolvedCount + closedCount,
            UnreadCount = unreadCount
        };
    }

    private async Task<List<string>> UploadValidatedAttachmentsAsync(
        List<IFormFile>? rawAttachments,
        CancellationToken cancellationToken)
    {
        var attachments = rawAttachments?.Where(f => f is not null).ToList() ?? [];
        if (attachments.Count == 0) return [];

        await ValidateAttachmentsAsync(attachments, cancellationToken);

        var uploadedUrls = new List<string>(attachments.Count);
        try
        {
            foreach (var file in attachments)
            {
                var url = await storageService.UploadAsync(file, FeedbackStorageFolder, cancellationToken);
                uploadedUrls.Add(url);
            }
            return uploadedUrls;
        }
        catch
        {
            if (uploadedUrls.Count > 0)
            {
                await TryCleanupUploadedFilesAsync(uploadedUrls);
            }
            throw;
        }
    }

    private static string? NormalizeContactEmail(string? currentUserId, string? rawEmail)
    {
        if (currentUserId is not null || string.IsNullOrWhiteSpace(rawEmail))
        {
            return null;
        }

        var trimmed = rawEmail.Trim();
        if (trimmed.Length > 254 || !MailAddress.TryCreate(trimmed, out var parsed) || !string.Equals(parsed.Address, trimmed, StringComparison.OrdinalIgnoreCase))
        {
            throw new AppException("Email liên hệ không đúng định dạng.", HttpStatusCode.BadRequest);
        }

        return trimmed;
    }

    private static async Task ValidateAttachmentsAsync(
        List<IFormFile> files,
        CancellationToken cancellationToken)
    {
        if (files.Count > MaxAttachmentCount)
        {
            throw new AppException($"Chỉ được đính kèm tối đa {MaxAttachmentCount} ảnh.", HttpStatusCode.BadRequest);
        }

        foreach (var file in files)
        {
            if (file.Length <= 0 || file.Length > MaxAttachmentBytes)
            {
                throw new AppException("Mỗi ảnh đính kèm phải có dung lượng từ 1 byte đến 5 MB.", HttpStatusCode.BadRequest);
            }

            if (!await HasSupportedImageSignatureAsync(file, cancellationToken))
            {
                throw new AppException("Chỉ hỗ trợ ảnh chụp màn hình định dạng JPEG, PNG hoặc WebP.", HttpStatusCode.BadRequest);
            }
        }
    }

    private static async Task<bool> HasSupportedImageSignatureAsync(
        IFormFile file,
        CancellationToken cancellationToken)
    {
        var header = new byte[12];
        await using var stream = file.OpenReadStream();
        var totalRead = 0;
        while (totalRead < header.Length)
        {
            var read = await stream.ReadAsync(header.AsMemory(totalRead, header.Length - totalRead), cancellationToken);
            if (read == 0) break;
            totalRead += read;
        }

        if (totalRead < 3) return false;

        if (header[0] == 0xFF && header[1] == 0xD8 && header[2] == 0xFF)
        {
            return true;
        }

        if (totalRead >= 8 &&
            header[0] == 0x89 && header[1] == 0x50 && header[2] == 0x4E && header[3] == 0x47 &&
            header[4] == 0x0D && header[5] == 0x0A && header[6] == 0x1A && header[7] == 0x0A)
        {
            return true;
        }

        if (totalRead >= 12 &&
            header[0] == 0x52 && header[1] == 0x49 && header[2] == 0x46 && header[3] == 0x46 &&
            header[8] == 0x57 && header[9] == 0x45 && header[10] == 0x42 && header[11] == 0x50)
        {
            return true;
        }

        return false;
    }

    private async Task TryCleanupUploadedFilesAsync(IEnumerable<string> urls)
    {
        try
        {
            await storageService.DeleteRangeAsync(urls, CancellationToken.None);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Không thể dọn các tệp ảnh R2 sau khi lưu góp ý thất bại.");
        }
    }

    private static string ValidateMessageInput(string? rawContent, IEnumerable<IFormFile>? attachments)
    {
        var trimmed = rawContent?.Trim() ?? string.Empty;
        if (trimmed.Length > 2000)
        {
            throw new AppException("Nội dung phản hồi tối đa 2000 ký tự.", HttpStatusCode.BadRequest);
        }

        var hasAttachments = attachments?.Any(f => f is not null) == true;
        if (trimmed.Length == 0 && !hasAttachments)
        {
            throw new AppException("Vui lòng nhập nội dung hoặc đính kèm ít nhất 1 ảnh.", HttpStatusCode.BadRequest);
        }

        return trimmed;
    }

    private static string GetStatusLabel(FeedbackStatus status) => status switch
    {
        FeedbackStatus.New => "Mới tiếp nhận",
        FeedbackStatus.InProgress => "Đang xử lý",
        FeedbackStatus.Resolved => "Đã giải quyết",
        FeedbackStatus.Closed => "Đã đóng",
        _ => status.ToString()
    };
}
