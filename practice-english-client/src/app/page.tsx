import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  GraduationCap,
  Headphones,
  Image as ImageIcon,
  Layers,
  Mic,
  Volume2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { ScrollReveal } from "@/components/landing/ScrollReveal";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "/",
    siteName: "PracticeEnglish",
    title: "PracticeEnglish — Luyện Tiếng Anh Thông Minh",
    description:
      "Nền tảng luyện tập tiếng Anh toàn diện: TOEIC L&R, Nghe chép, Đọc viết với AI & SRS.",
    images: [
      {
        url: "/images/og-cover.png",
        width: 1200,
        height: 630,
        alt: "PracticeEnglish — Luyện Tiếng Anh Thông Minh",
        type: "image/png",
      },
    ],
  },
};

const CAPABILITIES = [
  { value: "7 Parts", label: "Chuẩn đề thi ETS CBT", accent: "text-blue-600 dark:text-blue-400", borderHover: "hover:border-blue-500/40" },
  { value: "Theo câu", label: "Nghe chép tách timestamp", accent: "text-emerald-600 dark:text-emerald-400", borderHover: "hover:border-emerald-500/40" },
  { value: "Song ngữ", label: "Đọc hiểu & chấm viết AI", accent: "text-teal-600 dark:text-teal-400", borderHover: "hover:border-teal-500/40" },
  { value: "SRS", label: "Ôn từ đúng thời điểm quên", accent: "text-amber-600 dark:text-amber-400", borderHover: "hover:border-amber-500/40" },
] as const;

const ROW1_SECONDARY_FEATURES = [
  {
    title: "Nghe chép TOEIC (Dictation)",
    description:
      "Tách audio theo từng câu có timestamp, lặp đoạn, chỉnh tốc độ phát và kiểm tra chính tả từng từ ngay lập tức.",
    href: "/toeic/dictation",
    icon: Headphones,
    iconBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    title: "Bài đọc song ngữ & Luyện viết AI",
    description:
      "Đọc hiểu song ngữ Anh–Việt, tra nghĩa tại chỗ và thực hành viết câu với gợi ý sửa lỗi ngữ pháp, diễn đạt từ AI.",
    href: "/articles",
    icon: BookOpen,
    iconBg: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
  },
] as const;

const ROW2_SECONDARY_FEATURES = [
  {
    title: "Miêu tả tranh (Picture Practice)",
    description:
      "Rèn phản xạ quan sát và diễn đạt câu tiếng Anh tự nhiên qua hình ảnh thực tế kèm chấm chữa chi tiết.",
    href: "/picture-practice",
    icon: ImageIcon,
    iconBg: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
  },
  {
    title: "Luyện Speaking theo mẫu câu",
    description:
      "Nghe giọng mẫu chuẩn, ghi âm luyện nói trực tiếp trên trình duyệt và cải thiện phát âm, độ trôi chảy mỗi ngày.",
    href: "/speaking-practice",
    icon: Mic,
    iconBg: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  },
] as const;

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Luyện tập tập trung",
    description:
      "Làm đề TOEIC L&R, nghe chép tách câu hoặc đọc viết trong không gian tối giản, không quảng cáo gây xao nhãng.",
    badgeClass: "bg-blue-500/10 border-blue-500/25 text-blue-600 dark:text-blue-400",
    hoverClass: "hover:border-blue-500/35",
  },
  {
    step: "02",
    title: "Ghi nhận đúng lỗ hổng",
    description:
      "Câu trả lời sai tự động lưu vào Sổ tay câu sai; từ vựng mới gặp trong bài đọc hay đề thi được thêm thẳng vào bộ thẻ cá nhân.",
    badgeClass: "bg-amber-500/10 border-amber-500/25 text-amber-600 dark:text-amber-400",
    hoverClass: "hover:border-amber-500/35",
  },
  {
    step: "03",
    title: "Ôn lại đúng thời điểm vàng",
    description:
      "Thuật toán lặp lại ngắt quãng (SRS) nhắc bạn ôn tập ngay trước khi quên, giúp tăng điểm bền vững với thời gian tối thiểu.",
    badgeClass: "bg-emerald-500/10 border-emerald-500/25 text-emerald-600 dark:text-emerald-400",
    hoverClass: "hover:border-emerald-500/35",
  },
] as const;

const FAQS = [
  {
    q: "Có cần đăng ký tài khoản để học thử không?",
    a: "Bạn có thể truy cập trực tiếp Bảng điều khiển, làm thử đề TOEIC, luyện nghe chép hoặc đọc bài mà không bắt buộc đăng nhập. Khi đăng nhập bằng Google, tiến độ, Sổ tay câu sai và bộ thẻ SRS sẽ được đồng bộ trên mọi thiết bị.",
  },
  {
    q: "Chế độ Thi thử TOEIC L&R khác gì chế độ Luyện tập?",
    a: "Chế độ Thi thử mô phỏng đúng bài thi ETS CBT (nghe liên tục không tua, không xem đáp án giữa giờ, đếm ngược 120 phút). Chế độ Luyện tập cho phép chọn từng Part, tua audio, bật/tắt dịch song ngữ và xem giải thích dẫn chứng ngay sau khi chọn đáp án.",
  },
  {
    q: "Thuật toán ôn từ vựng SRS hoạt động thế nào?",
    a: "Dựa trên mức độ ghi nhớ của bạn sau mỗi lần lật thẻ (Again / Hard / Good / Easy), hệ thống tự tính khoảng thời gian ôn lại tối ưu từ vài giờ đến nhiều tuần để bạn không phải học lại từ đầu.",
  },
  {
    q: "Có thể cài PracticeEnglish lên điện thoại như ứng dụng không?",
    a: "Có. PracticeEnglish hỗ trợ chuẩn PWA, bạn có thể cài đặt trực tiếp từ trình duyệt Chrome/Safari lên màn hình chính điện thoại hoặc máy tính và học mượt mà với giao diện tối ưu riêng cho màn hình nhỏ.",
  },
] as const;

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground relative overflow-x-clip">
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-40 left-1/4 size-[320px] sm:size-[460px] rounded-full bg-primary/12 blur-[110px] opacity-75 animate-pulse motion-reduce:animate-none [animation-duration:7s]" />
        <div className="absolute top-1/3 -right-32 size-[260px] sm:size-[380px] rounded-full bg-blue-500/10 blur-[100px] opacity-65 animate-pulse motion-reduce:animate-none [animation-duration:9s]" />
        <div className="absolute bottom-0 left-1/3 size-[240px] sm:size-[340px] rounded-full bg-amber-400/8 blur-[100px] opacity-55" />
      </div>

      <LandingNavbar />

      <main className="flex-1 relative z-10">
        <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 pb-12 sm:pt-16 sm:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5 sm:space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 motion-reduce:animate-none">
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                Nền tảng tự học Tiếng Anh toàn diện
              </p>
              <h1 className="text-[1.875rem] leading-[1.18] sm:text-5xl sm:leading-[1.14] font-black tracking-tight text-foreground">
                Luyện tiếng Anh bài bản từ{" "}
                <span className="bg-gradient-to-r from-emerald-500 via-teal-400 to-blue-500 dark:from-emerald-400 dark:via-teal-300 dark:to-sky-400 bg-clip-text text-transparent">
                  TOEIC L&amp;R
                </span>{" "}
                đến giao tiếp thực tế.
              </h1>
              <p className="text-sm sm:text-lg text-muted-foreground leading-relaxed max-w-xl">
                Phòng thi TOEIC chuẩn CBT, nghe chép tách từng câu, đọc hiểu song ngữ luyện viết cùng AI và ghi nhớ từ vựng bằng lặp lại ngắt quãng SRS — tất cả trong một không gian học gọn nhẹ.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                <Button
                  render={<Link href="/dashboard" />}
                  size="lg"
                  className="h-10 sm:h-11 px-4 sm:px-6 rounded-full text-xs sm:text-sm font-semibold shadow-sm gap-1.5 sm:gap-2 cursor-pointer hover:-translate-y-0.5 motion-reduce:transform-none transition-transform"
                >
                  <span>Bắt đầu học miễn phí</span>
                  <ArrowRight className="size-3.5 sm:size-4" />
                </Button>
                <Button
                  render={<Link href="/toeic/lr" />}
                  variant="outline"
                  size="lg"
                  className="h-10 sm:h-11 px-4 sm:px-6 rounded-full text-xs sm:text-sm font-semibold cursor-pointer hover:-translate-y-0.5 motion-reduce:transform-none transition-transform"
                >
                  <span>Thi thử TOEIC L&amp;R</span>
                </Button>
              </div>

              <p className="text-xs text-muted-foreground pt-1 leading-relaxed">
                Học thử ngay không cần thẻ • Đồng bộ tiến độ qua Google • Hỗ trợ cài đặt PWA trên di động
              </p>
            </div>

            <div className="lg:col-span-6 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-150 fill-mode-both motion-reduce:animate-none">
              <div className="group/preview rounded-2xl sm:rounded-3xl border border-border/80 bg-card/95 shadow-xl shadow-primary/5 hover:shadow-2xl hover:shadow-primary/10 hover:border-primary/30 transition-all duration-500 motion-reduce:transition-none overflow-hidden">
                <div className="px-4 sm:px-5 py-3 sm:py-3.5 border-b border-border/70 bg-muted/30 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="size-2.5 rounded-full bg-blue-500 animate-pulse motion-reduce:animate-none shrink-0" aria-hidden="true" />
                    <span className="text-xs font-bold text-foreground truncate">
                      ETS Practice Test • Part 3 (Conversations)
                    </span>
                  </div>
                  <span className="font-mono text-2xs sm:text-xs font-semibold px-2 sm:px-2.5 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/25 text-blue-600 dark:text-blue-400 tabular-nums shrink-0">
                    01:42:15
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-border/70">
                  <div className="p-4 sm:p-5 space-y-3.5 bg-card/50">
                    <div className="rounded-xl bg-muted/50 border border-border/60 p-3 space-y-2">
                      <div className="flex items-center justify-between text-2xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                          <Volume2 className="size-3.5 text-blue-500" />
                          <span>Audio (1.0x)</span>
                          <span className="inline-flex items-end gap-0.5 h-3 ml-0.5" aria-hidden="true">
                            <span className="w-0.5 h-1.5 bg-blue-500 rounded-full animate-pulse motion-reduce:animate-none" />
                            <span className="w-0.5 h-3 bg-teal-400 rounded-full animate-pulse motion-reduce:animate-none [animation-delay:150ms]" />
                            <span className="w-0.5 h-2 bg-primary rounded-full animate-pulse motion-reduce:animate-none [animation-delay:300ms]" />
                            <span className="w-0.5 h-2.5 bg-blue-400 rounded-full animate-pulse motion-reduce:animate-none [animation-delay:450ms]" />
                          </span>
                        </span>
                        <span className="font-mono tabular-nums">00:18 / 00:42</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                        <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-blue-500 to-emerald-400 transition-all duration-700 group-hover/preview:w-3/5 motion-reduce:transition-none" />
                      </div>
                    </div>

                    <div className="space-y-2 text-xs leading-relaxed">
                      <p className="text-2xs font-bold uppercase tracking-wider text-muted-foreground">
                        Transcript &amp; Dẫn chứng
                      </p>
                      <p className="text-foreground/90">
                        <strong className="text-blue-500 dark:text-blue-400">Man:</strong> Excuse me, I bought this tablet last week,{" "}
                        <mark className="rounded px-1 py-0.5 bg-amber-400/20 text-amber-950 dark:text-amber-200 font-medium">
                          but the screen isn&apos;t responding
                        </mark>
                        .
                      </p>
                      <p className="text-2xs text-muted-foreground">
                        ↳ Xin lỗi, tuần trước tôi có mua chiếc máy tính bảng này nhưng màn hình không phản hồi.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <p className="text-xs font-semibold text-foreground leading-snug">
                        32. Where does the conversation most likely take place?
                      </p>
                      <div className="space-y-1.5 text-xs">
                        <div className="px-3 py-2 rounded-xl border border-border/70 text-muted-foreground">
                          (A) At a travel agency
                        </div>
                        <div className="px-3 py-2 rounded-xl border border-emerald-500/50 bg-emerald-500/10 text-foreground font-semibold flex items-center justify-between gap-2">
                          <span>(B) At an electronics repair shop</span>
                          <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
                        </div>
                        <div className="px-3 py-2 rounded-xl border border-border/70 text-muted-foreground">
                          (C) At a shipping warehouse
                        </div>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-border/60 flex items-center justify-between text-2xs text-muted-foreground">
                      <span>Ôn SRS hôm nay: <strong className="text-amber-600 dark:text-amber-400">18/20 thẻ</strong></span>
                      <span className="font-semibold text-primary">Lưu từ vào Deck</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <ScrollReveal className="mt-10 sm:mt-16 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4" delayMs={100}>
            {CAPABILITIES.map((cap) => (
              <div
                key={cap.value}
                className={`rounded-2xl border border-border/70 bg-card/70 px-4 py-3.5 sm:px-5 sm:py-4 space-y-0.5 transition-colors motion-reduce:transition-none ${cap.borderHover}`}
              >
                <p className={`text-base sm:text-xl font-black tracking-tight ${cap.accent}`}>{cap.value}</p>
                <p className="text-xs sm:text-sm text-muted-foreground">{cap.label}</p>
              </div>
            ))}
          </ScrollReveal>
        </section>

        <section
          id="tinh-nang"
          className="scroll-mt-16 mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-20 border-t border-border/60"
        >
          <ScrollReveal className="max-w-2xl space-y-2.5 mb-8 sm:mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              6 công cụ luyện tập thực chiến trong một nền tảng
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Chọn đúng kỹ năng bạn cần cải thiện hôm nay và bắt đầu ngay chỉ với một chạm.
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <ScrollReveal className="md:col-span-2" delayMs={50}>
              <Link
                href="/toeic/lr"
                className="group h-full rounded-2xl border border-blue-500/25 bg-gradient-to-br from-blue-500/[0.06] via-card to-card p-5 sm:p-6 hover:-translate-y-1 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-300 motion-reduce:transition-none motion-reduce:transform-none flex flex-col sm:flex-row justify-between gap-5 cursor-pointer"
              >
                <div className="space-y-3 flex-1">
                  <div className="size-11 rounded-xl flex items-center justify-center bg-blue-500/10 text-blue-600 dark:text-blue-400 group-hover:scale-105 motion-reduce:transform-none transition-transform">
                    <GraduationCap className="size-5" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    Luyện thi TOEIC L&amp;R chuẩn CBT
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Giao diện 2 cột kéo thả như phòng thi thật, hỗ trợ Luyện tập từng Part, Thi thử 120 phút, dẫn chứng 2 chiều và gom câu sai.
                  </p>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 pt-1">
                    <span>Mở phòng thi TOEIC</span>
                    <ArrowRight className="size-3.5 group-hover:translate-x-1 motion-reduce:transform-none transition-transform" />
                  </div>
                </div>

                <div className="sm:w-48 shrink-0 rounded-xl border border-border/70 bg-background/80 p-3 space-y-2 self-stretch sm:self-center w-full">
                  <p className="text-2xs font-bold uppercase tracking-wider text-muted-foreground">
                    2 Chế độ làm bài
                  </p>
                  <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-2.5 py-2">
                    <p className="text-xs font-bold text-foreground">Thi thử Full Test</p>
                    <p className="text-2xs text-muted-foreground">120p • Nghe liên tục</p>
                  </div>
                  <div className="rounded-lg border border-border/70 bg-card px-2.5 py-2">
                    <p className="text-xs font-bold text-foreground">Luyện tập từng Part</p>
                    <p className="text-2xs text-muted-foreground">Song ngữ • Giải thích</p>
                  </div>
                </div>
              </Link>
            </ScrollReveal>

            {ROW1_SECONDARY_FEATURES.map((item, idx) => (
              <SecondaryFeatureCard key={item.href} item={item} delayMs={(idx + 1) * 70} />
            ))}

            <ScrollReveal className="md:col-span-2" delayMs={210}>
              <Link
                href="/decks"
                className="group h-full rounded-2xl border border-amber-500/25 bg-gradient-to-br from-amber-500/[0.06] via-card to-card p-5 sm:p-6 hover:-translate-y-1 hover:border-amber-500/50 hover:shadow-lg hover:shadow-amber-500/5 transition-all duration-300 motion-reduce:transition-none motion-reduce:transform-none flex flex-col sm:flex-row justify-between gap-5 cursor-pointer"
              >
                <div className="space-y-3 flex-1">
                  <div className="size-11 rounded-xl flex items-center justify-center bg-amber-500/10 text-amber-600 dark:text-amber-400 group-hover:scale-105 motion-reduce:transform-none transition-transform">
                    <Layers className="size-5" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                    Từ vựng Spaced Repetition (SRS)
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Tự động lên lịch ôn tập theo đường cong quên lãng, theo dõi chuỗi ngày học (Streak) và lưu từ trực tiếp từ bài đọc hay đề TOEIC.
                  </p>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400 pt-1">
                    <span>Mở kho từ vựng SRS</span>
                    <ArrowRight className="size-3.5 group-hover:translate-x-1 motion-reduce:transform-none transition-transform" />
                  </div>
                </div>

                <div className="sm:w-48 shrink-0 rounded-xl border border-border/70 bg-background/80 p-3 space-y-2 self-stretch sm:self-center w-full">
                  <p className="text-2xs font-bold uppercase tracking-wider text-muted-foreground">
                    Nhắc ôn thông minh
                  </p>
                  <div className="grid grid-cols-2 gap-1.5 text-2xs font-semibold text-center">
                    <div className="rounded-md border border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400 py-1.5">
                      Again • 10p
                    </div>
                    <div className="rounded-md border border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-400 py-1.5">
                      Hard • 12h
                    </div>
                    <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 py-1.5">
                      Good • 3d
                    </div>
                    <div className="rounded-md border border-blue-500/25 bg-blue-500/10 text-blue-600 dark:text-blue-400 py-1.5">
                      Easy • 7d
                    </div>
                  </div>
                </div>
              </Link>
            </ScrollReveal>

            {ROW2_SECONDARY_FEATURES.map((item, idx) => (
              <SecondaryFeatureCard key={item.href} item={item} delayMs={(idx + 4) * 70} />
            ))}
          </div>
        </section>

        <section
          id="lo-trinh"
          className="scroll-mt-16 mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-20 border-t border-border/60"
        >
          <ScrollReveal className="max-w-2xl space-y-2.5 mb-8 sm:mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Vòng lặp học tập khép kín giúp nhớ lâu hơn
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Mỗi bài làm không kết thúc ở điểm số — mọi câu sai và từ mới đều được chuyển hóa thành dữ liệu ôn tập cá nhân.
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 relative">
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-11 left-[18%] right-[18%] h-px border-t border-dashed border-primary/35 z-0"
            />
            {WORKFLOW_STEPS.map((item, idx) => (
              <ScrollReveal key={item.step} delayMs={idx * 100} className="relative z-10">
                <div className={`h-full rounded-2xl border border-border/70 bg-card/90 p-5 sm:p-6 space-y-3 hover:-translate-y-0.5 transition-all duration-300 motion-reduce:transition-none motion-reduce:transform-none ${item.hoverClass}`}>
                  <div className={`inline-flex items-center justify-center size-9 rounded-xl border font-mono text-sm font-bold ${item.badgeClass}`}>
                    {item.step}
                  </div>
                  <h3 className="text-lg font-bold text-foreground">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </section>

        <section
          id="faq"
          className="scroll-mt-16 mx-auto max-w-4xl px-4 sm:px-6 py-12 sm:py-20 border-t border-border/60"
        >
          <ScrollReveal className="text-center space-y-2 mb-8 sm:mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Câu hỏi thường gặp</h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Giải đáp nhanh trước khi bạn bắt đầu buổi học đầu tiên.
            </p>
          </ScrollReveal>

          <ScrollReveal className="space-y-3" delayMs={80}>
            {FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-2xl border border-border/70 bg-card px-4 sm:px-5 py-3.5 sm:py-4 hover:border-primary/30 transition-colors motion-reduce:transition-none [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex items-center justify-between gap-4 min-h-[36px] cursor-pointer list-none font-semibold text-sm sm:text-base text-foreground rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                  <span>{faq.q}</span>
                  <ChevronDown className="size-4 text-muted-foreground shrink-0 group-open:rotate-180 motion-reduce:transition-none transition-transform duration-200" />
                </summary>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </ScrollReveal>
        </section>

        <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-14 sm:pb-24">
          <ScrollReveal>
            <div className="rounded-3xl border border-primary/25 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-7 sm:p-12 text-center space-y-5">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Sẵn sàng nâng band TOEIC và phản xạ tiếng Anh mỗi ngày?
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">
                Mở bảng điều khiển để chọn đề thi thử, bài nghe chép hoặc bộ thẻ từ vựng phù hợp với mục tiêu của bạn.
              </p>
              <div className="pt-1 flex justify-center">
                <Button
                  render={<Link href="/dashboard" />}
                  size="lg"
                  className="h-10 sm:h-11 px-6 sm:px-7 rounded-full text-sm font-semibold shadow-sm gap-2 cursor-pointer hover:-translate-y-0.5 motion-reduce:transform-none transition-transform"
                >
                  <span>Vào bảng điều khiển ngay</span>
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </div>
          </ScrollReveal>
        </section>
      </main>

      <footer className="border-t border-border/70 bg-card/40 relative z-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p className="font-semibold text-foreground text-center sm:text-left">
            Practice<span className="text-primary">English</span> — Luyện Tiếng Anh Thông Minh
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link href="/dashboard" className="hover:text-foreground transition-colors">
              Tổng quan
            </Link>
            <Link href="/toeic/lr" className="hover:text-foreground transition-colors">
              TOEIC L&amp;R
            </Link>
            <Link href="/toeic/dictation" className="hover:text-foreground transition-colors">
              Nghe chép
            </Link>
            <Link href="/articles" className="hover:text-foreground transition-colors">
              Đọc &amp; Viết
            </Link>
            <Link href="/decks" className="hover:text-foreground transition-colors">
              Từ vựng SRS
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

type SecondaryFeatureItem =
  | (typeof ROW1_SECONDARY_FEATURES)[number]
  | (typeof ROW2_SECONDARY_FEATURES)[number];

function SecondaryFeatureCard({
  item,
  delayMs,
}: {
  item: SecondaryFeatureItem;
  delayMs: number;
}) {
  const Icon = item.icon;
  return (
    <ScrollReveal delayMs={delayMs}>
      <Link
        href={item.href}
        className="group h-full rounded-2xl border border-border/70 bg-card p-5 sm:p-6 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md transition-all duration-300 motion-reduce:transition-none motion-reduce:transform-none flex flex-col justify-between gap-5 cursor-pointer"
      >
        <div className="space-y-3.5">
          <div className={`size-11 rounded-xl flex items-center justify-center group-hover:scale-105 motion-reduce:transform-none transition-transform ${item.iconBg}`}>
            <Icon className="size-5" />
          </div>
          <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
            {item.title}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {item.description}
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
          <span>Mở tính năng</span>
          <ArrowRight className="size-3.5 group-hover:translate-x-1 motion-reduce:transform-none transition-transform" />
        </div>
      </Link>
    </ScrollReveal>
  );
}
