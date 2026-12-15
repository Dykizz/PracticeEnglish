"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { QueryClient, useQueryClient } from "@tanstack/react-query";
import {
  HubConnection,
  HubConnectionBuilder,
  LogLevel,
} from "@microsoft/signalr";
import { toast } from "sonner";
import { audioJobKeys } from "@/hooks/useAudioJob";
import { buildHubUrl, getAccessToken } from "@/lib/api-client";
import {
  AdminAnalyticsOverviewDto,
  isStudyPracticeRoute,
  LiveLearnersSnapshotDto,
} from "@/services/analytics-service";
import { notificationService } from "@/services/notification-service";
import { useAuthStore } from "@/store/use-auth-store";
import { useNotificationUiStore } from "@/store/use-notification-ui-store";
import {
  AdminUserDetailDto,
  AdminUserListItemDto,
} from "@/types/account";
import { PagedResult } from "@/types/api";
import { AudioJobStatusDto, isAudioJobRunning } from "@/types/audio-job";
import {
  ForceLogoutEventDto,
  isSafeRelativeUrl,
  NotificationItemDto,
  NotificationType,
} from "@/types/notification";

function handleNotificationReceived(
  notification: NotificationItemDto,
  currentPath: string,
  queryClient: QueryClient,
  navigate: (url: string) => void
) {
  const activeFeedbackId = useNotificationUiStore.getState().activeFeedbackId;
  const isTabVisible =
    typeof document !== "undefined" && document.visibilityState === "visible";

  const isViewingThisFeedbackChat =
    Boolean(activeFeedbackId) &&
    isTabVisible &&
    (notification.type === NotificationType.FeedbackReply ||
      notification.type === NotificationType.FeedbackStatusChanged) &&
    notification.actionUrl === `/feedbacks?id=${activeFeedbackId}`;

  if (isViewingThisFeedbackChat) {
    void notificationService
      .markAsRead(notification.id)
      .then(() => queryClient.invalidateQueries({ queryKey: ["notifications"] }))
      .catch(() => {});
    return;
  }

  void queryClient.invalidateQueries({ queryKey: ["notifications"] });
  void queryClient.invalidateQueries({
    queryKey: ["admin", "notifications", "list"],
  });

  if (notification.type === NotificationType.CreditAdjusted) {
    void queryClient.invalidateQueries({ queryKey: ["credits", "me"] });
  }

  if (isStudyPracticeRoute(currentPath)) {
    return;
  }

  const safeActionUrl = isSafeRelativeUrl(notification.actionUrl)
    ? notification.actionUrl
    : undefined;

  toast(notification.title, {
    description: notification.content,
    action: safeActionUrl
      ? {
          label: "Xem",
          onClick: () => navigate(safeActionUrl),
        }
      : undefined,
  });
}

function applyLiveLearnersSnapshot(
  queryClient: QueryClient,
  snapshot: LiveLearnersSnapshotDto
) {
  queryClient.setQueriesData<AdminAnalyticsOverviewDto>(
    { queryKey: ["admin", "analytics", "overview"] },
    (old) =>
      old
        ? {
            ...old,
            onlineUsersNow: snapshot.onlineUsersNow,
            onlineLearnersNow: snapshot.onlineLearnersNow,
            onlineGuestsNow: snapshot.onlineGuestsNow,
            onlineByModule: snapshot.onlineByModule,
          }
        : old
  );
}

function applyUserOnlineChanged(
  queryClient: QueryClient,
  targetUserId: string,
  isOnline: boolean
) {
  queryClient.setQueriesData<PagedResult<AdminUserListItemDto> | AdminUserDetailDto>(
    { queryKey: ["admin", "users"] },
    (old) => {
      if (!old) return old;

      if ("items" in old && Array.isArray(old.items)) {
        const hasUser = old.items.some((u) => u.id === targetUserId);
        if (!hasUser) return old;
        return {
          ...old,
          items: old.items.map((u) =>
            u.id === targetUserId ? { ...u, isOnline } : u
          ),
        };
      }

      if ("id" in old && old.id === targetUserId) {
        return { ...old, isOnline };
      }

      return old;
    }
  );
}

function applyAudioJobUpdated(queryClient: QueryClient, job: AudioJobStatusDto) {
  queryClient.setQueryData<AudioJobStatusDto | null>(
    audioJobKeys.byTarget(job.targetType, job.targetId),
    job
  );

  queryClient.setQueriesData<AudioJobStatusDto[]>(
    { queryKey: [...audioJobKeys.all, "active"] },
    (old) => {
      if (!old) return old;
      const withoutJob = old.filter((item) => item.jobId !== job.jobId);
      return isAudioJobRunning(job.status) ? [job, ...withoutJob] : withoutJob;
    }
  );
}

export function NotificationRealtimeProvider() {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAuthLoading = useAuthStore((s) => s.isLoading);
  const userId = useAuthStore((s) => s.user?.id);

  const routerRef = useRef(router);
  const pathnameRef = useRef(pathname);
  useEffect(() => {
    routerRef.current = router;
    pathnameRef.current = pathname;
  }, [router, pathname]);

  useEffect(() => {
    if (isAuthLoading || !isAuthenticated || !userId) {
      return;
    }

    let isDisposed = false;
    const connection: HubConnection = new HubConnectionBuilder()
      .withUrl(buildHubUrl("/hubs/notifications"), {
        accessTokenFactory: () => getAccessToken() ?? "",
      })
      .withAutomaticReconnect([0, 2000, 5000, 15000, 30000])
      .configureLogging(LogLevel.Warning)
      .build();

    const syncRealtimeQueries = () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
      void queryClient.invalidateQueries({
        queryKey: ["admin", "notifications", "list"],
      });
      void queryClient.invalidateQueries({ queryKey: ["feedbacks", "mine"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "feedbacks"] });
      void queryClient.invalidateQueries({
        queryKey: ["admin", "analytics", "overview"],
      });
      void queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      void queryClient.invalidateQueries({ queryKey: audioJobKeys.all });
    };

    connection.on("NotificationReceived", (notification: NotificationItemDto) => {
      handleNotificationReceived(
        notification,
        pathnameRef.current,
        queryClient,
        (url) => routerRef.current.push(url)
      );
    });

    connection.on("FeedbackUpdated", () => {
      void queryClient.invalidateQueries({ queryKey: ["feedbacks", "mine"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "feedbacks"] });
    });

    connection.on("LiveLearnersUpdated", (snapshot: LiveLearnersSnapshotDto) => {
      applyLiveLearnersSnapshot(queryClient, snapshot);
    });

    connection.on("UserOnlineChanged", (targetUserId: string, isOnline: boolean) => {
      applyUserOnlineChanged(queryClient, targetUserId, isOnline);
    });

    connection.on("AudioJobUpdated", (job: AudioJobStatusDto) => {
      applyAudioJobUpdated(queryClient, job);
    });

    connection.on("ForceLogout", (payload: ForceLogoutEventDto) => {
      useAuthStore.getState().logoutState();
      const reason =
        payload?.reason || "Phiên đăng nhập của bạn đã hết hiệu lực.";
      toast.error(reason);

      if (payload?.isAccountLocked) {
        routerRef.current.replace(
          `/account-locked?reason=${encodeURIComponent(reason)}`
        );
      } else {
        routerRef.current.replace("/");
      }
    });

    connection.onreconnected(() => {
      syncRealtimeQueries();
    });

    connection.start().catch(() => {
      if (!isDisposed) {
        // automaticReconnect đảm bảo tự kết nối lại khi mạng ổn định
      }
    });

    return () => {
      isDisposed = true;
      void connection.stop();
    };
  }, [isAuthLoading, isAuthenticated, userId, queryClient]);

  return null;
}
