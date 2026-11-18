"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Lock, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLoginModalStore } from "@/store/use-login-modal-store";

function AccountLockedContent() {
  const searchParams = useSearchParams();
  const rawReason = searchParams.get("reason")?.trim() || "";
  const reason = rawReason.replace(/^Tài khoản của bạn đã bị khóa:\s*/i, "").trim();
  const openLoginModal = useLoginModalStore((s) => s.openLoginModal);

  return (
    <div className="max-w-lg mx-auto py-12 sm:py-16 px-4">
      <Card className="rounded-3xl border-destructive/25 shadow-sm overflow-hidden">
        <CardContent className="p-6 sm:p-8 text-center space-y-5">
          <div className="mx-auto size-16 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center">
            <Lock className="size-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Tài khoản đã bị khóa
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Tài khoản của bạn hiện không thể đăng nhập hoặc sử dụng các tính năng yêu cầu xác thực trên PracticeEnglish.
            </p>
          </div>

          {reason && (
            <div className="rounded-2xl border border-destructive/25 bg-destructive/8 p-4 text-left space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-destructive">
                Thông báo từ quản trị viên
              </div>
              <p className="text-sm text-foreground/90 leading-relaxed">
                {reason}
              </p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-2">
            <Button
              render={<Link href="/dashboard" />}
              variant="outline"
              className="rounded-xl h-10 px-4 gap-2 cursor-pointer"
            >
              <ArrowLeft className="size-4" />
              <span>Quay lại Trang chủ</span>
            </Button>
            <Button
              type="button"
              onClick={() =>
                openLoginModal({
                  title: "Đăng nhập bằng tài khoản khác",
                  description:
                    "Chọn một tài khoản Google khác đang hoạt động để tiếp tục học tập.",
                })
              }
              className="rounded-xl h-10 px-4 gap-2 cursor-pointer"
            >
              <LogIn className="size-4" />
              <span>Đăng nhập tài khoản khác</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function AccountLockedPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-lg mx-auto py-16 px-4 text-center text-sm text-muted-foreground">
          Đang tải...
        </div>
      }
    >
      <AccountLockedContent />
    </Suspense>
  );
}
