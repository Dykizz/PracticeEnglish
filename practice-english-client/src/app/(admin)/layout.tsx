"use client";

import { useState } from "react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <AdminGuard>
      <div className="h-screen w-full flex bg-background overflow-hidden relative selection:bg-primary/20 selection:text-primary">
        {/* Subtle ambient lighting for modern admin workspace */}
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute -top-32 left-1/3 size-[400px] rounded-full bg-primary/6 blur-[100px] opacity-60" />
          <div className="absolute top-1/2 -right-32 size-[350px] rounded-full bg-teal-400/5 blur-[90px] opacity-50" />
        </div>

        <AdminSidebar
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />
        <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative z-10">
          <AdminHeader onOpenMobileMenu={() => setMobileSidebarOpen(true)} />
          <main className="flex-1 overflow-y-auto p-3.5 sm:p-6 md:p-8">
            <div className="mx-auto w-full max-w-7xl">{children}</div>
          </main>
        </div>
      </div>
    </AdminGuard>
  );
}
