"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BookA,
  BookOpen,
  CheckCircle2,
  Flame,
  Headphones,
  Image as ImageIcon,
  Layers,
  Lightbulb,
  Mic,
  Target,
  TriangleAlert,
  Volume2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthStore } from "@/store/use-auth-store";
import { useIsClient } from "@/hooks/useIsClient";
import { useArticles } from "@/hooks/useArticles";
import { usePicturePracticeSets } from "@/hooks/usePicturePractice";
import { useSpeakingPracticeSets } from "@/hooks/useSpeakingPractice";
import { deckService } from "@/services/deck-service";
import { toeicService } from "@/services/toeic-service";

const DAILY_COLLOCATIONS = [
  {
    phrase: "Make a lasting impression",
    ipa: "/meɪk ə ˈlæstɪŋ ɪmˈprɛʃən/",
    level: "C1",
    example: "A well-crafted introduction will make a lasting impression on the examiner.",
    meaning: "Tạo ấn tượng sâu sắc, khó phai.",
  },
  {
    phrase: "Bridge the gap",
    ipa: "/brɪdʒ ðə ɡæp/",
    level: "C1",
    example: "Practical workshops help bridge the gap between theory and workplace skills.",
    meaning: "Thu hẹp khoảng cách (kiến thức, thế hệ, kỹ năng).",
  },
  {
    phrase: "Meet a tight deadline",
    ipa: "/miːt ə taɪt ˈdɛdlaɪn/",
    level: "B2",
    example: "Our engineering team worked closely to meet a tight deadline for the launch.",
    meaning: "Hoàn thành công việc đúng hạn gấp.",
  },
  {
    phrase: "Take something into account",
    ipa: "/teɪk ˈsʌmθɪŋ ˈɪntuː əˈkaʊnt/",
    level: "B2",
    example: "Managers should take employee feedback into account before changing policies.",
    meaning: "Cân nhắc, tính đến yếu tố nào đó.",
  },
  {
    phrase: "Broaden one's horizons",
    ipa: "/ˈbrɔːdən wʌnz həˈraɪzənz/",
    level: "C1",
    example: "Reading international journals is a great way to broaden your horizons.",
    meaning: "Mở rộng tầm nhìn và hiểu biết.",
  },
  {
    phrase: "Strike a balance",
    ipa: "/straɪk ə ˈbæləns/",
    level: "C1",
    example: "Remote workers often try to strike a balance between flexibility and focus.",
    meaning: "Tìm được sự cân bằng giữa hai yếu tố.",
  },
  {
    phrase: "Streamline the process",
    ipa: "/ˈstriːmlaɪn ðə ˈprɒsɛs/",
    level: "C1",
    example: "Automation tools can streamline the onboarding process for new hires.",
    meaning: "Tinh giản, tối ưu hóa quy trình.",
  },
];

function getDayOfYearIndex(total: number): number {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const diffDays = Math.floor((now.getTime() - startOfYear.getTime()) / 86_400_000);
  return diffDays % total;
}

function getTimeGreeting(hour: number): string {
  if (hour < 12) return "Chào buổi sáng";
  if (hour < 18) return "Chào buổi chiều";
  return "Chào buổi tối";
}

export default function DashboardPage() {
  const isClient = useIsClient();
  const user = useAuthStore((state) => state.user);
  const isLoggedIn = Boolean(user);

  const greetingText = isClient ? getTimeGreeting(new Date().getHours()) : "Xin chào";
  const dailyNote = isClient
    ? DAILY_COLLOCATIONS[getDayOfYearIndex(DAILY_COLLOCATIONS.length)]
    : DAILY_COLLOCATIONS[0];

  const speakPhrase = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  };
  const lastName = user?.fullName?.trim().split(" ").pop() || "bạn";
  const formattedName = lastName.charAt(0).toUpperCase() + lastName.slice(1);

  const { data: articleData, isPending: articlesLoading } = useArticles({
    pageNumber: 1,
    pageSize: 3,
  });

  const { data: pictureData } = usePicturePracticeSets({
    pageNumber: 1,
    pageSize: 1,
  });

  const { data: speakingData } = useSpeakingPracticeSets({
    pageNumber: 1,
    pageSize: 1,
  });

  const { data: toeicData } = useQuery({
    queryKey: ["dashboard", "toeic-count"],
    queryFn: () => toeicService.getCatalog({ pageNumber: 1, pageSize: 1 }),
    staleTime: 5 * 60 * 1000,
  });

  const { data: streakStats, isPending: streakLoading } = useQuery({
    queryKey: ["dashboard", "srs-streak", user?.id],
    queryFn: () => deckService.getStudyStreakStats(),
    enabled: isLoggedIn,
    staleTime: 60 * 1000,
  });

  const { data: wrongSummary } = useQuery({
    queryKey: ["dashboard", "toeic-wrong-summary", user?.id],
    queryFn: () => toeicService.getWrongAnswerSummary(),
    enabled: isLoggedIn,
    staleTime: 60 * 1000,
  });

  const recentArticles = articleData?.items ?? [];
  const inProgressArticle = recentArticles.find(
    (a) =>
      a.userProgress &&
      !a.userProgress.isCompleted &&
      a.userProgress.lastCompletedSentenceIndex > 0
  );

  const todayReviews = streakStats?.todayReviews ?? 0;
  const dailyGoal = streakStats?.dailyGoal ?? 20;
  const goalPct =
    dailyGoal > 0 ? Math.min(100, Math.round((todayReviews / dailyGoal) * 100)) : 0;

  const skillTracks = [
    {
      title: "Luyện thi TOEIC L&R",
      description: "Thi thử Full Test 200 câu hoặc luyện tập từng Part với lời giải chi tiết.",
      meta: `${toeicData?.totalItems ?? 0} bộ đề ETS`,
      href: "/toeic/lr",
      icon: Layers,
      iconBox: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-500/25",
      cardHover: "hover:border-emerald-500/45 hover:shadow-emerald-500/10",
      ctaText: "text-emerald-600 dark:text-emerald-400",
    },
    {
      title: "Nghe chép TOEIC",
      description: "Nghe sâu từng câu Part 1–4, chấm lỗi từng từ tức thì và đối chiếu song ngữ.",
      meta: "Luyện nghe chuyên sâu",
      href: "/toeic/dictation",
      icon: Headphones,
      iconBox: "bg-teal-500/15 text-teal-600 dark:text-teal-400 ring-1 ring-teal-500/25",
      cardHover: "hover:border-teal-500/45 hover:shadow-teal-500/10",
      ctaText: "text-teal-600 dark:text-teal-400",
    },
    {
      title: "Học từ vựng (SRS)",
      description: "Ghi nhớ từ vựng lâu dài theo thuật toán ngắt quãng SM-2 và phát âm chuẩn.",
      meta: isLoggedIn && streakStats ? `${streakStats.wordsLearnedCount} từ đã học` : "Thẻ ghi nhớ thông minh",
      href: "/decks",
      icon: BookA,
      iconBox: "bg-amber-500/15 text-amber-600 dark:text-amber-400 ring-1 ring-amber-500/25",
      cardHover: "hover:border-amber-500/45 hover:shadow-amber-500/10",
      ctaText: "text-amber-600 dark:text-amber-400",
    },
    {
      title: "Bài đọc & Luyện viết",
      description: "Đọc hiểu song ngữ theo ngữ cảnh, viết luận IELTS/TOEIC và email công sở.",
      meta: `${articleData?.totalItems ?? 0} bài học`,
      href: "/articles",
      icon: BookOpen,
      iconBox: "bg-sky-500/15 text-sky-600 dark:text-sky-400 ring-1 ring-sky-500/25",
      cardHover: "hover:border-sky-500/45 hover:shadow-sky-500/10",
      ctaText: "text-sky-600 dark:text-sky-400",
    },
    {
      title: "Luyện Speaking",
      description: "Phản xạ nói theo chủ đề, nhận diện giọng nói và AI chấm phát âm chi tiết.",
      meta: `${speakingData?.totalItems ?? 0} bài luyện nói`,
      href: "/speaking-practice",
      icon: Mic,
      iconBox: "bg-violet-500/15 text-violet-600 dark:text-violet-400 ring-1 ring-violet-500/25",
      cardHover: "hover:border-violet-500/45 hover:shadow-violet-500/10",
      ctaText: "text-violet-600 dark:text-violet-400",
    },
    {
      title: "Miêu tả tranh",
      description: "Viết câu hoàn chỉnh từ tranh thực tế và 2 từ khóa gợi ý cho TOEIC Part 1.",
      meta: `${pictureData?.totalItems ?? 0} bộ đề`,
      href: "/picture-practice",
      icon: ImageIcon,
      iconBox: "bg-rose-500/15 text-rose-600 dark:text-rose-400 ring-1 ring-rose-500/25",
      cardHover: "hover:border-rose-500/45 hover:shadow-rose-500/10",
      ctaText: "text-rose-600 dark:text-rose-400",
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-8 pb-12">
      {/* 1. Hero chào mừng giàu năng lượng */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-emerald-500/15 via-teal-500/10 to-sky-500/10 border border-primary/25 p-4 sm:p-6 md:p-8 shadow-sm">
        <div className="absolute -top-14 -right-14 size-52 rounded-full bg-emerald-400/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 right-1/3 size-40 rounded-full bg-amber-400/15 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-1 sm:space-y-2.5 max-w-2xl">
            <h1 className="text-xl sm:text-3xl md:text-4xl font-black tracking-tight text-foreground">
              {greetingText},{" "}
              <span className="text-primary">{formattedName}</span>
            </h1>
            <p className="hidden sm:block text-sm sm:text-base text-muted-foreground leading-relaxed">
              Duy trì nhịp học mỗi ngày với lộ trình TOEIC, từ vựng SRS và luyện kỹ năng cùng AI chấm bài.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
            <Button
              render={<Link href="/toeic/lr" />}
              className="rounded-xl sm:rounded-2xl h-10 sm:h-11 px-3.5 sm:px-5 text-xs sm:text-sm font-bold shadow-md shadow-primary/25 cursor-pointer gap-1.5 sm:gap-2 transition-transform hover:scale-[1.02] active:scale-95"
            >
              <span>Luyện thi TOEIC</span>
              <ArrowRight className="size-3.5 sm:size-4 shrink-0" />
            </Button>
            <Button
              render={<Link href="/decks/study" />}
              variant="outline"
              className="rounded-xl sm:rounded-2xl h-10 sm:h-11 px-3.5 sm:px-5 text-xs sm:text-sm font-semibold bg-background/90 hover:bg-background border-border/80 cursor-pointer transition-transform hover:scale-[1.02]"
            >
              Ôn thẻ SRS
            </Button>
          </div>
        </div>
      </section>

      {/* 2. Thanh 4 chỉ số có sắc độ riêng theo từng mục */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <Card className="rounded-2xl border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 via-emerald-500/[0.03] to-card shadow-2xs hover:shadow-md hover:border-emerald-500/40 transition-all">
          <CardContent className="p-3 sm:p-5 space-y-2 sm:space-y-2.5">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11px] sm:text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider truncate">
                Mục tiêu hôm nay
              </span>
              <div className="size-7 sm:size-8 rounded-lg sm:rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Target className="size-3.5 sm:size-4" />
              </div>
            </div>
            {isLoggedIn ? (
              streakLoading ? (
                <Skeleton className="h-7 w-24 sm:w-28" />
              ) : (
                <>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xl sm:text-2xl font-black text-foreground tabular-nums">
                      {todayReviews}/{dailyGoal}
                    </span>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {goalPct}%
                    </span>
                  </div>
                  <Progress value={goalPct} trackClassName="h-1.5 sm:h-2" />
                </>
              )
            ) : (
              <p className="text-[11px] sm:text-xs text-muted-foreground pt-1">
                Đăng nhập để theo dõi mục tiêu mỗi ngày.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-amber-500/25 bg-gradient-to-br from-amber-500/12 via-orange-500/[0.04] to-card shadow-2xs hover:shadow-md hover:border-amber-500/40 transition-all">
          <CardContent className="p-3 sm:p-5 space-y-1 sm:space-y-1.5">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11px] sm:text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider truncate">
                Chuỗi ngày học
              </span>
              <div className="size-7 sm:size-8 rounded-lg sm:rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Flame className="size-3.5 sm:size-4" />
              </div>
            </div>
            {isLoggedIn ? (
              streakLoading ? (
                <Skeleton className="h-7 w-20 sm:w-24" />
              ) : (
                <>
                  <div className="text-xl sm:text-2xl font-black text-foreground tabular-nums">
                    {streakStats?.currentStreak ?? 0}{" "}
                    <span className="text-[11px] sm:text-xs font-semibold text-amber-600 dark:text-amber-400">
                      ngày
                    </span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-muted-foreground tabular-nums truncate">
                    Kỷ lục: {streakStats?.longestStreak ?? 0}d · Nhớ {streakStats?.retentionRate ?? 0}%
                  </p>
                </>
              )
            ) : (
              <p className="text-[11px] sm:text-xs text-muted-foreground pt-1">
                Giữ nhịp học để tăng tỷ lệ ghi nhớ.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-sky-500/25 bg-gradient-to-br from-sky-500/10 via-cyan-500/[0.03] to-card shadow-2xs hover:shadow-md hover:border-sky-500/40 transition-all">
          <CardContent className="p-3 sm:p-5 space-y-1 sm:space-y-1.5">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11px] sm:text-xs font-bold text-sky-700 dark:text-sky-400 uppercase tracking-wider truncate">
                Kho đề &amp; Bài
              </span>
              <div className="size-7 sm:size-8 rounded-lg sm:rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                <BookOpen className="size-3.5 sm:size-4" />
              </div>
            </div>
            <div className="text-xl sm:text-2xl font-black text-foreground tabular-nums">
              {(toeicData?.totalItems ?? 0) + (articleData?.totalItems ?? 0)}
            </div>
            <p className="text-[11px] sm:text-xs text-muted-foreground tabular-nums truncate">
              {toeicData?.totalItems ?? 0} đề · {articleData?.totalItems ?? 0} bài đọc
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-rose-500/25 bg-gradient-to-br from-rose-500/10 via-rose-500/[0.03] to-card shadow-2xs hover:shadow-md hover:border-rose-500/40 transition-all">
          <CardContent className="p-3 sm:p-5 space-y-1 sm:space-y-1.5">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11px] sm:text-xs font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider truncate">
                Sổ tay câu sai
              </span>
              <div className="size-7 sm:size-8 rounded-lg sm:rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <TriangleAlert className="size-3.5 sm:size-4" />
              </div>
            </div>
            {isLoggedIn ? (
              <>
                <div className="text-xl sm:text-2xl font-black text-foreground tabular-nums">
                  {wrongSummary?.totalCount ?? 0}{" "}
                  <span className="text-[11px] sm:text-xs font-semibold text-rose-600 dark:text-rose-400">
                    câu
                  </span>
                </div>
                <Link
                  href="/toeic/wrong-answers"
                  className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline"
                >
                  <span>Mở sổ tay</span>
                  <ArrowRight className="size-3" />
                </Link>
              </>
            ) : (
              <p className="text-[11px] sm:text-xs text-muted-foreground pt-1">
                Tự động gom câu sai TOEIC.
              </p>
            )}
          </CardContent>
        </Card>
      </section>

      {/* 3. Tiếp tục bài học dang dở */}
      {inProgressArticle && (
        <section className="rounded-2xl border border-primary/30 bg-primary/5 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-[10px] bg-background">
                Đang học dở
              </Badge>
              <span className="text-xs text-muted-foreground tabular-nums">
                {inProgressArticle.userProgress?.lastCompletedSentenceIndex}/
                {inProgressArticle.totalSentences} câu
              </span>
            </div>
            <div className="font-bold text-foreground text-sm sm:text-base truncate">
              {inProgressArticle.titleEn}
            </div>
            <Progress
              value={Math.round(
                ((inProgressArticle.userProgress?.lastCompletedSentenceIndex ?? 0) /
                  Math.max(1, inProgressArticle.totalSentences)) *
                  100
              )}
              trackClassName="h-1.5 max-w-xs"
            />
          </div>
          <Button
            render={
              <Link href={`/articles/${inProgressArticle.slug || inProgressArticle.id}`} />
            }
            size="sm"
            className="rounded-xl font-semibold cursor-pointer shrink-0 gap-1.5"
          >
            <span>Tiếp tục ngay</span>
            <ArrowRight className="size-3.5" />
          </Button>
        </section>
      )}

      {/* 4. Toàn bộ 6 chuyên mục luyện tập (3x2 cân đối) */}
      <section className="space-y-3 sm:space-y-4">
        <div>
          <h2 className="text-base sm:text-xl font-bold tracking-tight text-foreground">
            Các kỹ năng luyện tập
          </h2>
          <p className="hidden sm:block text-muted-foreground text-xs sm:text-sm">
            Chọn kỹ năng phù hợp với mục tiêu thi cử hoặc công việc của bạn
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {skillTracks.map((track) => {
            const Icon = track.icon;
            return (
              <Link
                key={track.href}
                href={track.href}
                className={`group rounded-2xl sm:rounded-3xl border border-border/80 bg-card p-3.5 sm:p-5 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 flex flex-col justify-between gap-2.5 sm:gap-4 ${track.cardHover}`}
              >
                <div className="space-y-2 sm:space-y-3.5">
                  <div className={`size-9 sm:size-12 rounded-xl sm:rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200 ${track.iconBox}`}>
                    <Icon className="size-4.5 sm:size-6" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                      {track.title}
                    </h3>
                    <p className="hidden sm:block text-xs text-muted-foreground mt-1 leading-relaxed">
                      {track.description}
                    </p>
                  </div>
                </div>

                <div className="pt-2 sm:pt-3 border-t border-border/50 flex items-center justify-between text-[11px] sm:text-xs font-bold gap-1">
                  <span className="text-muted-foreground font-medium truncate">{track.meta}</span>
                  <span className={`inline-flex items-center gap-1 shrink-0 ${track.ctaText}`}>
                    <span className="hidden sm:inline">Bắt đầu</span>
                    <ArrowRight className="size-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 5. Bento 2 cột: Bài học gợi ý (8 cột) + Góc ghi chú (4 cột) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-bold text-foreground">
              Đề xuất bài đọc &amp; viết mới
            </h2>
            <Link
              href="/articles"
              className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              Xem tất cả
              <ArrowRight className="size-3" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {articlesLoading ? (
              <div className="space-y-2.5">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-20 w-full rounded-2xl" />
                ))}
              </div>
            ) : recentArticles.length > 0 ? (
              recentArticles.slice(0, 3).map((article) => (
                <div
                  key={article.id}
                  className="p-3 sm:p-4 rounded-2xl bg-card border border-border/70 hover:border-primary/40 transition-colors flex items-center justify-between gap-3 sm:gap-4 group"
                >
                  <div className="space-y-0.5 sm:space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[11px] sm:text-xs text-muted-foreground">
                      <span className="tabular-nums">{article.totalSentences} câu</span>
                      {article.topicName && <span className="truncate">· {article.topicName}</span>}
                      {article.userProgress?.isCompleted && (
                        <Badge
                          variant="secondary"
                          className="text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        >
                          Đã xong
                        </Badge>
                      )}
                    </div>
                    <div className="font-bold text-sm sm:text-base text-foreground truncate group-hover:text-primary transition-colors">
                      {article.titleEn}
                    </div>
                    <div className="text-xs text-muted-foreground line-clamp-1">
                      {article.titleVi || article.summary}
                    </div>
                  </div>

                  <Button
                    render={<Link href={`/articles/${article.slug || article.id}`} />}
                    size="sm"
                    variant="outline"
                    className="rounded-xl font-semibold cursor-pointer shrink-0 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors text-xs h-8 sm:h-9 px-2.5 sm:px-3.5"
                  >
                    Học ngay
                  </Button>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-xs text-muted-foreground rounded-2xl border border-dashed">
                Chưa có bài học nào được tạo.
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-foreground flex items-center gap-2">
            <Lightbulb className="size-4 text-amber-500" />
            Góc ghi chú học tập
          </h2>

          <Card className="rounded-2xl border-amber-500/25 bg-gradient-to-br from-amber-500/8 via-orange-500/4 to-transparent shadow-2xs">
            <CardContent className="p-4 sm:p-5 space-y-2.5 sm:space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Collocation · {dailyNote.level}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => speakPhrase(dailyNote.phrase)}
                  aria-label={`Nghe phát âm ${dailyNote.phrase}`}
                  className="h-7 px-2 rounded-lg text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/15 cursor-pointer gap-1"
                >
                  <Volume2 className="size-3.5" />
                  <span>Nghe</span>
                </Button>
              </div>

              <div>
                <div className="text-base font-extrabold text-foreground">
                  {dailyNote.phrase}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {dailyNote.ipa}
                </div>
              </div>

              <p className="text-xs text-foreground/85 italic bg-background/70 p-2.5 rounded-xl border border-border/50">
                &quot;{dailyNote.example}&quot;
              </p>

              <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-emerald-500 shrink-0" />
                <span>Nghĩa: {dailyNote.meaning}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="hidden sm:block rounded-2xl border-border/70 bg-card shadow-2xs">
            <CardContent className="p-4 space-y-1.5">
              <div className="font-bold text-xs text-foreground">
                Mẹo viết mạch lạc (Coherence)
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Kết nối ý bằng liên từ chuyển ý (Moreover, In contrast, Consequently) giúp bài viết tự nhiên và ăn điểm mạch lạc.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
