"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  Zap,
  Target,
  PenLine,
  Mail,
  Image as ImageIcon,
  ArrowRight,
  Sparkles,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Lightbulb,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/store/use-auth-store";
import { useEssays } from "@/hooks/useEssays";
import { usePicturePracticeSets } from "@/hooks/usePicturePractice";
import { useEmailPractices } from "@/hooks/useEmailPractices";

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);

  // Time of day greeting
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return { text: "Chào buổi sáng", icon: "☀️" };
    if (hour < 18) return { text: "Chào buổi chiều", icon: "🌤️" };
    return { text: "Chào buổi tối", icon: "🌙" };
  }, []);

  // User formatted name with capitalized first letter
  const formattedName = useMemo(() => {
    if (!user?.fullName) return "bạn";
    const lastName = user.fullName.trim().split(" ").pop() || "bạn";
    return lastName.charAt(0).toUpperCase() + lastName.slice(1);
  }, [user?.fullName]);

  // Fetch recent items for recommendations
  const { data: essayData, isPending: essaysLoading } = useEssays({
    pageNumber: 1,
    pageSize: 3,
  });

  const { data: pictureData, isPending: picturesLoading } =
    usePicturePracticeSets({
      pageNumber: 1,
      pageSize: 3,
    });

  const { data: emailData } = useEmailPractices({
    pageNumber: 1,
    pageSize: 3,
  });

  const recentEssays = essayData?.items ?? [];
  const recentPictureSets = pictureData?.items ?? [];

  // Find any in-progress item
  const inProgressEssay = recentEssays.find(
    (e) =>
      e.userProgress &&
      !e.userProgress.isCompleted &&
      e.userProgress.lastCompletedSentenceIndex > 0
  );

  return (
    <div className="space-y-8 pb-10">
      {/* 1. HERO BANNER: Tươi sáng, chào đón tràn đầy năng lượng */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-primary/15 border border-primary/20 p-6 sm:p-8 shadow-sm">
        {/* Glow orbs */}
        <div className="absolute -top-12 -right-12 size-48 rounded-full bg-primary/20 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 right-1/3 size-36 rounded-full bg-amber-400/15 blur-xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary font-bold text-xs">
              <Sparkles className="size-3.5 text-primary" />
              <span>Lộ trình thông minh cùng AI chấm bài</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground">
              {greeting.text},{" "}
              <span className="text-primary">{formattedName}</span>{" "}
              {greeting.icon}
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
              Mỗi câu bạn viết hôm nay là một bước tiến vững chắc đến sự tự tin
              diễn đạt tiếng Anh tự nhiên. Cùng bắt đầu thử thách nào!
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
            <Button
              render={<Link href="/picture-practice" />}
              className="rounded-2xl h-11 px-5 font-bold shadow-md shadow-primary/25 cursor-pointer bg-primary hover:bg-primary/90 text-primary-foreground gap-2 transition-transform hover:scale-105 active:scale-95"
            >
              <Zap className="size-4 fill-primary-foreground/30" />
              Luyện phản xạ nhanh
            </Button>
            <Button
              render={<Link href="/essays" />}
              variant="outline"
              className="rounded-2xl h-11 px-5 font-semibold bg-background/80 hover:bg-muted/80 border-border/80 cursor-pointer gap-2 transition-transform hover:scale-105"
            >
              <Compass className="size-4 text-primary" />
              Xem kho đề thi
            </Button>
          </div>
        </div>
      </section>

      {/* 2. STATS & OVERVIEW BAR */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Essays */}
        <Card className="rounded-2xl border-border/70 bg-gradient-to-br from-emerald-500/5 to-transparent hover:border-emerald-500/30 transition-all duration-200 hover:shadow-sm">
          <CardContent className="p-4 sm:p-5 flex items-center gap-3.5">
            <div className="size-12 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 shadow-2xs">
              <PenLine className="size-6" />
            </div>
            <div>
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Bài viết luận
              </div>
              <div className="text-xl sm:text-2xl font-black text-foreground mt-0.5">
                {essayData?.totalItems ?? 0} <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">bài mẫu</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Total Emails */}
        <Card className="rounded-2xl border-border/70 bg-gradient-to-br from-sky-500/5 to-transparent hover:border-sky-500/30 transition-all duration-200 hover:shadow-sm">
          <CardContent className="p-4 sm:p-5 flex items-center gap-3.5">
            <div className="size-12 rounded-2xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0 shadow-2xs">
              <Mail className="size-6 text-sky-500" />
            </div>
            <div>
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Email công sở
              </div>
              <div className="text-xl sm:text-2xl font-black text-foreground mt-0.5">
                {emailData?.totalItems ?? 0} <span className="text-xs font-bold text-sky-500">tình huống</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Total Picture Sets */}
        <Card className="rounded-2xl border-border/70 bg-gradient-to-br from-amber-500/5 to-transparent hover:border-amber-500/30 transition-all duration-200 hover:shadow-sm">
          <CardContent className="p-4 sm:p-5 flex items-center gap-3.5">
            <div className="size-12 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 shadow-2xs">
              <ImageIcon className="size-6 text-amber-500" />
            </div>
            <div>
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Miêu tả tranh
              </div>
              <div className="text-xl sm:text-2xl font-black text-foreground mt-0.5">
                {pictureData?.totalItems ?? 0} <span className="text-xs font-bold text-amber-500">bộ đề</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Daily Target */}
        <Card className="rounded-2xl border-border/70 bg-gradient-to-br from-primary/5 to-transparent hover:border-primary/30 transition-all duration-200 hover:shadow-sm">
          <CardContent className="p-4 sm:p-5 flex items-center gap-3.5">
            <div className="size-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center shrink-0 shadow-2xs">
              <Target className="size-6" />
            </div>
            <div>
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Mục tiêu hôm nay
              </div>
              <div className="text-xl sm:text-2xl font-black text-foreground mt-0.5">
                2/3 <span className="text-xs font-bold text-primary">bài viết</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* 3. CONTINUE LEARNING (Nếu có bài đang dở) */}
      {inProgressEssay && (
        <section className="rounded-2xl border border-primary/30 bg-primary/5 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="size-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 font-bold">
              <PenLine className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase text-primary tracking-wide">
                  Tiếp tục bài viết dang dở
                </span>
                <Badge variant="outline" className="text-[10px] bg-background">
                  Đang làm
                </Badge>
              </div>
              <div className="font-bold text-foreground text-sm sm:text-base mt-0.5">
                {inProgressEssay.title}
              </div>
              <div className="text-xs text-muted-foreground">
                Đã hoàn thành {inProgressEssay.userProgress?.lastCompletedSentenceIndex}/
                {inProgressEssay.totalSentences} câu
              </div>
            </div>
          </div>
          <Button
            render={
              <Link href={`/essays/${inProgressEssay.id}/practice`} />
            }
            size="sm"
            className="rounded-xl font-bold cursor-pointer shrink-0 gap-1.5"
          >
            Tiếp tục ngay
            <ArrowRight className="size-3.5" />
          </Button>
        </section>
      )}

      {/* 4. 3 CHUYÊN MỤC LUYỆN TẬP NĂNG ĐỘNG */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-foreground">
              Các kỹ năng luyện tập chính
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm">
              Chọn kỹ năng phù hợp với mục tiêu thi cử hoặc công việc của bạn
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Track 1: Essay */}
          <Link
            href="/essays"
            className="group relative overflow-hidden rounded-3xl border border-border/80 bg-card p-6 transition-all duration-300 hover:border-emerald-500/40 hover:shadow-lg hover:-translate-y-1 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="size-12 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                <PenLine className="size-6" />
              </div>

              <div>
                <h3 className="text-lg font-black text-foreground group-hover:text-emerald-600 transition-colors">
                  Luyện viết Essay
                </h3>
                <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                  Luyện dịch từng câu song ngữ, mở rộng từ vựng C1/C2 theo ngữ cảnh và cấu trúc luận điểm logic.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-border/50 flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <span>{recentEssays.length > 0 ? `${essayData?.totalItems ?? 20}+ bài luận mẫu` : "Khám phá ngay"}</span>
              <ArrowRight className="size-4 group-hover:translate-x-1.5 transition-transform" />
            </div>
          </Link>

          {/* Track 2: Email */}
          <Link
            href="/emails"
            className="group relative overflow-hidden rounded-3xl border border-border/80 bg-card p-6 transition-all duration-300 hover:border-sky-500/40 hover:shadow-lg hover:-translate-y-1 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="size-12 rounded-2xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                <Mail className="size-6" />
              </div>

              <div>
                <h3 className="text-lg font-black text-foreground group-hover:text-sky-600 transition-colors">
                  Luyện viết Email
                </h3>
                <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                  Rèn luyện phản hồi email công việc theo chuẩn TOEIC Writing Part 2 với văn phong lịch sự, chuyên nghiệp.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-border/50 flex items-center justify-between text-xs font-bold text-sky-600 dark:text-sky-400">
              <span>{emailData?.totalItems ? `${emailData.totalItems}+ tình huống` : "Khám phá ngay"}</span>
              <ArrowRight className="size-4 group-hover:translate-x-1.5 transition-transform" />
            </div>
          </Link>

          {/* Track 3: Picture Practice */}
          <Link
            href="/picture-practice"
            className="group relative overflow-hidden rounded-3xl border border-border/80 bg-card p-6 transition-all duration-300 hover:border-amber-500/40 hover:shadow-lg hover:-translate-y-1 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="size-12 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                <ImageIcon className="size-6" />
              </div>

              <div>
                <h3 className="text-lg font-black text-foreground group-hover:text-amber-600 transition-colors">
                  Miêu tả tranh
                </h3>
                <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                  Viết 1 câu hoàn chỉnh từ tranh thực tế và 2 từ khóa gợi ý. AI chấm ngữ pháp và gợi ý cách viết tự nhiên.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-border/50 flex items-center justify-between text-xs font-bold text-amber-600 dark:text-amber-400">
              <span>{recentPictureSets.length > 0 ? `${pictureData?.totalItems ?? 15}+ bộ đề thực hành` : "Khám phá ngay"}</span>
              <ArrowRight className="size-4 group-hover:translate-x-1.5 transition-transform" />
            </div>
          </Link>
        </div>
      </section>

      {/* 5. GỢI Ý BÀI HỌC HÔM NAY (Recommended Exercises) */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2/3): Đề xuất bài tập mới nhất */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-black text-foreground flex items-center gap-2">
              <Sparkles className="size-4 text-primary" />
              Đề xuất luyện tập hôm nay
            </h2>
            <Link
              href="/essays"
              className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
            >
              Xem tất cả
              <ArrowRight className="size-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {essaysLoading ? (
              <div className="p-8 text-center text-xs text-muted-foreground">
                Đang tải gợi ý đề bài...
              </div>
            ) : recentEssays.length > 0 ? (
              recentEssays.slice(0, 3).map((essay) => (
                <div
                  key={essay.id}
                  className="p-4 rounded-2xl bg-card border border-border/70 hover:border-primary/40 hover:shadow-sm transition-all duration-200 flex items-center justify-between gap-4 group"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-primary px-2 py-0.5 rounded-full bg-primary/10">
                        {essay.totalSentences} câu
                      </span>
                      {essay.userProgress?.isCompleted && (
                        <Badge
                          variant="secondary"
                          className="text-[10px] bg-emerald-500/10 text-emerald-600 flex items-center gap-1"
                        >
                          <CheckCircle2 className="size-3" />
                          Đã xong
                        </Badge>
                      )}
                    </div>
                    <div className="font-bold text-sm sm:text-base text-foreground truncate group-hover:text-primary transition-colors">
                      {essay.title}
                    </div>
                    <div className="text-xs text-muted-foreground line-clamp-1">
                      {essay.vietnamesePrompt || essay.englishPrompt}
                    </div>
                  </div>

                  <Button
                    render={<Link href={`/essays/${essay.id}`} />}
                    size="sm"
                    variant="outline"
                    className="rounded-xl font-bold cursor-pointer shrink-0 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all text-xs h-9 px-3.5"
                  >
                    Luyện viết
                  </Button>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-xs text-muted-foreground rounded-2xl border border-dashed">
                Chưa có bài luận nào được tạo.
              </div>
            )}
          </div>
        </div>

        {/* Right Column (1/3): Word of the Day & Inspiration */}
        <div className="space-y-4">
          <h2 className="text-lg sm:text-xl font-black text-foreground flex items-center gap-2">
            <Lightbulb className="size-4 text-amber-500" />
            Cụm từ giá trị trong ngày
          </h2>

          <div className="p-5 rounded-3xl bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-transparent border border-amber-500/20 space-y-3">
            <div className="flex items-center justify-between">
              <Badge className="bg-amber-500 text-white font-bold text-[10px]">
                COLLOCATION
              </Badge>
              <span className="text-[11px] font-semibold text-muted-foreground">
                C1 Level
              </span>
            </div>

            <div>
              <div className="text-base font-black text-foreground">
                Make a lasting impression
              </div>
              <div className="text-xs text-muted-foreground mt-0.5 font-medium">
                /meɪk ə ˈlæstɪŋ ɪmˈprɛʃən/
              </div>
            </div>

            <p className="text-xs text-foreground/80 italic bg-background/60 p-2.5 rounded-xl border border-border/50">
              &quot;A well-crafted introduction will make a lasting impression on the examiner.&quot;
            </p>

            <div className="text-[11px] text-muted-foreground pt-1 flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-emerald-500 shrink-0" />
              <span>Nghĩa: Tạo ấn tượng sâu sắc, khó phai.</span>
            </div>
          </div>

          {/* Mẹo viết điểm cao để cân bằng chiều cao 2 cột */}
          <div className="p-4 rounded-3xl bg-card border border-border/70 space-y-2 hover:border-primary/30 transition-colors shadow-2xs">
            <div className="flex items-center gap-2 font-bold text-xs text-foreground">
              <Sparkles className="size-3.5 text-primary" />
              <span>Mẹo viết tự nhiên (Coherence)</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Thay vì dùng nhiều câu đơn rời rạc, hãy kết nối ý bằng các liên từ chuyển ý (Moreover, In contrast, Consequently) để tăng điểm tiêu chí mạch lạc & liên kết!
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
