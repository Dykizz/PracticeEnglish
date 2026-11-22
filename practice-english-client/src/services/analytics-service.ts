import { apiClient } from "@/lib/api-client";
import { ApiResponse } from "@/types/api";

export type StudyActivityModule =
  | "toeic_lr"
  | "toeic_dictation"
  | "toeic_drill"
  | "srs"
  | "article"
  | "picture"
  | "speaking";

export interface AdminDailyAnalyticsPointDto {
  date: string;
  registrations: number;
  activeUsers: number;
  studyMinutes: number;
}

export interface AdminAnalyticsOverviewDto {
  onlineLearnersNow: number;
  onlineGuestsNow: number;
  onlineByModule: Record<string, number>;
  registrationsToday: number;
  registrationsYesterday: number;
  activeUsersToday: number;
  activeUsersYesterday: number;
  activeUsers7Days: number;
  activeLearnersToday: number;
  totalStudyMinutesToday: number;
  guestStudyMinutesToday: number;
  avgStudyMinutesPerLearnerToday: number;
  totalReviewsToday: number;
  dailySeries: AdminDailyAnalyticsPointDto[];
}

export const analyticsService = {
  async sendHeartbeat(
    module: StudyActivityModule,
    elapsedSeconds = 30,
    guestId?: string,
    timezoneOffsetMinutes = -new Date().getTimezoneOffset()
  ): Promise<void> {
    await apiClient.post<ApiResponse>("/analytics/heartbeat", {
      module,
      elapsedSeconds,
      timezoneOffsetMinutes,
      ...(guestId ? { guestId } : {}),
    });
  },

  async getAdminOverview({
    days = 7,
    from,
    to,
    tzOffset = -new Date().getTimezoneOffset(),
  }: {
    days?: number;
    from?: string;
    to?: string;
    tzOffset?: number;
  } = {}): Promise<AdminAnalyticsOverviewDto> {
    const res = await apiClient.get<ApiResponse<AdminAnalyticsOverviewDto>>(
      "/admin/analytics/overview",
      {
        params: from && to ? { from, to, tzOffset } : { days, tzOffset },
      }
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || "Không thể tải số liệu hệ thống.");
    }
    return res.data.data;
  },
};
