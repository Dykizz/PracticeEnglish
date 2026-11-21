"use client";

import { useRouter } from "next/navigation";
import type { CredentialResponse } from "@react-oauth/google";
import { Check } from "lucide-react";
import { GoogleLoginButton } from "@/components/common/GoogleLoginButton";
import { useAuth } from "@/hooks/use-auth";
import { useLoginModalStore } from "@/store/use-login-modal-store";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const SIGN_IN_BENEFITS = [
  "Lưu tiến độ ôn tập thông minh SM-2 theo từng từ vựng",
  "Theo dõi chuỗi ngày học (Streak) và mục tiêu hàng ngày",
  "Tạo bộ thẻ cá nhân và đồng bộ trên mọi thiết bị",
];

export function LoginPromptModal() {
  const router = useRouter();
  const { handleGoogleSuccess, handleGoogleError, loading } = useAuth();
  const { isOpen, title, description, redirectTo, closeLoginModal } =
    useLoginModalStore();

  const onSuccess = async (credentialResponse: CredentialResponse) => {
    const target = redirectTo;
    const ok = await handleGoogleSuccess(credentialResponse);
    if (ok) {
      closeLoginModal();
      if (target) {
        router.push(target);
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeLoginModal()}>
      <DialogContent className="sm:max-w-md rounded-3xl p-0 gap-0 overflow-hidden border-border/70">
        {/* Dải accent thương hiệu phía trên */}
        <div className="bg-gradient-to-br from-primary/12 via-emerald-500/8 to-teal-400/10 px-6 pt-7 pb-5 border-b border-border/50 text-center space-y-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icons/icon-192x192.png"
            alt="PracticeEnglish"
            className="mx-auto size-12 rounded-2xl object-cover shadow-md shadow-primary/25"
          />

          <DialogHeader className="text-center sm:text-center space-y-1.5">
            <DialogTitle className="text-xl font-bold tracking-tight text-foreground">
              {title}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground leading-relaxed max-w-sm mx-auto">
              {description}
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* Nội dung quyền lợi + nút đăng nhập Google */}
        <div className="p-6 space-y-5">
          <div className="rounded-2xl border border-border/60 bg-muted/30 p-3.5 space-y-2">
            {SIGN_IN_BENEFITS.map((benefit) => (
              <div
                key={benefit}
                className="flex items-start gap-2.5 text-xs sm:text-sm text-foreground/90"
              >
                <span className="mt-0.5 size-4 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Check className="size-2.5 stroke-[3]" />
                </span>
                <span>{benefit}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center justify-center gap-3 pt-1">
            {loading ? (
              <div className="h-10 flex items-center text-sm font-medium text-muted-foreground">
                Đang xác thực tài khoản Google...
              </div>
            ) : (
              <GoogleLoginButton
                onSuccess={onSuccess}
                onError={handleGoogleError}
                useOneTap={false}
                shape="pill"
                size="large"
                width="280"
              />
            )}

            <button
              type="button"
              onClick={closeLoginModal}
              className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer py-1"
            >
              Để sau, tiếp tục xem nội dung công khai
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
