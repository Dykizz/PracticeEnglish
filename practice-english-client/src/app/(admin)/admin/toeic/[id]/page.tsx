"use client";

import { use } from "react";
import Link from "next/link";
import { format } from "date-fns";
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  ExternalLink,
  Pencil,
  RotateCcw,
} from "lucide-react";
import {
  TOEIC_PART_CONFIGS,
  ToeicExamMode,
  ToeicPartNumber,
} from "@/types/toeic";
import { ToeicAnalyticsTimeRange, ToeicPartStatDto } from "@/types/toeic-dto";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useToeicExamAnalytics } from "./hooks/useToeicExamAnalytics";
import { QuestionHeatmap } from "./components/QuestionHeatmap";
import { QuestionInspectDialog } from "./components/QuestionInspectDialog";
import { RecentSubmissionsCard } from "./components/RecentSubmissionsCard";
import { ScoreDistributionChart } from "./components/ScoreDistributionChart";
import { SubmissionTrendChart } from "./components/SubmissionTrendChart";

const TIME_RANGE_TABS: { value: ToeicAnalyticsTimeRange; label: string }[] = [
  { value: ToeicAnalyticsTimeRange.SevenDays, label: "7 ngày" },
  { value: ToeicAnalyticsTimeRange.ThirtyDays, label: "30 ngày" },
  { value: ToeicAnalyticsTimeRange.NinetyDays, label: "90 ngày" },
  { value: ToeicAnalyticsTimeRange.All, label: "Tất cả" },
  { value: ToeicAnalyticsTimeRange.Custom, label: "Tùy chọn" },
];

const PART_FILTER_TABS: { value: ToeicExamMode | undefined; label: string }[] = [
  { value: undefined, label: "Tất cả" },
  { value: ToeicExamMode.Full, label: "Full Test" },
  { value: ToeicExamMode.Practice, label: "Luyện tập" },
];

export default function AdminToeicExamOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const {
    exam,
    isExamLoading,
    overview,
    isOverviewLoading,
    isOverviewError,
    refetchOverview,
    questionAnalytics,
    isQuestionsLoading,
    isQuestionsFetching,
    isQuestionsError,
    refetchQuestions,
    submissionsPageData,
    isSubmissionsLoading,
    isSubmissionsError,
    refetchSubmissions,
    timeRange,
    customRange,
    partFilter,
    setPartFilter,
    partStats,
    questionModeFilter,
    setQuestionModeFilter,
    setSubmissionsPage,
    inspectingQuestion,
    setInspectingQuestion,
    inspectedRealQuestion,
    handleTimeRangeChange,
    handleCustomRangeSelect,
  } = useToeicExamAnalytics(id);

  const kpis = overview?.kpis;
  const examSlugOrId = exam?.slug || id;

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-14 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/toeic"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Quản lý đề thi TOEIC</span>
        </Link>
      </div>

      <section className="rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/[0.07] via-card to-sky-500/[0.06] p-5 sm:p-6 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2 min-w-0">
          {isExamLoading && !exam ? (
            <div className="space-y-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-8 w-72" />
              <Skeleton className="h-4 w-96 max-w-full" />
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className="bg-primary/10 text-primary border-primary/25 font-semibold text-xs px-2.5 py-0.5"
                >
                  {exam?.source ?? "TOEIC"} {exam?.year ?? ""}
                </Badge>
                <Badge
                  variant="outline"
                  className={cn(
                    "text-xs font-semibold px-2.5 py-0.5",
                    exam?.isPublished
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                      : "bg-muted text-muted-foreground border-border"
                  )}
                >
                  {exam?.isPublished ? "Đã xuất bản" : "Bản nháp"}
                </Badge>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {exam?.totalQuestions ?? 200} câu hỏi •{" "}
                  {exam?.durationMinutes ?? 120} phút •{" "}
                  {exam?.availableParts?.length ?? 7} Parts (L&R)
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-foreground">
                {exam?.title ?? "Chi tiết thống kê đề thi"}
              </h1>

              {exam?.description && (
                <p className="text-sm text-muted-foreground max-w-3xl leading-relaxed">
                  {exam.description}
                </p>
              )}
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href={`/toeic/lr/${examSlugOrId}/overview`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border/80 bg-background/80 px-4 h-10 text-xs sm:text-sm font-medium text-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            <span>Xem trang học viên</span>
            <ExternalLink className="size-3.5" />
          </Link>
          <Link
            href={`/admin/toeic/${id}/edit`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 h-10 text-xs sm:text-sm font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 transition-colors"
          >
            <Pencil className="size-3.5" />
            <span>Chỉnh sửa đề thi</span>
          </Link>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-card/60 px-4 py-2.5">
        <p className="text-xs sm:text-sm font-medium text-muted-foreground">
          Khoảng thời gian thống kê{" "}
          <span className="text-foreground/70">(áp dụng toàn trang)</span>
        </p>
        <div className="flex flex-wrap items-center gap-2.5">
          {timeRange === ToeicAnalyticsTimeRange.Custom && (
            <Popover>
              <PopoverTrigger
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "h-8 rounded-xl gap-1.5 text-xs font-medium tabular-nums cursor-pointer"
                )}
              >
                <CalendarIcon className="size-3.5 text-muted-foreground" />
                {customRange?.from ? (
                  customRange.to ? (
                    <span>
                      {format(customRange.from, "dd/MM/yyyy")} -{" "}
                      {format(customRange.to, "dd/MM/yyyy")}
                    </span>
                  ) : (
                    <span>{format(customRange.from, "dd/MM/yyyy")}</span>
                  )
                ) : (
                  <span className="text-muted-foreground">Chọn khoảng ngày</span>
                )}
              </PopoverTrigger>
              <PopoverContent align="end" className="w-auto p-0">
                <Calendar
                  mode="range"
                  defaultMonth={customRange?.from}
                  selected={customRange}
                  onSelect={handleCustomRangeSelect}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>
          )}

          <div
            role="tablist"
            aria-label="Lọc dữ liệu thống kê theo khoảng thời gian"
            className="inline-flex items-center p-1 rounded-xl bg-muted/60 border border-border/70"
          >
            {TIME_RANGE_TABS.map((tab) => {
              const isActive = timeRange === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleTimeRangeChange(tab.value)}
                  className={cn(
                    "px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {isOverviewError ? (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/[0.05] p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">
              Không thể tải dữ liệu thống kê tổng quan
            </p>
            <p className="text-xs text-muted-foreground">
              Vui lòng kiểm tra kết nối máy chủ và thử lại.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetchOverview()}
            className="rounded-xl gap-1.5 cursor-pointer"
          >
            <RotateCcw className="size-3.5" />
            <span>Thử lại</span>
          </Button>
        </div>
      ) : isOverviewLoading || !kpis ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-64 rounded-2xl" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Skeleton className="lg:col-span-7 h-72 rounded-2xl" />
            <Skeleton className="lg:col-span-5 h-72 rounded-2xl" />
          </div>
        </div>
      ) : (
        <>
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="rounded-2xl border border-violet-500/25 bg-violet-500/[0.04] p-4 sm:p-5 shadow-2xs">
              <p className="text-xs font-medium text-violet-700/80 dark:text-violet-300/80 mb-1.5">
                Tổng lượt nộp bài
              </p>
              <p className="text-2xl font-bold text-violet-600 dark:text-violet-400 tabular-nums">
                {kpis.totalSubmissions.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                {kpis.fullSubmissions.toLocaleString()} Full Test •{" "}
                {kpis.practiceSubmissions.toLocaleString()} Luyện tập
              </p>
            </div>

            <div className="rounded-2xl border border-sky-500/25 bg-sky-500/[0.04] p-4 sm:p-5 shadow-2xs">
              <p className="text-xs font-medium text-sky-700/80 dark:text-sky-300/80 mb-1.5">
                Học viên tham gia
              </p>
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-2xl font-bold text-sky-600 dark:text-sky-400 tabular-nums">
                  {kpis.uniqueLearners.toLocaleString()}
                </p>
                {kpis.learnerGrowthPercent !== null && (
                  <span
                    className={cn(
                      "text-xs font-semibold tabular-nums",
                      kpis.learnerGrowthPercent >= 0
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-rose-600 dark:text-rose-400"
                    )}
                  >
                    {kpis.learnerGrowthPercent >= 0 ? "+" : ""}
                    {kpis.learnerGrowthPercent.toFixed(1)}%
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                {kpis.activeInProgress} phiên đang làm dở
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.04] p-4 sm:p-5 shadow-2xs">
              <p className="text-xs font-medium text-emerald-700/80 dark:text-emerald-300/80 mb-1.5">
                Điểm Full Test (TB / Trung vị)
              </p>
              <div className="flex items-baseline gap-2 tabular-nums">
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  {kpis.avgFullScore}
                  <span className="text-xs font-normal text-muted-foreground ml-1">/990</span>
                </p>
                <span className="text-xs font-semibold text-foreground/80">
                  • TV: {kpis.medianFullScore}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                L: {kpis.avgListeningScore} • R: {kpis.avgReadingScore}
              </p>
            </div>

            <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.04] p-4 sm:p-5 shadow-2xs">
              <p className="text-xs font-medium text-amber-700/80 dark:text-amber-300/80 mb-1.5">
                Chính xác & Hoàn thành Full
              </p>
              <div className="flex items-baseline gap-2 tabular-nums">
                <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                  {kpis.avgAccuracy.toFixed(1)}%
                </p>
                <span className="text-xs font-semibold text-foreground/80">
                  • HT: {kpis.fullCompletionRate.toFixed(1)}%
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                Thời gian TB (Full): {kpis.avgFullDurationMinutes} phút
              </p>
            </div>
          </section>

          <SubmissionTrendChart data={overview.dailyTrend} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7">
              <ScoreDistributionChart
                data={overview.scoreDistribution}
                avgScore={kpis.avgFullScore}
                totalFullAttempts={kpis.fullSubmissions}
              />
            </div>

            <section className="lg:col-span-5 rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-2xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-foreground">
                    Tỷ lệ đúng theo Part
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Độ phủ và hiệu suất toàn hệ thống theo từng Part
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Lọc tỷ lệ đúng theo chế độ"
                  className="inline-flex items-center p-1 rounded-xl bg-muted/60 border border-border/70 self-start sm:self-auto"
                >
                  {PART_FILTER_TABS.map((tab) => {
                    const isActive = partFilter === tab.value;
                    return (
                      <button
                        key={tab.value ?? "all"}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setPartFilter(tab.value)}
                        className={cn(
                          "px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer",
                          isActive
                            ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4">
                <PartAccuracyGroup
                  title="Listening (Part 1-4)"
                  tone="sky"
                  stats={partStats.filter((s) => s.partNumber <= ToeicPartNumber.Part4)}
                />
                <PartAccuracyGroup
                  title="Reading (Part 5-7)"
                  tone="indigo"
                  stats={partStats.filter((s) => s.partNumber >= ToeicPartNumber.Part5)}
                />
              </div>
            </section>
          </div>
        </>
      )}

      <QuestionHeatmap
        examId={id}
        modeFilter={questionModeFilter}
        onModeFilterChange={setQuestionModeFilter}
        questions={questionAnalytics?.questionStats ?? []}
        flaggedQuestions={questionAnalytics?.lowestAccuracyQuestions ?? []}
        isLoading={isQuestionsLoading && !questionAnalytics}
        isFetching={isQuestionsFetching}
        isError={isQuestionsError}
        onRetry={() => refetchQuestions()}
        onSelectQuestion={setInspectingQuestion}
      />

      <RecentSubmissionsCard
        data={submissionsPageData}
        isLoading={isSubmissionsLoading}
        isError={isSubmissionsError}
        onRetry={() => refetchSubmissions()}
        onPageChange={setSubmissionsPage}
      />

      <QuestionInspectDialog
        examId={id}
        questionStat={inspectingQuestion}
        realQuestion={inspectedRealQuestion}
        onClose={() => setInspectingQuestion(null)}
      />
    </div>
  );
}

function PartAccuracyGroup({
  title,
  tone,
  stats,
}: {
  title: string;
  tone: "sky" | "indigo";
  stats: ToeicPartStatDto[];
}) {
  return (
    <div
      className={cn(
        "space-y-2.5 rounded-xl border p-3.5",
        tone === "sky"
          ? "border-sky-500/20 bg-sky-500/[0.03]"
          : "border-indigo-500/20 bg-indigo-500/[0.03]"
      )}
    >
      <h3
        className={cn(
          "text-xs font-semibold uppercase tracking-wider",
          tone === "sky"
            ? "text-sky-700 dark:text-sky-400"
            : "text-indigo-700 dark:text-indigo-400"
        )}
      >
        {title}
      </h3>
      <div className="space-y-2">
        {stats.map((stat) => (
          <div key={stat.partNumber} className="space-y-1">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="font-medium text-foreground">
                {TOEIC_PART_CONFIGS[stat.partNumber]?.name ||
                  `Part ${stat.partNumber}`}
              </span>
              <span className="text-muted-foreground">
                {stat.attempts.toLocaleString()} lượt •{" "}
                <strong className="text-foreground">
                  {stat.attempts > 0 ? `${stat.accuracy.toFixed(1)}%` : "—"}
                </strong>
                {stat.avgSecondsPerQuestion != null && stat.avgSecondsPerQuestion > 0 && (
                  <span> • ~{stat.avgSecondsPerQuestion.toFixed(1)}s/câu</span>
                )}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-300",
                  stat.attempts === 0
                    ? "bg-muted"
                    : stat.accuracy >= 75
                      ? "bg-emerald-500"
                      : stat.accuracy >= 50
                        ? "bg-amber-500"
                        : "bg-rose-500"
                )}
                style={{ width: `${stat.accuracy}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
