"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/store/use-auth-store";
import {
  analyticsService,
  StudyActivityModule,
} from "@/services/analytics-service";

const HEARTBEAT_INTERVAL_MS = 30_000;
const IDLE_THRESHOLD_MS = 120_000;
const GUEST_ID_STORAGE_KEY = "pe_guest_id";

function getOrCreateGuestId(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const existing = window.localStorage.getItem(GUEST_ID_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(GUEST_ID_STORAGE_KEY, generated);
    return generated;
  } catch {
    return undefined;
  }
}

function resolveStudyModule(pathname: string): StudyActivityModule | null {
  if (/^\/toeic\/lr\/[^/]+$/.test(pathname)) return "toeic_lr";
  if (pathname.startsWith("/toeic/dictation")) return "toeic_dictation";
  if (pathname.startsWith("/toeic/wrong-answers/drill")) return "toeic_drill";
  if (pathname.startsWith("/decks/study")) return "srs";
  if (/^\/articles\/[^/]+$/.test(pathname)) return "article";
  if (/^\/picture-practice\/[^/]+$/.test(pathname)) return "picture";
  if (/^\/speaking-practice\/[^/]+$/.test(pathname)) return "speaking";
  return null;
}

/** Theo dõi thời gian học và trạng thái đang học ở các màn hình luyện tập. */
export function StudyHeartbeatTracker() {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const isAuthLoading = useAuthStore((state) => state.isLoading);
  const studyModule = resolveStudyModule(pathname);
  const lastInteractionRef = useRef<number>(0);

  useEffect(() => {
    if (isAuthLoading || !studyModule) return;

    const guestId = user ? undefined : getOrCreateGuestId();
    if (!user && !guestId) return;

    lastInteractionRef.current = Date.now();

    const markInteraction = () => {
      lastInteractionRef.current = Date.now();
    };

    const events: (keyof WindowEventMap)[] = [
      "pointerdown",
      "keydown",
      "scroll",
      "touchstart",
    ];
    events.forEach((evt) =>
      window.addEventListener(evt, markInteraction, { passive: true })
    );

    const sendPing = (elapsedSeconds: number) => {
      if (document.visibilityState !== "visible") return;
      const idleMs = Date.now() - lastInteractionRef.current;
      const hasActiveAudio = Array.from(document.querySelectorAll("audio")).some(
        (audio) => !audio.paused && !audio.ended
      );
      if (idleMs > IDLE_THRESHOLD_MS && !hasActiveAudio) return;

      analyticsService
        .sendHeartbeat(studyModule, elapsedSeconds, guestId)
        .catch(() => {
          // Không làm gián đoạn quá trình học nếu request tracking thất bại
        });
    };

    sendPing(15);

    const timer = window.setInterval(() => {
      sendPing(HEARTBEAT_INTERVAL_MS / 1000);
    }, HEARTBEAT_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
      events.forEach((evt) => window.removeEventListener(evt, markInteraction));
    };
  }, [isAuthLoading, user, studyModule]);

  return null;
}
