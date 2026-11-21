"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  PartAccuracyFilter,
  useToeicOverview,
} from "./hooks/useToeicOverview";
import { ALL_TOEIC_PARTS } from "@/types/toeic";
import {
  ToeicExamMode,
  ToeicSessionStateDto,
} from "@/types/toeic-dto";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ToeicPreExamModal from "../../components/ToeicPreExamModal";
import FullTestScoreChart, {
  AttemptLimitFilter,
  TimeRangeFilter,
} from "./components/FullTestScoreChart";
import DateRangePickerButton from "./components/DateRangePickerButton";
import PartGroupBreakdown from "./components/PartGroupBreakdown";
import AttemptHistoryRow from "./components/AttemptHistoryRow";
import {
  calculateSelectedQuestionsCount,
  formatDurationShort,
  formatPartsLabel,
  readGuestToeicLatestScores,
} from "../../utils/toeic-session-utils";
import { useAuthStore } from "@/store/use-auth-store";
import { useLoginModalStore } from "@/store/use-login-modal-store";
import { useIsClient } from "@/hooks/useIsClient";
import { cn, formatDate } from "@/lib/utils";
import type { DateRange } from "react-day-picker";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Play,
  RotateCcw,
  RotateCw,
  Trash2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

const PART_MODE_TABS: { value: PartAccuracyFilter; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "full", label: "Full Test" },
  { value: "practice", label: "Luyện tập" },
];

export default function ToeicExamOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const isClient = useIsClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const openLoginModal = useLoginModalStore((s) => s.openLoginModal);

  const [timeRange, setTimeRange] = useState<TimeRangeFilter>("all");
  const [chartDateRange, setChartDateRange] = useState<DateRange | undefined>(undefined);
  const [attemptLimit, setAttemptLimit] = useState<AttemptLimitFilter>(10);
  const [partModeFilter, setPartModeFilter] = useState<PartAccuracyFilter>("all");
  const [historyDateRange, setHistoryDateRange] = useState<DateRange | undefined>(undefined);
  const [historyPage, setHistoryPage] = useState<number>(1);
  const historyPageSize = 10;

  const {
    exam,
    isExamPending,
    isExamError,
    refetchExam,
    isHistoryPending,
    progressSummary,
    scoreTrendPoints,
    partAccuracyByMode,
    historySubmissions,
    historyTotalItems,
    historyTotalPages,
    activeSessions,
    clearSession,
    isClearingSession,
  } = useToeicOverview(id, {
    historyDateRange,
    historyPage,
    historyPageSize,
  });

  const handleHistoryDateRangeChange = (range: DateRange | undefined) => {
    setHistoryDateRange(range);
    setHistoryPage(1);
  };

  const [isConfigOpen, setIsConfigOpen] = useState<boolean>(false);

  const partStats = partAccuracyByMode[partModeFilter];

  if (isExamPending) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-muted-foreground">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm font-medium">Đang tải thông tin bài thi...</p>
      </div>
    );
  }

  if (isExamError || !exam) {
    return (
      <div className="max-w-xl mx-auto my-16 text-center p-8 rounded-2xl border border-destructive/20 bg-destructive/5 space-y-4">
        <div className="size-12 mx-auto rounded-xl bg-destructive/10 flex items-center justify-center text-destructive">
          <AlertCircle className="size-6" />
        </div>
        <h2 className="text-lg font-bold text-foreground">
          Không thể tải thông tin đề thi
        </h2>
        <p className="text-sm text-muted-foreground">
          Đề thi không tồn tại hoặc kết nối máy chủ bị gián đoạn.
        </p>
        <div className="flex items-center justify-center gap-3 pt-1">
          <Link
            href="/toeic/lr"
            className="inline-flex items-center justify-center rounded-xl border border-input bg-background px-4 h-9 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            Quay lại danh sách
          </Link>
          <Button onClick={() => refetchExam()} className="rounded-xl gap-2 cursor-pointer">
            <RotateCw className="size-4" />
            Thử lại
          </Button>
        </div>
      </div>
    );
  }

  const examSlugOrId = exam.slug || exam.id;

  const handleResumeSession = (session: ToeicSessionStateDto) => {
    const parts = session.selectedParts?.length ? session.selectedParts : ALL_TOEIC_PARTS;
    const durationMinutes =
      session.totalDurationSeconds > 0
        ? Math.round(session.totalDurationSeconds / 60)
        : 0;
    router.push(
      `/toeic/lr/${examSlugOrId}?mode=${session.mode}&parts=${parts.join(",")}&duration=${durationMinutes}`
    );
  };

  const practiceAttemptsCount =
    progressSummary.attemptsCount - progressSummary.fullAttemptsCount;

  const guestLatestScore =
    isClient && !isAuthenticated && exam
      ? readGuestToeicLatestScores()[exam.id]
      : undefined;

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6 pb-16 animate-fade-in">
      <div>
        <Link
          href="/toeic/lr"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Danh sách đề thi TOEIC</span>
        </Link>
      </div>

      <section className="rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/[0.07] via-card to-sky-500/[0.06] p-4 sm:p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 sm:space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <Badge
              variant="outline"
              className="bg-primary/10 text-primary border-primary/25 font-semibold text-xs px-2.5 py-0.5"
            >
              {exam.source} {exam.year}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {exam.totalQuestions} câu • {exam.durationMinutes} phút • 7 Parts
            </span>
          </div>

          <h1 className="text-lg sm:text-2xl md:text-3xl font-bold tracking-tight text-foreground">
            {exam.title}
          </h1>

          {exam.description && (
            <p className="hidden sm:block text-sm text-muted-foreground max-w-3xl leading-relaxed">
              {exam.description}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2.5 shrink-0 w-full md:w-auto">
          <Button
            onClick={() => setIsConfigOpen(true)}
            className="w-full md:w-auto h-10 px-5 rounded-xl font-semibold text-sm shadow-xs cursor-pointer gap-2"
          >
            <span>Làm bài ngay</span>
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </section>

      {activeSessions.length > 0 && (
        <section className="space-y-3">
          {activeSessions.map((session) => {
            const answeredCount = Object.values(session.answers ?? {}).filter(
              (v) => v !== null && v !== undefined
            ).length;
            const sessionTotalQuestions = calculateSelectedQuestionsCount(
              session.selectedParts?.length ? session.selectedParts : ALL_TOEIC_PARTS
            );
            const progressPercent =
              sessionTotalQuestions > 0
                ? Math.min(100, Math.round((answeredCount / sessionTotalQuestions) * 100))
                : 0;
            const isFull = session.mode === ToeicExamMode.Full;

            return (
              <div
                key={session.mode}
                className="rounded-2xl border border-primary/30 bg-primary/5 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="bg-primary text-primary-foreground text-xs font-semibold">
                      Đang làm dở
                    </Badge>
                    <span className="text-sm font-semibold text-foreground">
                      {isFull ? "Full Test (Mô phỏng)" : "Chế độ Luyện tập"}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      • {formatPartsLabel(session.selectedParts)}
                    </span>
                  </div>

                  <div className="space-y-1 max-w-md">
                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span className="font-medium text-foreground">
                        Đã trả lời {answeredCount}/{sessionTotalQuestions} câu ({progressPercent}%)
                      </span>
                      <span className="text-muted-foreground">
                        {session.remainingTimeSeconds > 0
                          ? `Còn ${formatDurationShort(session.remainingTimeSeconds)}`
                          : `Đã làm ${formatDurationShort(session.elapsedTimeSeconds)}`}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-background border border-border/60 overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    Lưu lần cuối: {formatDate(session.lastActiveAt)}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0 w-full md:w-auto">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isClearingSession}
                    onClick={() => clearSession(session.mode)}
                    className="rounded-xl h-9 text-xs text-muted-foreground hover:text-destructive hover:border-destructive/40 cursor-pointer gap-1.5"
                    title="Xóa phiên làm dở này"
                  >
                    <Trash2 className="size-3.5" />
                    <span>Hủy phiên</span>
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleResumeSession(session)}
                    className="rounded-xl h-9 px-4 text-xs font-semibold cursor-pointer gap-1.5 shadow-xs"
                  >
                    <Play className="size-3.5 fill-current" />
                    <span>Tiếp tục làm bài</span>
                  </Button>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {isAuthenticated ? (
        <>
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.04] p-4 sm:p-5 shadow-2xs">
          <p className="text-xs font-medium text-emerald-700/80 dark:text-emerald-300/80 mb-1.5">
            Điểm Full Test cao nhất
          </p>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {progressSummary.bestTotalScore > 0 ? progressSummary.bestTotalScore : "--"}
              <span className="text-xs font-normal text-muted-foreground ml-1">/990</span>
            </p>
            {progressSummary.latestFullDelta !== null && (
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 text-xs font-semibold tabular-nums",
                  progressSummary.latestFullDelta >= 0
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-rose-600 dark:text-rose-400"
                )}
              >
                {progressSummary.latestFullDelta >= 0 ? (
                  <TrendingUp className="size-3.5" />
                ) : (
                  <TrendingDown className="size-3.5" />
                )}
                {progressSummary.latestFullDelta >= 0
                  ? `+${progressSummary.latestFullDelta}`
                  : progressSummary.latestFullDelta}
              </span>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-sky-500/25 bg-sky-500/[0.04] p-4 sm:p-5 shadow-2xs">
          <p className="text-xs font-medium text-sky-700/80 dark:text-sky-300/80 mb-1.5">
            Listening / Reading tốt nhất
          </p>
          <p className="text-lg sm:text-xl font-bold tabular-nums">
            {progressSummary.bestListeningScore > 0 || progressSummary.bestReadingScore > 0 ? (
              <>
                <span className="text-sky-600 dark:text-sky-400">
                  {progressSummary.bestListeningScore} L
                </span>
                <span className="text-muted-foreground mx-1.5 font-normal">•</span>
                <span className="text-indigo-600 dark:text-indigo-400">
                  {progressSummary.bestReadingScore} R
                </span>
              </>
            ) : (
              <span className="text-muted-foreground">-- / --</span>
            )}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">Tối đa 495 mỗi kỹ năng</p>
        </div>

        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.04] p-4 sm:p-5 shadow-2xs">
          <p className="text-xs font-medium text-amber-700/80 dark:text-amber-300/80 mb-1.5">
            Độ chính xác trung bình
          </p>
          <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
            {progressSummary.attemptsCount > 0 ? `${progressSummary.avgAccuracy.toFixed(2)}%` : "--"}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">Tính trên mọi lượt làm bài</p>
        </div>

        <div className="rounded-2xl border border-violet-500/25 bg-violet-500/[0.04] p-4 sm:p-5 shadow-2xs">
          <p className="text-xs font-medium text-violet-700/80 dark:text-violet-300/80 mb-1.5">
            Tổng lượt hoàn thành
          </p>
          <p className="text-2xl font-bold text-violet-600 dark:text-violet-400 tabular-nums">
            {progressSummary.attemptsCount}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
            {progressSummary.fullAttemptsCount} Full Test • {practiceAttemptsCount} Luyện tập
          </p>
        </div>
      </section>

      <div className="space-y-6">
        <FullTestScoreChart
          trendPoints={scoreTrendPoints}
          timeRange={timeRange}
          onTimeRangeChange={(val) => {
            setTimeRange(val);
            if (val !== "custom") {
              setChartDateRange(undefined);
            }
          }}
          chartDateRange={chartDateRange}
          onChartDateRangeChange={(range) => {
            setChartDateRange(range);
            setTimeRange(range?.from ? "custom" : "all");
          }}
          attemptLimit={attemptLimit}
          onAttemptLimitChange={setAttemptLimit}
        />

        <section className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-foreground">
                Độ chính xác theo từng Part
              </h2>
              <p className="text-xs text-muted-foreground">
                Theo dõi điểm mạnh và phần cần cải thiện qua các lượt làm bài
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Lọc độ chính xác theo chế độ thi"
              className="inline-flex items-center p-1 rounded-xl bg-muted/60 border border-border/70 self-start sm:self-auto"
            >
              {PART_MODE_TABS.map((tab) => {
                const isActive = partModeFilter === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setPartModeFilter(tab.value)}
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

          {partStats.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border/80 bg-muted/20 p-6 text-center text-xs text-muted-foreground">
              Chưa có dữ liệu thống kê cho chế độ{" "}
              <strong className="text-foreground">
                {PART_MODE_TABS.find((t) => t.value === partModeFilter)?.label}
              </strong>
              .
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <PartGroupBreakdown
                title="Listening (Part 1-4)"
                tone="sky"
                stats={partStats.filter((s) => s.partNumber <= 4)}
              />
              <PartGroupBreakdown
                title="Reading (Part 5-7)"
                tone="indigo"
                stats={partStats.filter((s) => s.partNumber >= 5)}
              />
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-foreground">
                Lịch sử làm bài
              </h2>
              <p className="text-xs text-muted-foreground">
                Xem lại chi tiết đáp án, dẫn chứng và lời giải của các lần nộp bài trước
              </p>
            </div>
            {progressSummary.attemptsCount > 0 && (
              <span className="text-xs text-muted-foreground tabular-nums">
                {historyTotalItems}/{progressSummary.attemptsCount} lượt
              </span>
            )}
          </div>

          {progressSummary.attemptsCount > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <DateRangePickerButton
                value={historyDateRange}
                onChange={handleHistoryDateRangeChange}
                placeholder="Chọn khoảng ngày"
                sizeClassName="h-8 rounded-lg px-3 text-xs font-normal justify-start gap-2"
              />

              {historyDateRange?.from && (
                <button
                  type="button"
                  onClick={() => handleHistoryDateRangeChange(undefined)}
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-border/70 bg-muted/40 hover:bg-muted text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  <RotateCcw className="size-3" />
                  <span>Xóa lọc</span>
                </button>
              )}
            </div>
          )}

          {isHistoryPending ? (
            <div className="flex items-center justify-center py-10 text-muted-foreground gap-2 text-sm">
              <Loader2 className="size-4 animate-spin" />
              <span>Đang tải lịch sử làm bài...</span>
            </div>
          ) : progressSummary.attemptsCount === 0 ? (
            <div className="rounded-xl border border-dashed border-border/80 bg-muted/20 p-8 text-center space-y-1.5">
              <p className="text-sm font-medium text-foreground">
                Bạn chưa có lần làm bài nào cho đề thi này
              </p>
              <p className="text-xs text-muted-foreground">
                Nhấn &quot;Làm bài ngay&quot; ở đầu trang để chọn chế độ và ghi nhận kết quả đầu tiên.
              </p>
            </div>
          ) : historySubmissions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border/80 bg-muted/20 p-8 text-center space-y-1.5">
              <p className="text-sm font-medium text-foreground">
                Không có lượt làm bài nào trong khoảng ngày đã chọn
              </p>
              <p className="text-xs text-muted-foreground">
                Thử mở rộng khoảng ngày hoặc bấm &quot;Xóa lọc&quot; để xem toàn bộ lịch sử.
              </p>
            </div>
          ) : (
            <>
              <div className="divide-y divide-border/60 border border-border/70 rounded-xl overflow-hidden">
                {historySubmissions.map((sub) => (
                  <AttemptHistoryRow
                    key={sub.id}
                    submission={sub}
                    examSlugOrId={examSlugOrId}
                  />
                ))}
              </div>

              {historyTotalPages > 1 && (
                <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground">
                  <span className="tabular-nums">
                    Trang {historyPage}/{historyTotalPages}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={historyPage <= 1}
                      onClick={() => setHistoryPage((p) => Math.max(1, p - 1))}
                      className="h-7 px-2.5 rounded-lg text-xs cursor-pointer"
                    >
                      Trước
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={historyPage >= historyTotalPages}
                      onClick={() =>
                        setHistoryPage((p) => Math.min(historyTotalPages, p + 1))
                      }
                      className="h-7 px-2.5 rounded-lg text-xs cursor-pointer"
                    >
                      Sau
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
        </>
      ) : (
        <section className="rounded-2xl border border-border/70 bg-card p-6 sm:p-8 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-xl">
            {guestLatestScore && (
              <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 mb-1">
                <span>Điểm thi thử gần nhất: {guestLatestScore.totalScore}/990</span>
                <span className="opacity-70">
                  ({guestLatestScore.listeningScore} L • {guestLatestScore.readingScore} R)
                </span>
              </div>
            )}
            <h2 className="text-base sm:text-lg font-bold text-foreground">
              Đăng nhập để lưu lịch sử &amp; xem biểu đồ phân tích
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Bạn có thể bấm <strong>Vào thi</strong> ở trên để làm thử đề ngay. Đăng nhập Google để lưu lại toàn bộ lịch sử làm bài, biểu đồ tiến bộ theo thời gian và thống kê độ chính xác từng Part.
            </p>
          </div>

          <Button
            type="button"
            onClick={() =>
              openLoginModal({
                title: "Đăng nhập để lưu tiến độ TOEIC",
                description:
                  "Đăng nhập Google để theo dõi biểu đồ điểm, độ chính xác từng Part và lưu lịch sử làm bài.",
              })
            }
            className="rounded-xl h-10 px-5 shrink-0 cursor-pointer"
          >
            Đăng nhập ngay
          </Button>
        </section>
      )}

      <ToeicPreExamModal
        exam={exam}
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
      />
    </div>
  );
}
