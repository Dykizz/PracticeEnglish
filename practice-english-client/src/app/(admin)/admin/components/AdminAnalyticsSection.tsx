"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, subDays } from "date-fns";
import type { DateRange } from "react-day-picker";
import { RefreshCw, TrendingDown, TrendingUp } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DateRangeFilter,
  DateRangePresetOption,
} from "@/components/common/DateRangeFilter";
import {
  AdminDailyAnalyticsPointDto,
  analyticsService,
} from "@/services/analytics-service";

type ChartMetric = "activeUsers" | "registrations" | "studyMinutes";
type RangePreset = "7" | "30" | "90" | "custom";

const ADMIN_RANGE_PRESETS: DateRangePresetOption<RangePreset>[] = [
  { value: "7", label: "7 ngày" },
  { value: "30", label: "30 ngày" },
  { value: "90", label: "90 ngày" },
  { value: "custom", label: "Tùy chọn" },
];

const MODULE_LABELS: Record<string, string> = {
  toeic_lr: "TOEIC L&R",
  srs: "Thẻ SRS",
  toeic_dictation: "Nghe chép",
  article: "Bài đọc & Viết",
  speaking: "Speaking",
  picture: "Miêu tả tranh",
  toeic_drill: "Ôn câu sai",
  other: "Khác",
};

function formatDurationMinutes(totalMinutes: number): string {
  if (totalMinutes < 60) return `${totalMinutes} phút`;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hours}g ${mins}p` : `${hours} giờ`;
}

function formatShortDate(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}`;
}

function DeltaIndicator({
  current,
  previous,
}: {
  current: number;
  previous: number;
}) {
  const diff = current - previous;
  if (diff === 0) {
    return (
      <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
        Bằng hôm qua
      </span>
    );
  }
  const isUp = diff > 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-[11px] font-semibold tabular-nums ${
        isUp
          ? "text-emerald-600 dark:text-emerald-400"
          : "text-rose-600 dark:text-rose-400"
      }`}
    >
      {isUp ? (
        <TrendingUp className="size-3" />
      ) : (
        <TrendingDown className="size-3" />
      )}
      {isUp ? `+${diff}` : diff} so với hôm qua
    </span>
  );
}

export function AdminAnalyticsSection() {
  const [preset, setPreset] = useState<RangePreset>("7");
  const [customRange, setCustomRange] = useState<DateRange | undefined>(() => ({
    from: subDays(new Date(), 13),
    to: new Date(),
  }));
  const [metric, setMetric] = useState<ChartMetric>("activeUsers");

  const isCustomActive =
    preset === "custom" && Boolean(customRange?.from && customRange?.to);
  const daysNum = preset === "90" ? 90 : preset === "30" ? 30 : 7;
  const fromStr = isCustomActive
    ? format(customRange!.from!, "yyyy-MM-dd")
    : undefined;
  const toStr = isCustomActive
    ? format(customRange!.to!, "yyyy-MM-dd")
    : undefined;

  const { data, isPending, isFetching, isError, refetch } = useQuery({
    queryKey: [
      "admin",
      "analytics",
      "overview",
      isCustomActive ? `${fromStr}_${toStr}` : daysNum,
    ],
    queryFn: () =>
      analyticsService.getAdminOverview(
        isCustomActive ? { from: fromStr, to: toStr } : { days: daysNum }
      ),
    staleTime: 30_000,
    refetchInterval: () =>
      typeof document !== "undefined" && document.visibilityState === "visible"
        ? 60_000
        : false,
  });

  const guestMinutesToday = data?.guestStudyMinutesToday ?? 0;

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-foreground">
            Hoạt động Hệ thống &amp; Người học
          </h2>
          <p className="text-xs text-muted-foreground">
            Tự động cập nhật mỗi 60 giây · Đã loại trừ tài khoản quản trị
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DateRangeFilter
            presets={ADMIN_RANGE_PRESETS}
            value={preset}
            onValueChange={setPreset}
            customValue="custom"
            customRange={customRange}
            onCustomRangeChange={setCustomRange}
            disableFutureDates
          />

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 rounded-xl text-xs font-semibold cursor-pointer"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw
              className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
            Làm mới
          </Button>
        </div>
      </div>

      {isError && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-xs sm:text-sm text-destructive">
          Không thể tải số liệu hoạt động. Vui lòng thử làm mới lại.
        </div>
      )}

      {/* 4 thẻ KPI chính */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <Card className="rounded-2xl border-border/70 bg-card shadow-2xs py-3 sm:py-6 gap-1 sm:gap-6">
          <CardHeader className="px-3.5 sm:px-6 pb-1 sm:pb-1.5 flex flex-row items-center justify-between space-y-0 gap-1">
            <span className="text-[10px] sm:text-[11px] font-semibold text-muted-foreground uppercase tracking-wider truncate">
              Đang học lúc này
            </span>
            <span className="relative flex size-2 sm:size-2.5 shrink-0" aria-hidden="true">
              <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full size-2 sm:size-2.5 bg-emerald-500" />
            </span>
          </CardHeader>
          <CardContent className="px-3.5 sm:px-6 space-y-0.5 sm:space-y-1">
            {isPending ? (
              <div className="space-y-2 py-0.5">
                <Skeleton className="h-7 sm:h-8 w-14 sm:w-16" />
                <Skeleton className="h-3.5 w-24 sm:w-36" />
              </div>
            ) : (
              <>
                <div className="text-xl sm:text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
                  {data?.onlineLearnersNow ?? 0}
                </div>
                <p className="text-[11px] text-muted-foreground line-clamp-1 tabular-nums">
                  90 giây gần nhất
                  {(data?.onlineGuestsNow ?? 0) > 0
                    ? ` · ${data?.onlineGuestsNow} ẩn danh`
                    : ""}
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-card shadow-2xs py-3 sm:py-6 gap-1 sm:gap-6">
          <CardHeader className="px-3.5 sm:px-6 pb-1 sm:pb-1.5 space-y-0">
            <span className="text-[10px] sm:text-[11px] font-semibold text-muted-foreground uppercase tracking-wider truncate block">
              Đăng ký hôm nay
            </span>
          </CardHeader>
          <CardContent className="px-3.5 sm:px-6 space-y-0.5 sm:space-y-1">
            {isPending ? (
              <div className="space-y-2 py-0.5">
                <Skeleton className="h-7 sm:h-8 w-14 sm:w-16" />
                <Skeleton className="h-3.5 w-24 sm:w-28" />
              </div>
            ) : (
              <>
                <div className="text-xl sm:text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
                  {data?.registrationsToday ?? 0}
                </div>
                <div className="truncate">
                  <DeltaIndicator
                    current={data?.registrationsToday ?? 0}
                    previous={data?.registrationsYesterday ?? 0}
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-card shadow-2xs py-3 sm:py-6 gap-1 sm:gap-6">
          <CardHeader className="px-3.5 sm:px-6 pb-1 sm:pb-1.5 space-y-0">
            <span className="text-[10px] sm:text-[11px] font-semibold text-muted-foreground uppercase tracking-wider truncate block">
              Truy cập (DAU)
            </span>
          </CardHeader>
          <CardContent className="px-3.5 sm:px-6 space-y-0.5 sm:space-y-1">
            {isPending ? (
              <div className="space-y-2 py-0.5">
                <Skeleton className="h-7 sm:h-8 w-14 sm:w-16" />
                <Skeleton className="h-3.5 w-24 sm:w-36" />
              </div>
            ) : (
              <>
                <div className="text-xl sm:text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
                  {data?.activeUsersToday ?? 0}
                </div>
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <DeltaIndicator
                    current={data?.activeUsersToday ?? 0}
                    previous={data?.activeUsersYesterday ?? 0}
                  />
                  <span className="hidden sm:inline text-[11px] text-muted-foreground tabular-nums">
                    · 7 ngày: {data?.activeUsers7Days ?? 0}
                  </span>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-card shadow-2xs py-3 sm:py-6 gap-1 sm:gap-6">
          <CardHeader className="px-3.5 sm:px-6 pb-1 sm:pb-1.5 space-y-0">
            <span className="text-[10px] sm:text-[11px] font-semibold text-muted-foreground uppercase tracking-wider truncate block">
              Thời gian học
            </span>
          </CardHeader>
          <CardContent className="px-3.5 sm:px-6 space-y-0.5 sm:space-y-1">
            {isPending ? (
              <div className="space-y-2 py-0.5">
                <Skeleton className="h-7 sm:h-8 w-20 sm:w-24" />
                <Skeleton className="h-3.5 w-28 sm:w-40" />
              </div>
            ) : (
              <>
                <div className="text-xl sm:text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
                  {formatDurationMinutes(data?.totalStudyMinutesToday ?? 0)}
                </div>
                <p className="text-[11px] text-muted-foreground tabular-nums truncate">
                  {data?.activeLearnersToday ?? 0} học viên ·{" "}
                  {data?.totalReviewsToday ?? 0} lượt ôn
                  {guestMinutesToday > 0
                    ? ` · +${formatDurationMinutes(guestMinutesToday)} ẩn danh`
                    : ""}
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bento Grid: Biểu đồ xu hướng (8 cột) + Phân bổ đang học (4 cột) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8">
          <DailyTrendAreaChart
            series={data?.dailySeries ?? []}
            metric={metric}
            onMetricChange={setMetric}
            isLoading={isPending}
          />
        </div>
        <div className="lg:col-span-4">
          <OnlineModulesCard
            totalOnline={data?.onlineLearnersNow ?? 0}
            onlineByModule={data?.onlineByModule ?? {}}
            isLoading={isPending}
          />
        </div>
      </div>
    </section>
  );
}

const chartConfig = {
  activeUsers: {
    label: "Truy cập (DAU)",
    color: "var(--chart-1)",
  },
  registrations: {
    label: "Đăng ký mới",
    color: "var(--chart-2)",
  },
  studyMinutes: {
    label: "Thời gian học (phút)",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

function DailyTrendAreaChart({
  series,
  metric,
  onMetricChange,
  isLoading,
}: {
  series: AdminDailyAnalyticsPointDto[];
  metric: ChartMetric;
  onMetricChange: (m: ChartMetric) => void;
  isLoading: boolean;
}) {
  const [chartType, setChartType] = useState<"bar" | "area">("bar");

  const metricOptions: { key: ChartMetric; label: string; unit: string }[] = [
    { key: "activeUsers", label: "Truy cập (DAU)", unit: "lượt" },
    { key: "registrations", label: "Đăng ký mới", unit: "tài khoản" },
    { key: "studyMinutes", label: "Thời gian học", unit: "phút" },
  ];

  const totals = {
    activeUsers: series.reduce((acc, p) => acc + p.activeUsers, 0),
    registrations: series.reduce((acc, p) => acc + p.registrations, 0),
    studyMinutes: series.reduce((acc, p) => acc + p.studyMinutes, 0),
  };

  return (
    <Card className="py-0 rounded-2xl border-border/70 bg-card shadow-2xs h-full flex flex-col overflow-hidden">
      <CardHeader className="flex flex-col items-stretch border-b !p-0 sm:flex-row">
        <div className="flex flex-1 flex-col justify-center gap-1 px-6 py-4">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-sm sm:text-base font-bold">
              Biểu đồ Thống kê Tương tác
            </CardTitle>
            <Tabs
              value={chartType}
              onValueChange={(val) => setChartType(val === "area" ? "area" : "bar")}
            >
              <TabsList className="h-7 rounded-lg p-0.5">
                <TabsTrigger value="bar" className="rounded-md px-2 text-[11px] font-semibold cursor-pointer">
                  Cột
                </TabsTrigger>
                <TabsTrigger value="area" className="rounded-md px-2 text-[11px] font-semibold cursor-pointer">
                  Miền
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <CardDescription className="text-xs">
            Tổng hợp số liệu trong {series.length} ngày đã chọn
          </CardDescription>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap">
          {metricOptions.map((opt) => {
            const isActive = metric === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                data-active={isActive}
                onClick={() => onMetricChange(opt.key)}
                className="data-[active=true]:bg-muted/60 relative z-10 flex flex-1 flex-col justify-center gap-0.5 border-t px-4 py-3 text-left even:border-l sm:border-t-0 sm:border-l sm:px-5 sm:py-4 cursor-pointer transition-colors hover:bg-muted/30"
              >
                <span className="text-[11px] text-muted-foreground whitespace-nowrap">
                  {opt.label}
                </span>
                <span className="text-lg font-extrabold leading-none sm:text-xl tabular-nums text-foreground">
                  {isLoading ? "..." : totals[opt.key].toLocaleString("vi-VN")}
                </span>
              </button>
            );
          })}
        </div>
      </CardHeader>

      <CardContent className="px-2 sm:p-6 flex-1 flex flex-col justify-center">
        {isLoading ? (
          <Skeleton className="h-[230px] w-full rounded-xl" />
        ) : series.length === 0 ? (
          <div className="h-[230px] flex items-center justify-center text-xs text-muted-foreground">
            Chưa có dữ liệu thống kê.
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-[230px] w-full"
          >
            {chartType === "bar" ? (
              <BarChart
                accessibilityLayer
                data={series}
                margin={{ left: 8, right: 8, top: 8 }}
              >
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={28}
                  tickFormatter={(value) => formatShortDate(String(value))}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      className="w-[170px]"
                      nameKey={metric}
                      labelFormatter={(value) => {
                        const iso = String(value);
                        const parts = iso.split("-");
                        return parts.length === 3
                          ? `Ngày ${parts[2]}/${parts[1]}/${parts[0]}`
                          : iso;
                      }}
                    />
                  }
                />
                <Bar
                  dataKey={metric}
                  fill={`var(--color-${metric})`}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            ) : (
              <AreaChart
                accessibilityLayer
                data={series}
                margin={{ left: 8, right: 8, top: 8 }}
              >
                <defs>
                  <linearGradient id="fillAdminMetric" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor={`var(--color-${metric})`}
                      stopOpacity={0.35}
                    />
                    <stop
                      offset="95%"
                      stopColor={`var(--color-${metric})`}
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={28}
                  tickFormatter={(value) => formatShortDate(String(value))}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      className="w-[170px]"
                      nameKey={metric}
                      labelFormatter={(value) => {
                        const iso = String(value);
                        const parts = iso.split("-");
                        return parts.length === 3
                          ? `Ngày ${parts[2]}/${parts[1]}/${parts[0]}`
                          : iso;
                      }}
                    />
                  }
                />
                <Area
                  dataKey={metric}
                  type="monotone"
                  fill="url(#fillAdminMetric)"
                  stroke={`var(--color-${metric})`}
                  strokeWidth={2}
                />
              </AreaChart>
            )}
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}

function OnlineModulesCard({
  totalOnline,
  onlineByModule,
  isLoading,
}: {
  totalOnline: number;
  onlineByModule: Record<string, number>;
  isLoading: boolean;
}) {
  const entries = Object.entries(onlineByModule)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]);

  return (
    <Card className="rounded-2xl border-border/70 bg-card shadow-2xs h-full flex flex-col">
      <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-sm sm:text-base font-bold">
          Phân bổ đang học
        </CardTitle>
        <span className="text-xs font-semibold text-muted-foreground tabular-nums">
          {isLoading ? "..." : `${totalOnline} người`}
        </span>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col justify-center">
        {isLoading ? (
          <div className="space-y-3 py-2">
            {[1, 2, 3].map((row) => (
              <div key={row} className="space-y-1.5">
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-2 w-full rounded-full" />
              </div>
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">
            Chưa có học viên nào đang mở bài học trong 90 giây qua.
          </div>
        ) : (
          <div className="space-y-3">
            {entries.map(([modKey, count]) => {
              const pct =
                totalOnline > 0 ? Math.round((count / totalOnline) * 100) : 0;
              return (
                <div key={modKey} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground">
                      {MODULE_LABELS[modKey] ?? modKey}
                    </span>
                    <span className="text-muted-foreground tabular-nums">
                      <strong className="text-foreground">{count}</strong> ({pct}
                      %)
                    </span>
                  </div>
                  <Progress value={Math.max(4, pct)} trackClassName="h-2" />
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
