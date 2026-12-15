"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/common/Header";
import Sidebar from "@/components/common/Sidebar";
import { MobileNav } from "@/components/common/MobileNav";
import { LoginPromptModal } from "@/components/common/LoginPromptModal";
import { FeedbackDialog } from "@/components/common/FeedbackDialog";
import { StudyHeartbeatTracker } from "@/components/common/StudyHeartbeatTracker";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  // Ẩn Header, Sidebar và MobileNav khi đang ở phòng thi hoặc trang xem lại bài làm
  const isExamRoom =
    /^\/toeic\/lr\/[^/]+$/.test(pathname) ||
    /^\/toeic\/lr\/[^/]+\/result\/[^/]+\/review$/.test(pathname);
  const isStudyFocus = pathname.startsWith("/decks/study");

  if (isExamRoom) {
    return (
      <div className="min-h-dvh pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
        <StudyHeartbeatTracker />
        <LoginPromptModal />
        <FeedbackDialog />
        {children}
      </div>
    );
  }

  if (isStudyFocus) {
    return (
      <div className="h-dvh flex flex-col overflow-hidden bg-background px-3 sm:px-5 md:px-6 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pt-[max(1.25rem,env(safe-area-inset-top))] sm:pb-[max(1.25rem,env(safe-area-inset-bottom))] md:pt-[max(1.5rem,env(safe-area-inset-top))] md:pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <StudyHeartbeatTracker />
        <LoginPromptModal />
        <FeedbackDialog />
        <div className="mx-auto max-w-4xl w-full flex-1 min-h-0 flex flex-col">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background relative overflow-x-clip selection:bg-primary/20 selection:text-primary">
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-32 left-1/4 size-[420px] rounded-full bg-primary/10 blur-[100px] opacity-70" />
        <div className="absolute top-1/2 -right-32 size-[380px] rounded-full bg-teal-400/8 blur-[90px] opacity-60" />
        <div className="absolute -bottom-24 left-1/3 size-[350px] rounded-full bg-amber-400/5 blur-[80px] opacity-50" />
      </div>

      <Header />
      <div className="flex flex-1 items-start min-w-0 relative z-10">
        <Sidebar />
        <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 pb-24 md:pb-12">
          <div className="mx-auto max-w-6xl has-[[data-vocab-open=true]]:max-w-none transition-all duration-300">
            {children}
          </div>
        </main>
      </div>
      <MobileNav />
      <LoginPromptModal />
      <FeedbackDialog />
      <StudyHeartbeatTracker />
    </div>
  );
}
