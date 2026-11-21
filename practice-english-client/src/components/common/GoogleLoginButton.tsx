"use client";

import type { ComponentProps } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useTheme } from "next-themes";
import { useIsClient } from "@/hooks/useIsClient";

type GoogleLoginButtonProps = Omit<ComponentProps<typeof GoogleLogin>, "theme">;

/**
 * Wrapper cho GoogleLogin tự đồng bộ theme sáng/tối và ép color-scheme: light
 * trên container để Chromium không vẽ nền trắng đục bao quanh iframe ở dark mode.
 */
export function GoogleLoginButton(props: GoogleLoginButtonProps) {
  const { resolvedTheme } = useTheme();
  const isClient = useIsClient();
  const googleTheme =
    isClient && resolvedTheme === "dark" ? "filled_black" : "outline";

  return (
    <div className="inline-flex [color-scheme:light]">
      <GoogleLogin key={googleTheme} theme={googleTheme} {...props} />
    </div>
  );
}
