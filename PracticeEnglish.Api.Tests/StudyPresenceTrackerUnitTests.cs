using FluentAssertions;
using PracticeEnglish.Api.Services;
using Xunit;

namespace PracticeEnglish.Api.Tests;

public class StudyPresenceTrackerUnitTests
{
    [Fact]
    public void MultiTabSameLearner_CountsAsSingleOnlineLearnerAndSwitchesToLatestModule()
    {
        using var tracker = new StudyPresenceTracker();

        tracker.RegisterStudyConnection("conn-1", "user-1", isGuest: false, module: "toeic_lr");
        Thread.Sleep(2);
        tracker.RegisterStudyConnection("conn-2", "user-1", isGuest: false, module: "srs");

        var snapshotBothOpen = tracker.GetSnapshot();
        snapshotBothOpen.OnlineUsersNow.Should().Be(1);
        snapshotBothOpen.OnlineLearnersNow.Should().Be(1);
        snapshotBothOpen.OnlineGuestsNow.Should().Be(0);
        snapshotBothOpen.OnlineByModule.Should().ContainKey("srs").WhoseValue.Should().Be(1);
        snapshotBothOpen.OnlineByModule.Should().NotContainKey("toeic_lr");

        // Đóng tab 2 -> vẫn còn tab 1 đang học toeic_lr
        tracker.RemovePresenceConnection("conn-2");
        var snapshotOneLeft = tracker.GetSnapshot();
        snapshotOneLeft.OnlineLearnersNow.Should().Be(1);
        snapshotOneLeft.OnlineByModule.Should().ContainKey("toeic_lr").WhoseValue.Should().Be(1);

        // Đóng nốt tab 1 -> về 0 tức thì
        tracker.RemovePresenceConnection("conn-1");
        var snapshotEmpty = tracker.GetSnapshot();
        snapshotEmpty.OnlineUsersNow.Should().Be(0);
        snapshotEmpty.OnlineLearnersNow.Should().Be(0);
        snapshotEmpty.OnlineByModule.Should().BeEmpty();
    }

    [Fact]
    public void BrowseGuestAndAllRoles_CountAllExceptCurrentViewer()
    {
        using var tracker = new StudyPresenceTracker();

        // Viewer hiện tại (admin-1) đang mở Admin Dashboard
        tracker.RegisterOnlineVisitor("notif-admin1", "admin-1", isGuest: false);

        // User có chức (staff-2) đang làm bài TOEIC
        tracker.RegisterOnlineVisitor("notif-staff2", "staff-2", isGuest: false);
        tracker.RegisterStudyConnection("study-staff2", "staff-2", isGuest: false, module: "toeic_lr");

        // Khách ẩn danh 1 đang lướt trang (chỉ tính online, không tính đang học)
        tracker.RegisterStudyConnection("guest-browse", "guest:g_browse123", isGuest: true, module: "browse");

        // Khách ẩn danh 2 đang học speaking
        tracker.RegisterStudyConnection("guest-study", "guest:g_study123", isGuest: true, module: "speaking");

        // Tính cho admin-1: đếm tất (staff-2 + 2 guest) trừ admin-1
        var forAdmin1 = tracker.GetSnapshot(excludeActorKey: "admin-1");
        forAdmin1.OnlineUsersNow.Should().Be(3);
        forAdmin1.OnlineLearnersNow.Should().Be(2);
        forAdmin1.OnlineGuestsNow.Should().Be(1);
        forAdmin1.OnlineByModule["toeic_lr"].Should().Be(1);
        forAdmin1.OnlineByModule["speaking"].Should().Be(1);

        // Khách 1 chuyển sang học srs -> đang học tăng thành 3, khách đang học = 2
        tracker.UpdateStudyModule("guest-browse", "srs");
        var afterGuestStarts = tracker.GetSnapshot(excludeActorKey: "admin-1");
        afterGuestStarts.OnlineLearnersNow.Should().Be(3);
        afterGuestStarts.OnlineGuestsNow.Should().Be(2);
        afterGuestStarts.OnlineByModule["srs"].Should().Be(1);

        tracker.IsUserOnline("admin-1").Should().BeTrue();
        tracker.IsUserOnline("staff-2").Should().BeTrue();
        tracker.GetOnlineUserIds().Should().BeEquivalentTo(["admin-1", "staff-2"]);
    }
}
