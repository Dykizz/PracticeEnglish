"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldAlert, Loader2, ArrowLeft } from "lucide-react";
import { useAuthStore } from "@/store/use-auth-store";
import { Button } from "@/components/ui/button";
import { Role } from "@/types/auth";

interface AdminGuardProps {
  children: React.ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const { user, isLoading } = useAuthStore();
  const router = useRouter();

  const isAdmin = !!user && Array.isArray(user.roles) && user.roles.includes(Role.Admin);

  useEffect(() => {
    if (!isLoading && !isAdmin) {
      const timer = setTimeout(() => {
        router.replace("/");
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [isLoading, isAdmin, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-muted/20 gap-3">
        <Loader2 className="size-8 animate-spin text-primary" />
        <span className="text-sm font-medium text-muted-foreground">
          Đang kiểm tra quyền quản trị viên...
        </span>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-muted/20">
        <div className="max-w-md w-full bg-card border border-border/80 rounded-3xl p-8 text-center space-y-5 shadow-lg">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <ShieldAlert className="size-7" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Truy cập bị từ chối
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Khu vực này chỉ dành riêng cho Quản trị viên (Admin). Bạn đang được chuyển hướng về trang chủ...
            </p>
          </div>
          <Button
            render={<Link href="/" />}
            variant="outline"
            className="w-full rounded-xl gap-2 cursor-pointer"
          >
            <ArrowLeft className="size-4" />
            <span>Quay lại trang chủ ngay</span>
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
