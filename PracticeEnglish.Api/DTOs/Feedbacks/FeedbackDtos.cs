using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;
using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.DTOs.Feedbacks;

public class CreateFeedbackFormDto
{
    public FeedbackCategory Category { get; set; } = FeedbackCategory.BugReport;

    [Required(ErrorMessage = "Nội dung góp ý không được để trống.")]
    [StringLength(3000, MinimumLength = 5, ErrorMessage = "Nội dung góp ý phải từ 5 đến 3000 ký tự.")]
    public string Content { get; set; } = string.Empty;

    [MaxLength(254, ErrorMessage = "Email liên hệ tối đa 254 ký tự.")]
    public string? ContactEmail { get; set; }

    [MaxLength(500, ErrorMessage = "Đường dẫn trang tối đa 500 ký tự.")]
    public string? PageUrl { get; set; }

    // Trường honeypot bẫy bot tự điền form; người dùng thật luôn để trống
    public string? Website { get; set; }

    public List<IFormFile>? Attachments { get; set; }
}

public class FeedbackSubmitResultDto
{
    public Guid Id { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class FeedbackMessageDto
{
    public Guid Id { get; set; }
    public bool IsFromAdmin { get; set; }
    public string SenderName { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public List<string> AttachmentUrls { get; set; } = [];
    public DateTime CreatedAt { get; set; }
}

public class FeedbackMessagePageDto
{
    public List<FeedbackMessageDto> Items { get; set; } = [];
    public bool HasMore { get; set; }
}

public class CreateFeedbackMessageFormDto
{
    [MaxLength(2000, ErrorMessage = "Nội dung phản hồi tối đa 2000 ký tự.")]
    public string? Content { get; set; }

    public List<IFormFile>? Attachments { get; set; }
}

public class CreateAdminFeedbackMessageFormDto : CreateFeedbackMessageFormDto
{
    public FeedbackStatus? Status { get; set; }
}

public class UpdateFeedbackStatusDto
{
    public FeedbackStatus Status { get; set; }
}

public class MyFeedbackItemDto
{
    public Guid Id { get; set; }
    public FeedbackCategory Category { get; set; }
    public FeedbackStatus Status { get; set; }
    public string Content { get; set; } = string.Empty;
    public string? PageUrl { get; set; }
    public List<string> AttachmentUrls { get; set; } = [];
    public int MessageCount { get; set; }
    public bool HasAdminReply { get; set; }
    public bool IsUnread { get; set; }
    public string? LastMessagePreview { get; set; }
    public DateTime? LastMessageAt { get; set; }
    public DateTime? RepliedAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class MyFeedbackDetailDto
{
    public Guid Id { get; set; }
    public FeedbackCategory Category { get; set; }
    public FeedbackStatus Status { get; set; }
    public string Content { get; set; } = string.Empty;
    public string? PageUrl { get; set; }
    public List<string> AttachmentUrls { get; set; } = [];
    public List<FeedbackMessageDto> Messages { get; set; } = [];
    public int TotalMessageCount { get; set; }
    public bool HasMoreMessages { get; set; }
    public DateTime? RepliedAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class MyFeedbackQueryDto : PaginationParams
{
    public FeedbackStatus? Status { get; set; }
    public bool? OnlyUnread { get; set; }
}

public class MyFeedbackListResponseDto
{
    public PagedResult<MyFeedbackItemDto> Page { get; set; } = new();
    public FeedbackSummaryCountsDto Summary { get; set; } = new();
}

public class AdminFeedbackQueryDto : PaginationParams
{
    public FeedbackStatus? Status { get; set; }
    public FeedbackCategory? Category { get; set; }
    public string? Source { get; set; }
    public string? Search { get; set; }
    public bool? OnlyUnread { get; set; }
}

public class FeedbackSummaryCountsDto
{
    public int Total { get; set; }
    public int NewCount { get; set; }
    public int InProgressCount { get; set; }
    public int ResolvedCount { get; set; }
    public int ClosedCount { get; set; }
    public int UnreadCount { get; set; }
}

public class AdminFeedbackItemDto
{
    public Guid Id { get; set; }
    public bool IsAnonymous { get; set; }
    public string? UserId { get; set; }
    public string? UserFullName { get; set; }
    public string? UserEmail { get; set; }
    public string? ContactEmail { get; set; }
    public FeedbackCategory Category { get; set; }
    public FeedbackStatus Status { get; set; }
    public string Content { get; set; } = string.Empty;
    public string? PageUrl { get; set; }
    public int AttachmentCount { get; set; }
    public int MessageCount { get; set; }
    public bool HasAdminReply { get; set; }
    public bool IsUnread { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class AdminFeedbackDetailDto
{
    public Guid Id { get; set; }
    public bool IsAnonymous { get; set; }
    public string? UserId { get; set; }
    public string? UserFullName { get; set; }
    public string? UserEmail { get; set; }
    public string? ContactEmail { get; set; }
    public FeedbackCategory Category { get; set; }
    public FeedbackStatus Status { get; set; }
    public string Content { get; set; } = string.Empty;
    public string? PageUrl { get; set; }
    public string? UserAgent { get; set; }
    public List<string> AttachmentUrls { get; set; } = [];
    public List<FeedbackMessageDto> Messages { get; set; } = [];
    public int TotalMessageCount { get; set; }
    public bool HasMoreMessages { get; set; }
    public string? HandledByName { get; set; }
    public DateTime? RepliedAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class AdminFeedbackListResponseDto
{
    public PagedResult<AdminFeedbackItemDto> Page { get; set; } = new();
    public FeedbackSummaryCountsDto Summary { get; set; } = new();
}
