"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LogOut, Bell, BookOpen, User as UserIcon, ShieldCheck } from "lucide-react";
import { useAuthStore } from "@/store/use-auth-store";
import { useAuth } from "@/hooks/use-auth";
import { GoogleLogin } from "@react-oauth/google";
import { Role } from "@/types/auth";

export default function Header() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { handleGoogleSuccess, handleGoogleError, handleLogout, loading } =
    useAuth();

  return (
    <header className="h-16 border-b bg-background/95 backdrop-blur px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 font-bold text-xl text-primary"
        >
          <BookOpen className="h-6 w-6" />
          <span>Practice English</span>
        </Link>
      </div>

      <div className="flex items-center gap-3">
        {isAuthenticated && user?.roles?.includes(Role.Admin) && (
          <Button
            render={<Link href="/admin" />}
            variant="outline"
            size="sm"
            className="gap-1.5 rounded-xl border-primary/30 text-primary hover:bg-primary/10 font-semibold shadow-2xs h-9 cursor-pointer"
          >
            <ShieldCheck className="size-4" />
            <span className="hidden sm:inline">Trang quản trị</span>
          </Button>
        )}

        <Button variant="ghost" size="icon" aria-label="Thông báo">
          <Bell className="h-5 w-5" />
        </Button>

        {isAuthenticated && user ? (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              {user.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  referrerPolicy="no-referrer"
                  className="h-8 w-8 rounded-full border object-cover"
                />
              ) : (
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <UserIcon className="h-4 w-4" />
                </div>
              )}
              <span className="hidden sm:inline-block">{user.fullName}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              disabled={loading}
              className="gap-2"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline-block">
                {loading ? "Đang xử lý..." : "Đăng xuất"}
              </span>
            </Button>
          </div>
        ) : (
          <div className="flex items-center">
            {loading ? (
              <span className="text-xs text-muted-foreground">
                Đang xử lý...
              </span>
            ) : (
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                size="medium"
                shape="pill"
                text="signin"
              />
            )}
          </div>
        )}
      </div>
    </header>
  );
}
