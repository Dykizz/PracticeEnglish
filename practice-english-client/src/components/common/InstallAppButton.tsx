"use client";

import { useEffect, useState } from "react";
import { Download, MoreVertical, Share } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useIsClient } from "@/hooks/useIsClient";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type PlatformKind = "ios" | "android" | "desktop";

function detectPlatform(): PlatformKind {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return "ios";
  if (/android/.test(ua)) return "android";
  return "desktop";
}

function checkIsStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    Boolean(nav.standalone)
  );
}

export function usePwaInstall() {
  const isClient = useIsClient();
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalled(true);
      setGuideOpen(false);
      toast.success("Đã cài đặt PracticeEnglish lên thiết bị!");
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const canShowInstall = isClient && !isInstalled && !checkIsStandalone();

  const triggerInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
      }
      return;
    }

    setGuideOpen(true);
  };

  return {
    canShowInstall,
    guideOpen,
    setGuideOpen,
    triggerInstall,
  };
}

interface InstallAppMenuItemProps {
  onTrigger: () => void;
}

export function InstallAppMenuItem({ onTrigger }: InstallAppMenuItemProps) {
  return (
    <button
      type="button"
      onClick={onTrigger}
      className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors cursor-pointer"
    >
      <Download className="size-3.5 text-primary" />
      <span>Cài đặt ứng dụng</span>
    </button>
  );
}

interface InstallAppGuideDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InstallAppGuideDialog({
  open,
  onOpenChange,
}: InstallAppGuideDialogProps) {
  const platform = detectPlatform();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icons/icon-192x192.png"
              alt="PracticeEnglish"
              className="size-8 rounded-xl shrink-0"
            />
            <span>Cài đặt PracticeEnglish</span>
          </DialogTitle>
          <DialogDescription>
            Mở nhanh từ màn hình chính toàn màn hình, tự động cập nhật khi có
            tính năng mới.
          </DialogDescription>
        </DialogHeader>

        {platform === "ios" ? (
          <ol className="space-y-2.5 text-sm text-foreground bg-muted/40 rounded-xl p-3.5 border border-border/60">
            <li className="flex items-start gap-2">
              <span className="font-bold text-primary">1.</span>
              <span>
                Mở trang bằng trình duyệt <strong>Safari</strong>, nhấn nút{" "}
                <strong className="inline-flex items-center gap-1">
                  Chia sẻ <Share className="size-3.5 inline text-primary" />
                </strong>{" "}
                ở thanh dưới cùng.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-primary">2.</span>
              <span>
                Cuộn xuống chọn <strong>Thêm vào Màn hình chính</strong> (Add to
                Home Screen) rồi nhấn <strong>Thêm</strong>.
              </span>
            </li>
          </ol>
        ) : platform === "android" ? (
          <ol className="space-y-2.5 text-sm text-foreground bg-muted/40 rounded-xl p-3.5 border border-border/60">
            <li className="flex items-start gap-2">
              <span className="font-bold text-primary">1.</span>
              <span>
                Nhấn biểu tượng{" "}
                <strong className="inline-flex items-center gap-0.5">
                  Menu <MoreVertical className="size-3.5 inline text-primary" />
                </strong>{" "}
                ở góc trên bên phải trình duyệt Chrome.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-primary">2.</span>
              <span>
                Chọn <strong>Cài đặt ứng dụng</strong> (Install app) hoặc{" "}
                <strong>Thêm vào màn hình chính</strong>.
              </span>
            </li>
          </ol>
        ) : (
          <ol className="space-y-2.5 text-sm text-foreground bg-muted/40 rounded-xl p-3.5 border border-border/60">
            <li className="flex items-start gap-2">
              <span className="font-bold text-primary">1.</span>
              <span>
                Trên <strong>Chrome / Edge</strong>, nhấn vào biểu tượng{" "}
                <strong>Cài đặt</strong> ở góc phải thanh địa chỉ URL.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-primary">2.</span>
              <span>
                Hoặc mở menu trình duyệt (<code>⋮</code>) →{" "}
                <strong>Truyền, lưu và chia sẻ</strong> →{" "}
                <strong>Cài đặt PracticeEnglish</strong>.
              </span>
            </li>
          </ol>
        )}
      </DialogContent>
    </Dialog>
  );
}
