using PracticeEnglish.Api.DTOs.Common;
using PracticeEnglish.Api.DTOs.Feedbacks;

namespace PracticeEnglish.Api.Interfaces;

public interface IFeedbackService
{
    Task<FeedbackSubmitResultDto> SubmitFeedbackAsync(
        string? currentUserId,
        CreateFeedbackFormDto dto,
        string? userAgent,
        CancellationToken cancellationToken = default);

    Task<MyFeedbackListResponseDto> GetMyFeedbacksAsync(
        string userId,
        MyFeedbackQueryDto query,
        CancellationToken cancellationToken = default);

    Task<MyFeedbackDetailDto> GetMyFeedbackDetailAsync(
        string userId,
        Guid id,
        CancellationToken cancellationToken = default);

    Task<FeedbackMessagePageDto> GetMyFeedbackMessagesAsync(
        string userId,
        Guid feedbackId,
        Guid? beforeId,
        int take = 10,
        CancellationToken cancellationToken = default);

    Task<FeedbackMessageDto> AddUserMessageAsync(
        string userId,
        Guid feedbackId,
        CreateFeedbackMessageFormDto dto,
        CancellationToken cancellationToken = default);

    Task<AdminFeedbackListResponseDto> GetAdminFeedbacksAsync(
        AdminFeedbackQueryDto query,
        CancellationToken cancellationToken = default);

    Task<int> GetAdminUnreadCountAsync(CancellationToken cancellationToken = default);

    Task<AdminFeedbackDetailDto> GetAdminFeedbackDetailAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    Task<FeedbackMessagePageDto> GetAdminFeedbackMessagesAsync(
        Guid feedbackId,
        Guid? beforeId,
        int take = 10,
        CancellationToken cancellationToken = default);

    Task<AdminFeedbackDetailDto> UpdateAdminFeedbackStatusAsync(
        Guid id,
        string adminUserId,
        UpdateFeedbackStatusDto dto,
        CancellationToken cancellationToken = default);

    Task<AdminFeedbackDetailDto> AddAdminMessageAsync(
        Guid feedbackId,
        string adminUserId,
        CreateAdminFeedbackMessageFormDto dto,
        CancellationToken cancellationToken = default);

    Task DeleteAdminFeedbackAsync(
        Guid id,
        CancellationToken cancellationToken = default);
}
