"use client";

import Link from "next/link";
import { ArrowLeft, Lock, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLoginModalStore } from "@/store/use-login-modal-store";

interface GuestAuthRequiredCardProps {
  title: string;
  description: string;
  backHref?: string;
  backLabel?: string;
}

export function GuestAuthRequiredCard({
  title,
  description,
  backHref = "/dashboard",
  backLabel = "Quay lại Tổng quan",
}: GuestAuthRequiredCardProps) {
  const openLoginModal = useLoginModalStore((s) => s.openLoginModal);

  return (
    <div className="max-w-lg mx-auto py-12 sm:py-16 px-4">
      <Card className="rounded-3xl border-border/70 shadow-xs">
        <CardContent className="p-6 sm:p-8 text-center space-y-5">
          <div className="mx-auto size-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
            <Lock className="size-7" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              {title}
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {description}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-1">
            <Button
              render={<Link href={backHref} />}
              variant="outline"
              className="rounded-xl h-10 px-4 gap-2 cursor-pointer"
            >
              <ArrowLeft className="size-4" />
              <span>{backLabel}</span>
            </Button>
            <Button
              type="button"
              onClick={() => openLoginModal({ title, description })}
              className="rounded-xl h-10 px-4 gap-2 cursor-pointer"
            >
              <LogIn className="size-4" />
              <span>Đăng nhập ngay</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
