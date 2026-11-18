"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldAlert, Shield, Loader2, ArrowLeft } from "lucide-react";
import { useAuthStore } from "@/store/use-auth-store";
import { usePermissions } from "@/hooks/use-permissions";
import { Button } from "@/components/ui/button";

interface AdminGuardProps {
  children: React.ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const { user, isLoading } = useAuthStore();
  const { canAccessAdmin } = usePermissions();
  const router = useRouter();

  const isAdmin = !!user && canAccessAdmin;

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
      <div className="min-h-screen flex items-center justify-center p-6 bg-muted/20">
        <div className="max-w-sm w-full bg-card border border-border/80 rounded-3xl p-8 text-center space-y-4 shadow-lg animate-in fade-in-50 zoom-in-95 duration-200">
          <div className="relative mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Loader2 className="size-7 animate-spin" />
            <Shield className="size-3.5 absolute text-primary/70" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-base font-semibold tracking-tight text-foreground">
              Kiểm tra quyền truy cập
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Đang xác thực thông tin quản trị viên...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-muted/20">
        <div className="max-w-md w-full bg-card border border-border/80 rounded-3xl p-8 text-center space-y-5 shadow-lg animate-in fade-in-50 zoom-in-95 duration-200">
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
