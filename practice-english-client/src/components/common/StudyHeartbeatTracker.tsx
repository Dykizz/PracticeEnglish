"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  HubConnection,
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
} from "@microsoft/signalr";
import { buildHubUrl, getAccessToken } from "@/lib/api-client";
import {
  resolveStudyModule,
  StudyActivityModule,
} from "@/services/analytics-service";
import { useAuthStore } from "@/store/use-auth-store";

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

/**
 * Theo dõi sự hiện diện đang học & truy cập ẩn danh realtime qua /hubs/presence.
 * - Tài khoản đã đăng nhập (kể cả user có chức): /hubs/notifications lo online toàn trang, chỉ nối /hubs/presence khi học.
 * - Khách ẩn danh: nối /hubs/presence toàn trang (module = "browse" hoặc module học cụ thể).
 */
export function StudyHeartbeatTracker() {
  const pathname = usePathname();
  const userId = useAuthStore((state) => state.user?.id);
  const isAuthLoading = useAuthStore((state) => state.isLoading);

  const studyModule = resolveStudyModule(pathname);
  const presenceModule = studyModule ?? "browse";
  const shouldConnectPresence =
    !isAuthLoading && (!userId || Boolean(studyModule));

  const studyModuleRef = useRef<StudyActivityModule | null>(studyModule);
  const presenceModuleRef = useRef<string>(presenceModule);
  const connectionRef = useRef<HubConnection | null>(null);
  const lastInteractionRef = useRef<number>(0);

  useEffect(() => {
    studyModuleRef.current = studyModule;
    presenceModuleRef.current = presenceModule;

    const conn = connectionRef.current;
    if (conn && conn.state === HubConnectionState.Connected) {
      void conn.invoke("UpdateModule", presenceModule).catch(() => {});
    }
  }, [studyModule, presenceModule]);

  useEffect(() => {
    const initialModule = presenceModuleRef.current;
    if (!shouldConnectPresence) return;

    const guestId = userId ? undefined : getOrCreateGuestId();
    if (!userId && !guestId) return;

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

    const queryParams = new URLSearchParams({ module: initialModule });
    if (guestId) {
      queryParams.set("guestId", guestId);
    }

    const connection = new HubConnectionBuilder()
      .withUrl(
        buildHubUrl(`/hubs/presence?${queryParams.toString()}`),
        userId ? { accessTokenFactory: () => getAccessToken() ?? "" } : {}
      )
      .withAutomaticReconnect([0, 2000, 5000, 15000, 30000])
      .configureLogging(LogLevel.Warning)
      .build();

    connectionRef.current = connection;

    connection.onreconnected(() => {
      void connection
        .invoke("UpdateModule", presenceModuleRef.current)
        .catch(() => {});
    });

    const reportStudyTime = (elapsedSeconds: number) => {
      const activeModule = studyModuleRef.current;
      if (!activeModule || document.visibilityState !== "visible") return;
      if (connection.state !== HubConnectionState.Connected) return;

      const idleMs = Date.now() - lastInteractionRef.current;
      const hasActiveAudio = Array.from(document.querySelectorAll("audio")).some(
        (audio) => !audio.paused && !audio.ended
      );
      if (idleMs > IDLE_THRESHOLD_MS && !hasActiveAudio) return;

      const tzOffset = -new Date().getTimezoneOffset();
      void connection
        .invoke("ReportStudyTime", activeModule, elapsedSeconds, tzOffset)
        .catch(() => {});
    };

    connection.start().catch(() => {
      // Sẽ tự động thử kết nối lại qua automaticReconnect
    });

    const timer = window.setInterval(() => {
      reportStudyTime(HEARTBEAT_INTERVAL_MS / 1000);
    }, HEARTBEAT_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
      events.forEach((evt) => window.removeEventListener(evt, markInteraction));
      if (connectionRef.current === connection) {
        connectionRef.current = null;
      }
      void connection.stop();
    };
  }, [shouldConnectPresence, userId]);

  return null;
}
