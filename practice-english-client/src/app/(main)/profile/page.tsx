"use client";

import { useState } from "react";
import { useProfile } from "./hooks/useProfile";
import { useUserSessions } from "./hooks/useUserSessions";
import { AccountProfileDto, UserSessionDto } from "@/types/account";
import { useAuthStore } from "@/store/use-auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatDate } from "@/lib/utils";

const DAILY_GOAL_PRESETS = [10, 20, 30, 50];

export default function ProfilePage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const authLoading = useAuthStore((s) => s.isLoading);
  const { profile, isLoading, isError, refetch, updateProfile, isUpdating } =
    useProfile();

  if (authLoading || isLoading) {
    return (
      <div className="max-w-5xl mx-auto py-8 px-4 space-y-6">
        <Skeleton className="h-44 w-full rounded-3xl" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Skeleton className="lg:col-span-7 h-72 rounded-3xl" />
          <Skeleton className="lg:col-span-5 h-72 rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center space-y-3">
        <h1 className="text-xl font-bold">Bạn chưa đăng nhập</h1>
        <p className="text-sm text-muted-foreground">
          Vui lòng đăng nhập bằng Google ở thanh tiêu đề để xem và chỉnh sửa hồ
          sơ cá nhân.
        </p>
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center space-y-4">
        <p className="text-sm text-destructive font-medium">
          Không thể tải thông tin tài khoản.
        </p>
        <Button variant="outline" onClick={() => refetch()} className="rounded-xl">
          Thử lại
        </Button>
      </div>
    );
  }

  const displayInitial = (profile.fullName || profile.email || "?")
    .trim()
    .charAt(0)
    .toUpperCase();
  const effectiveDailyGoal = profile.dailyGoal > 0 ? profile.dailyGoal : 20;

  return (
    <div className="max-w-5xl mx-auto py-6 sm:py-8 px-4 space-y-6 pb-12">
      {/* Header hồ sơ tổng quan */}
      <Card className="rounded-3xl border-border/70 shadow-xs">
        <CardContent className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4 sm:gap-5 min-w-0">
            {profile.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatarUrl}
                alt={profile.fullName || profile.email}
                referrerPolicy="no-referrer"
                className="size-16 sm:size-20 rounded-full ring-2 ring-primary/20 object-cover shrink-0"
              />
            ) : (
              <div className="size-16 sm:size-20 rounded-full bg-gradient-to-br from-primary to-emerald-600 text-white ring-2 ring-primary/20 flex items-center justify-center text-2xl font-bold shrink-0">
                {displayInitial}
              </div>
            )}

            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight truncate">
                  {profile.fullName || profile.email}
                </h1>
                <Badge
                  variant={profile.isActive ? "outline" : "destructive"}
                  className={
                    profile.isActive
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                      : undefined
                  }
                >
                  {profile.isActive ? "Đang hoạt động" : "Đã khóa"}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground truncate">
                {profile.email}
              </p>
              <p className="text-xs text-muted-foreground">
                Ảnh đại diện được đồng bộ tự động từ tài khoản Google khi đăng nhập.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:flex items-center gap-3 w-full md:w-auto shrink-0">
            <div className="rounded-2xl border border-border/60 bg-muted/30 px-4 py-2.5 text-center min-w-[105px]">
              <span className="text-[11px] font-medium text-muted-foreground block">
                Mục tiêu ngày
              </span>
              <span className="text-base font-bold text-foreground">
                {effectiveDailyGoal} thẻ
              </span>
            </div>
            <div className="rounded-2xl border border-border/60 bg-muted/30 px-4 py-2.5 text-center min-w-[95px]">
              <span className="text-[11px] font-medium text-muted-foreground block">
                Cấp bậc
              </span>
              <span className="text-base font-bold text-primary">
                Lv.{profile.hierarchyLevel}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lưới 2 cột: Cài đặt cá nhân + Vai trò & Hoạt động */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7">
          <ProfileEditForm
            key={`${profile.id}-${profile.fullName}-${effectiveDailyGoal}`}
            profile={profile}
            initialDailyGoal={effectiveDailyGoal}
            isUpdating={isUpdating}
            onSave={updateProfile}
          />
        </div>

        <Card className="lg:col-span-5 rounded-3xl border-border/70 shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-bold">
              Vai trò & Hoạt động
            </CardTitle>
            <CardDescription>
              Quyền hạn và mốc thời gian sử dụng tài khoản.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
                Vai trò được gán
              </span>
              <div className="space-y-2">
                {profile.roles.map((role) => (
                  <div
                    key={role.id}
                    className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/20 px-3.5 py-2.5 text-sm"
                  >
                    <span className="font-semibold text-foreground">
                      {role.displayName}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      Lv.{role.hierarchyLevel}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-border/60 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">
                  Ngày tham gia
                </span>
                <span className="font-medium">
                  {formatDate(profile.createdAt)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">
                  Đăng nhập gần nhất
                </span>
                <span className="font-medium">
                  {profile.lastLoginAt
                    ? formatDate(profile.lastLoginAt)
                    : "Chưa ghi nhận"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <ActiveSessionsSection />
    </div>
  );
}

function ProfileEditForm({
  profile,
  initialDailyGoal,
  isUpdating,
  onSave,
}: {
  profile: AccountProfileDto;
  initialDailyGoal: number;
  isUpdating: boolean;
  onSave: (payload: { fullName: string; dailyGoal: number }) => Promise<unknown>;
}) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [dailyGoal, setDailyGoal] = useState(String(initialDailyGoal));

  const parsedGoal = Math.min(500, Math.max(1, Number(dailyGoal) || 20));
  const isDirty =
    fullName.trim() !== profile.fullName || parsedGoal !== initialDailyGoal;

  const handleReset = () => {
    setFullName(profile.fullName);
    setDailyGoal(String(initialDailyGoal));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({
      fullName: fullName.trim(),
      dailyGoal: parsedGoal,
    });
  };

  return (
    <Card className="rounded-3xl border-border/70 shadow-xs">
      <CardHeader>
        <CardTitle className="text-base font-bold">Cài đặt cá nhân</CardTitle>
        <CardDescription>
          Cập nhật tên hiển thị và mục tiêu ôn tập từ vựng mỗi ngày.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-sm font-medium" htmlFor="profile-fullname">
              Họ và tên
            </label>
            <Input
              id="profile-fullname"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              maxLength={150}
              placeholder="Nhập họ và tên"
              className="h-10 rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-sm font-medium" htmlFor="profile-goal">
                Mục tiêu thẻ / ngày (1 - 500)
              </label>
              <div className="flex items-center gap-1.5">
                {DAILY_GOAL_PRESETS.map((preset) => {
                  const active = Number(dailyGoal) === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setDailyGoal(String(preset))}
                      className={cn(
                        "px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer",
                        active
                          ? "bg-primary/10 border-primary/40 text-primary"
                          : "bg-muted/30 border-border/60 text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>
            </div>
            <Input
              id="profile-goal"
              type="number"
              min={1}
              max={500}
              value={dailyGoal}
              onChange={(e) => setDailyGoal(e.target.value)}
              required
              className="h-10 rounded-xl"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            {isDirty && (
              <Button
                type="button"
                variant="ghost"
                onClick={handleReset}
                className="rounded-xl cursor-pointer"
              >
                Hoàn tác
              </Button>
            )}
            <Button
              type="submit"
              disabled={isUpdating || !fullName.trim() || !isDirty}
              className="rounded-xl px-5 cursor-pointer"
            >
              {isUpdating ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function ActiveSessionsSection() {
  const {
    sessions,
    isLoading,
    isError,
    refetch,
    revokeSession,
    isRevoking,
    revokingId,
    revokeOtherSessions,
    isRevokingOthers,
  } = useUserSessions();

  const otherSessionsCount = sessions.filter((s) => !s.isCurrent).length;

  return (
    <Card className="rounded-3xl border-border/70 shadow-xs">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <CardTitle className="text-base font-bold">
            Thiết bị đang đăng nhập ({sessions.length})
          </CardTitle>
          <CardDescription>
            Quản lý các trình duyệt và thiết bị đang giữ phiên đăng nhập của bạn.
          </CardDescription>
        </div>

        {otherSessionsCount > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isRevokingOthers}
            onClick={() => revokeOtherSessions()}
            className="rounded-xl cursor-pointer shrink-0"
          >
            {isRevokingOthers
              ? "Đang đăng xuất..."
              : `Đăng xuất ${otherSessionsCount} thiết bị khác`}
          </Button>
        )}
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
          </div>
        ) : isError ? (
          <div className="flex items-center justify-between rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm">
            <span className="text-destructive">
              Không thể tải danh sách thiết bị đang đăng nhập.
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="rounded-xl cursor-pointer"
            >
              Thử lại
            </Button>
          </div>
        ) : sessions.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Chưa có phiên đăng nhập nào được ghi nhận.
          </p>
        ) : (
          <div className="divide-y divide-border/60 rounded-2xl border border-border/60">
            {sessions.map((session) => (
              <SessionRow
                key={session.id}
                session={session}
                isRevoking={isRevoking && revokingId === session.id}
                onRevoke={() =>
                  revokeSession({
                    sessionId: session.id,
                    isCurrent: session.isCurrent,
                  })
                }
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function SessionRow({
  session,
  isRevoking,
  onRevoke,
}: {
  session: UserSessionDto;
  isRevoking: boolean;
  onRevoke: () => void;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5">
      <div className="min-w-0 space-y-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-semibold text-foreground truncate">
            {session.deviceName}
          </span>
          {session.isCurrent && (
            <Badge variant="secondary" className="text-[11px] font-medium">
              Thiết bị hiện tại
            </Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          {session.ipAddress ? `IP: ${session.ipAddress} · ` : ""}
          Hoạt động gần nhất: {formatDate(session.lastUsedAt)}
        </p>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={isRevoking}
        onClick={onRevoke}
        className="rounded-xl text-destructive hover:text-destructive hover:bg-destructive/10 cursor-pointer self-start sm:self-center shrink-0"
      >
        {isRevoking ? "Đang xử lý..." : "Đăng xuất"}
      </Button>
    </div>
  );
}
