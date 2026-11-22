"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import posthog from "posthog-js";
import { PostHogProvider as PHProvider } from "posthog-js/react";
import { useAuthStore } from "@/store/use-auth-store";

const POSTHOG_KEY =
  process.env.NEXT_PUBLIC_POSTHOG_KEY ??
  "phc_DdCbmXhhMMLF3mPrkJ2GK7wuUXFRvAzAA4wUphzhYcTs";
const POSTHOG_HOST =
  process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com";

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const identifiedUserIdRef = useRef<string | null>(null);
  const isInitializedRef = useRef(false);

  useEffect(() => {
    if (!POSTHOG_KEY || isInitializedRef.current) return;
    isInitializedRef.current = true;

    posthog.init(POSTHOG_KEY, {
      api_host: POSTHOG_HOST,
      capture_pageview: false,
      capture_pageleave: true,
      person_profiles: "identified_only",
    });
  }, []);

  useEffect(() => {
    if (!isInitializedRef.current || !pathname) return;
    posthog.capture("$pageview", {
      $current_url: window.location.href,
    });
  }, [pathname]);

  useEffect(() => {
    if (!isInitializedRef.current) return;

    if (user?.id) {
      if (identifiedUserIdRef.current !== user.id) {
        posthog.identify(user.id, {
          email: user.email,
          name: user.fullName,
          roles: user.roles,
        });
        identifiedUserIdRef.current = user.id;
      }
      return;
    }

    if (identifiedUserIdRef.current !== null) {
      posthog.reset();
      identifiedUserIdRef.current = null;
    }
  }, [user]);

  return <PHProvider client={posthog}>{children}</PHProvider>;
}
