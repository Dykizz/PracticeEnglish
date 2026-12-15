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

const STUDY_ROUTE_MODULE_RULES: ReadonlyArray<
  readonly [pattern: RegExp, module: StudyActivityModule]
> = [
  [/^\/toeic\/lr\/[^/]+$/, "toeic_lr"],
  [/^\/toeic\/wrong-answers\/drill(?:\/|$)/, "toeic_drill"],
  [/^\/toeic\/dictation\/[^/]+$/, "toeic_dictation"],
  [/^\/decks\/study(?:\/|$)/, "srs"],
  [/^\/articles\/[^/]+$/, "article"],
  [/^\/picture-practice\/[^/]+$/, "picture"],
  [/^\/speaking-practice\/[^/]+$/, "speaking"],
];

export function resolveStudyModule(
  pathname: string
): StudyActivityModule | null {
  const matched = STUDY_ROUTE_MODULE_RULES.find(([pattern]) =>
    pattern.test(pathname)
  );
  return matched ? matched[1] : null;
}

export function isStudyPracticeRoute(pathname: string): boolean {
  return resolveStudyModule(pathname) !== null;
}

export interface AdminDailyAnalyticsPointDto {
  date: string;
  registrations: number;
  activeUsers: number;
  studyMinutes: number;
}

export interface LiveLearnersSnapshotDto {
  onlineUsersNow: number;
  onlineLearnersNow: number;
  onlineGuestsNow: number;
  onlineByModule: Record<string, number>;
}

export interface AdminAnalyticsOverviewDto {
  onlineUsersNow: number;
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
