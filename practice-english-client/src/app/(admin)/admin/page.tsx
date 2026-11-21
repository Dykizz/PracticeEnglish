"use client";

import Link from "next/link";
import {
  Layers,
  Image as ImageIcon,
  ArrowUpRight,
  BookA,
  BookMarked,
  Headphones,
  Mic,
  Users,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/store/use-auth-store";
import { useTopics } from "@/hooks/useTopics";
import { useArticles } from "@/hooks/useArticles";
import { usePicturePracticeSets } from "@/hooks/usePicturePractice";
import { deckService } from "@/services/deck-service";
import { adminDeckKeys } from "@/app/(admin)/admin/decks/hooks/useAdminDecks";
import { AdminAnalyticsSection } from "@/app/(admin)/admin/components/AdminAnalyticsSection";

export default function AdminDashboardPage() {
  const user = useAuthStore((state) => state.user);

  const { data: topics = [], isPending: topicsLoading } = useTopics();
  const { data: articlesData, isPending: articlesLoading } = useArticles({
    pageSize: 1,
  });
  const { data: pictureData, isPending: picturesLoading } =
    usePicturePracticeSets({ pageSize: 1 });
  const { data: adminDecksData, isPending: decksLoading } = useQuery({
    queryKey: adminDeckKeys.list({ isSystem: true, pageSize: 1 }),
    queryFn: () => deckService.getDecks({ isSystem: true, pageSize: 1 }),
    staleTime: 60 * 1000,
  });

  const contentStats = [
    {
      title: "Chủ đề bài học",
      count: topicsLoading ? "..." : topics.length,
      subtitle: "Danh mục phân loại",
      icon: Layers,
      href: "/admin/topics",
      color: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20",
    },
    {
      title: "Bộ từ vựng (Decks)",
      count: decksLoading ? "..." : adminDecksData?.totalItems ?? 0,
      subtitle: "Gói luyện thi & chuyên đề",
      icon: BookA,
      href: "/admin/decks",
      color: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
    },
    {
      title: "Bài học & Bài đọc",
      count: articlesLoading ? "..." : articlesData?.totalItems ?? 0,
      subtitle: "Ngữ cảnh, Essay & Email",
      icon: BookMarked,
      href: "/admin/articles",
      color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      title: "Bộ đề Miêu tả tranh",
      count: picturesLoading ? "..." : pictureData?.totalItems ?? 0,
      subtitle: "Đề luyện TOEIC Part 1",
      icon: ImageIcon,
      href: "/admin/picture-practice",
      color: "text-violet-600 dark:text-violet-400 bg-violet-500/10 border-violet-500/20",
    },
  ];

  const quickLinks = [
    {
      title: "Quản lý Đề thi TOEIC",
      description: "Tải đề ETS, chỉnh sửa nhóm câu hỏi, audio và lời giải.",
      href: "/admin/toeic",
      icon: Headphones,
    },
    {
      title: "Quản lý Bộ từ vựng (Decks)",
      description: "Kho từ điển chuẩn, AI tự động điền và nhập JSON hàng loạt.",
      href: "/admin/decks",
      icon: BookA,
    },
    {
      title: "Quản lý Bài đọc & Viết",
      description: "Biên soạn bài đọc ngữ cảnh, bài luận và email thương mại.",
      href: "/admin/articles",
      icon: BookMarked,
    },
    {
      title: "Quản lý Speaking & Tranh",
      description: "Thiết lập đề phản xạ nói và bộ tranh miêu tả Part 1.",
      href: "/admin/speaking-practice",
      icon: Mic,
    },
    {
      title: "Quản lý Chủ đề (Topics)",
      description: "Thêm, chỉnh sửa các danh mục chủ đề dùng chung.",
      href: "/admin/topics",
      icon: Layers,
    },
    {
      title: "Quản lý Người dùng",
      description: "Tra cứu tài khoản, phân vai trò và kiểm soát trạng thái.",
      href: "/admin/users",
      icon: Users,
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-8 pb-16">
      {/* Header gọn, đưa số liệu lên ngay đầu màn hình */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-3 sm:pb-4 border-b border-border/60">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Bảng điều khiển Quản trị
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Xin chào <strong className="text-foreground">{user?.fullName || "Quản trị viên"}</strong>, theo dõi hoạt động học tập và quản lý kho nội dung tại đây.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0 w-full sm:w-auto">
          <Button
            render={<Link href="/admin/toeic" />}
            variant="outline"
            size="sm"
            className="rounded-xl h-9 px-3.5 text-xs font-semibold cursor-pointer"
          >
            Đề thi TOEIC
          </Button>
          <Button
            render={<Link href="/admin/topics" />}
            variant="default"
            size="sm"
            className="rounded-xl h-9 px-3.5 text-xs font-semibold cursor-pointer"
          >
            Quản lý Chủ đề
          </Button>
        </div>
      </div>

      {/* Thống kê hoạt động người học */}
      <AdminAnalyticsSection />

      {/* Kho nội dung hệ thống */}
      <section className="space-y-2.5 sm:space-y-3">
        <h2 className="text-base sm:text-lg font-bold tracking-tight text-foreground">
          Kho nội dung hệ thống
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {contentStats.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.title}
                className="rounded-2xl border-border/70 bg-card hover:border-primary/40 transition-colors shadow-2xs py-3 sm:py-6 gap-1 sm:gap-6"
              >
                <CardHeader className="flex flex-row items-center justify-between px-3.5 sm:px-6 pb-1 sm:pb-1.5 space-y-0 gap-1.5">
                  <span className="text-[10px] sm:text-[11px] font-semibold text-muted-foreground uppercase tracking-wider line-clamp-1">
                    {item.title}
                  </span>
                  <div
                    className={`size-7 sm:size-8 rounded-lg sm:rounded-xl flex items-center justify-center border shrink-0 ${item.color}`}
                  >
                    <Icon className="size-3.5 sm:size-4" />
                  </div>
                </CardHeader>
                <CardContent className="px-3.5 sm:px-6 space-y-0.5 sm:space-y-1">
                  <div className="text-xl sm:text-3xl font-extrabold tracking-tight text-foreground tabular-nums">
                    {item.count}
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-0.5 sm:pt-1">
                    <span className="hidden sm:inline truncate">{item.subtitle}</span>
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-0.5 text-primary font-semibold hover:underline"
                    >
                      <span>Mở</span>
                      <ArrowUpRight className="size-3.5" />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Truy cập nhanh các phân hệ quản trị */}
      <section className="space-y-2.5 sm:space-y-3">
        <h2 className="text-base sm:text-lg font-bold tracking-tight text-foreground">
          Truy cập nhanh Phân hệ
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {quickLinks.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link key={mod.href} href={mod.href} className="group block">
                <Card className="rounded-2xl border-border/70 bg-card group-hover:border-primary/50 group-hover:shadow-sm transition-all h-full py-3.5 sm:py-6">
                  <CardHeader className="px-3.5 sm:px-6 pb-0 sm:pb-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-1.5 sm:gap-2">
                      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                        <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-muted/60 text-primary shrink-0">
                          <Icon className="size-3.5 sm:size-4" />
                        </div>
                        <CardTitle className="text-xs sm:text-sm font-bold tracking-tight group-hover:text-primary transition-colors line-clamp-2 sm:line-clamp-1">
                          {mod.title}
                        </CardTitle>
                      </div>
                      <ArrowUpRight className="size-3.5 sm:size-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0 hidden sm:block" />
                    </div>
                    <CardDescription className="hidden sm:block text-xs leading-relaxed text-muted-foreground">
                      {mod.description}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
