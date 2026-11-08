"use client";

import Link from "next/link";
import {
  Layers,
  BookOpen,
  Mail,
  Image as ImageIcon,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  BookA,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/store/use-auth-store";
import { useTopics } from "@/hooks/useTopics";
import { useEssays } from "@/hooks/useEssays";
import { useEmailPractices } from "@/hooks/useEmailPractices";
import { usePicturePracticeSets } from "@/hooks/usePicturePractice";
import { deckService } from "@/services/deck-service";
import { adminDeckKeys } from "@/app/(admin)/admin/decks/hooks/useAdminDecks";

export default function AdminDashboardPage() {
  const user = useAuthStore((state) => state.user);

  const { data: topics = [], isPending: topicsLoading } = useTopics();
  const { data: essayData, isPending: essaysLoading } = useEssays({ pageSize: 1 });
  const { data: emailData, isPending: emailsLoading } = useEmailPractices({ pageSize: 1 });
  const { data: pictureData, isPending: picturesLoading } = usePicturePracticeSets({ pageSize: 1 });
  const { data: adminDecksData, isPending: decksLoading } = useQuery({
    queryKey: adminDeckKeys.list({ isSystem: true, pageSize: 1 }),
    queryFn: () => deckService.getDecks({ isSystem: true, pageSize: 1 }),
    staleTime: 60 * 1000,
  });

  const stats = [
    {
      title: "Chủ đề bài học",
      count: topicsLoading ? "..." : topics.length,
      subtitle: "Danh mục phân loại",
      icon: Layers,
      href: "/admin/topics",
      color: "text-blue-500 bg-blue-500/10 border-blue-500/20",
    },
    {
      title: "Bộ từ vựng (Decks)",
      count: decksLoading ? "..." : adminDecksData?.totalItems ?? 0,
      subtitle: "Gói luyện thi & chuyên đề",
      icon: BookA,
      href: "/admin/decks",
      color: "text-amber-500 bg-amber-500/10 border-amber-500/20",
    },
    {
      title: "Bài tập Luận (Essay)",
      count: essaysLoading ? "..." : essayData?.totalItems ?? 0,
      subtitle: "Bài luyện viết song ngữ",
      icon: BookOpen,
      href: "/admin/essays",
      color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      title: "Bài tập Email công sở",
      count: emailsLoading ? "..." : emailData?.totalItems ?? 0,
      subtitle: "Mẫu email thương mại",
      icon: Mail,
      href: "/admin/emails",
      color: "text-purple-500 bg-purple-500/10 border-purple-500/20",
    },
    {
      title: "Bộ đề Miêu tả tranh",
      count: picturesLoading ? "..." : pictureData?.totalItems ?? 0,
      subtitle: "Đề luyện TOEIC Part 1",
      icon: ImageIcon,
      href: "/admin/picture-practice",
      color: "text-amber-500 bg-amber-500/10 border-amber-500/20",
    },
  ];

  const modules = [
    {
      id: "topics",
      title: "Quản lý Chủ đề (Topics)",
      description: "Thêm, chỉnh sửa hoặc xóa các danh mục chủ đề dùng cho Essay và Picture Sets.",
      status: "Đang hoạt động",
      isNext: false,
      href: "/admin/topics",
      icon: Layers,
    },
    {
      id: "decks",
      title: "Quản lý Bộ từ vựng (Decks)",
      description: "Quản lý kho từ điển tiếng Anh chuẩn, AI tự động điền, nhập JSON hàng loạt và tích hợp bộ thẻ SRS.",
      status: "Đang hoạt động",
      isNext: false,
      href: "/admin/decks",
      icon: BookA,
    },
    {
      id: "essays",
      title: "Quản lý Bài luận (Essays)",
      description: "Tạo bài luận mới, nhập đề bài song ngữ, chỉnh sửa danh sách câu và gợi ý từ vựng.",
      status: "Sắp triển khai",
      isNext: true,
      href: "/admin/essays",
      icon: BookOpen,
    },
    {
      id: "emails",
      title: "Quản lý Luyện viết Email",
      description: "Cấu hình thư đến (incoming email), yêu cầu phản hồi và câu chuẩn bị luyện tập.",
      status: "Đang lên kế hoạch",
      isNext: false,
      href: "/admin/emails",
      icon: Mail,
    },
    {
      id: "pictures",
      title: "Quản lý Đề Miêu tả tranh",
      description: "Tải ảnh tranh vẽ, gán 2 từ khóa bắt buộc và thiết lập các câu mẫu tham khảo.",
      status: "Đang hoạt động",
      isNext: false,
      href: "/admin/picture-practice",
      icon: ImageIcon,
    },
  ];

  return (
    <div className="space-y-8 pb-16">
      {/* Banner Chào mừng */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary/10 via-emerald-500/5 to-teal-500/10 border border-primary/20 p-6 sm:p-7 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
              Bảng điều khiển Quản trị
            </h1>
            <Badge
              variant="outline"
              className="gap-1 text-xs border-primary/30 text-primary bg-primary/10 font-bold rounded-full px-2.5 py-0.5"
            >
              <ShieldCheck className="size-3.5 text-primary" />
              Admin
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Xin chào <strong className="text-foreground">{user?.fullName || "Quản trị viên"}</strong>, quản lý toàn bộ kho nội dung, đề bài và theo dõi số liệu hệ thống tại đây.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            render={<Link href="/admin/topics" />}
            variant="default"
            size="sm"
            className="gap-2 rounded-2xl h-10 px-4 font-bold shadow-xs cursor-pointer hover:scale-105 transition-transform"
          >
            <Sparkles className="size-4" />
            <span>Quản lý Chủ đề</span>
          </Button>
        </div>
      </div>

      {/* Thống kê nhanh */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <Card
              key={item.title}
              className="rounded-3xl border-border/70 bg-card hover:border-primary/50 hover:shadow-md hover:-translate-y-1 transition-all duration-300 shadow-2xs group overflow-hidden"
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  {item.title}
                </span>
                <div className={`size-10 rounded-2xl flex items-center justify-center border shadow-2xs ${item.color}`}>
                  <Icon className="size-5" />
                </div>
              </CardHeader>
              <CardContent className="space-y-1">
                <div className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
                  {item.count}
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground pt-1.5 font-medium">
                  <span>{item.subtitle}</span>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-0.5 text-primary font-bold hover:underline"
                  >
                    <span>Chi tiết</span>
                    <ArrowUpRight className="size-3.5" />
                  </Link>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Lộ trình mô-đun quản trị */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
            Lộ trình phát triển tính năng Quản trị
          </h2>
          <p className="text-sm md:text-base text-muted-foreground">
            Các phân hệ quản trị CRUD sẽ lần lượt được mở khóa theo thứ tự ưu tiên.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Card
                key={mod.id}
                className={`rounded-2xl border transition-all duration-200 ${
                  mod.isNext
                    ? "border-primary/40 bg-primary/5 shadow-xs"
                    : "border-border/70 bg-card/60 opacity-80"
                }`}
              >
                <CardHeader className="pb-3 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-card border border-border/60 text-primary shadow-2xs">
                        <Icon className="size-5" />
                      </div>
                      <CardTitle className="text-base font-bold tracking-tight">
                        {mod.title}
                      </CardTitle>
                    </div>
                    {mod.isNext ? (
                      <Badge className="bg-primary text-primary-foreground font-semibold text-xs gap-1">
                        <CheckCircle2 className="size-3" />
                        Ưu tiên kế tiếp
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="gap-1 text-xs text-muted-foreground">
                        <Clock className="size-3" />
                        {mod.status}
                      </Badge>
                    )}
                  </div>
                  <CardDescription className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
                    {mod.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
