using FluentAssertions;
using PracticeEnglish.Api.Exceptions;
using PracticeEnglish.Api.Services;
using Xunit;

namespace PracticeEnglish.Api.Tests;

public class NotificationValidationUnitTests
{
    [Theory]
    [InlineData(null, null)]
    [InlineData("", null)]
    [InlineData("   ", null)]
    [InlineData("/feedbacks", "/feedbacks")]
    [InlineData("  /feedbacks?id=12345  ", "/feedbacks?id=12345")]
    [InlineData("/credits", "/credits")]
    [InlineData("/toeic/lr?tab=all", "/toeic/lr?tab=all")]
    public void NormalizeAndValidateActionUrl_WithSafeRelativeUrls_ReturnsNormalized(
        string? input,
        string? expected)
    {
        var result = NotificationService.NormalizeAndValidateActionUrl(input);
        result.Should().Be(expected);
    }

    [Theory]
    [InlineData("https://evil.com/phishing")]
    [InlineData("http://localhost:3000/feedbacks")]
    [InlineData("//evil.com/redirect")]
    [InlineData("/\\evil.com/redirect")]
    [InlineData("javascript:alert(1)")]
    [InlineData("feedbacks")]
    [InlineData("/feedbacks\r\nSet-Cookie: a=b")]
    public void NormalizeAndValidateActionUrl_WithUnsafeOrExternalUrls_ThrowsAppException(string input)
    {
        var act = () => NotificationService.NormalizeAndValidateActionUrl(input);
        act.Should().Throw<AppException>();
    }

    [Fact]
    public void NormalizeAndValidateActionUrl_WhenExceedsMaxLength_ThrowsAppException()
    {
        var longPath = "/" + new string('a', 500);
        var act = () => NotificationService.NormalizeAndValidateActionUrl(longPath);
        act.Should().Throw<AppException>()
            .Where(e => e.Message.Contains("500"));
    }

    [Fact]
    public void StudyPresenceTracker_GetUserConnectionIds_ReturnsOnlyMatchingUserConnections()
    {
        using var tracker = new StudyPresenceTracker();
        tracker.RegisterOnlineVisitor("conn-admin-1", "admin-1", isGuest: false);
        tracker.RegisterOnlineVisitor("conn-admin-2", "admin-1", isGuest: false);
        tracker.RegisterOnlineVisitor("conn-user-1", "user-2", isGuest: false);
        tracker.RegisterOnlineVisitor("conn-guest-1", "guest:g1", isGuest: true);

        var adminConnections = tracker.GetUserConnectionIds("admin-1");
        adminConnections.Should().BeEquivalentTo(["conn-admin-1", "conn-admin-2"]);

        tracker.GetUserConnectionIds("missing-user").Should().BeEmpty();
        tracker.GetUserConnectionIds("guest:g1").Should().BeEmpty();
    }
}
