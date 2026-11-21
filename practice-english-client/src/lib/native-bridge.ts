/**
 * Lớp cầu nối mỏng với Capacitor Native Runtime (chạy qua `window.Capacitor`).
 * Hoàn toàn không import trực tiếp `@capacitor/*` để không làm tăng bundle web.
 */

interface CapacitorStatusBarPlugin {
  setStyle: (options: { style: "DARK" | "LIGHT" | "DEFAULT" }) => Promise<void>;
}

interface CapacitorAppPlugin {
  addListener: (
    eventName: "backButton",
    listenerFunc: (data: { canGoBack: boolean }) => void
  ) => Promise<{ remove: () => Promise<void> }>;
  minimizeApp: () => Promise<void>;
}

interface CapacitorSocialLoginPlugin {
  initialize: (options: {
    google: {
      webClientId: string;
      iOSClientId?: string;
    };
  }) => Promise<void>;
  login: (options: {
    provider: "google";
    options: { scopes?: string[] };
  }) => Promise<{
    result?: {
      idToken?: string | null;
    };
  }>;
}

interface CapacitorWindow extends Window {
  Capacitor?: {
    isNativePlatform?: () => boolean;
    getPlatform?: () => "android" | "ios" | "web";
    Plugins?: {
      StatusBar?: CapacitorStatusBarPlugin;
      App?: CapacitorAppPlugin;
      SocialLogin?: CapacitorSocialLoginPlugin;
    };
  };
}

function getCap() {
  if (typeof window === "undefined") return undefined;
  return (window as CapacitorWindow).Capacitor;
}

export function isNativeApp(): boolean {
  return Boolean(getCap()?.isNativePlatform?.());
}

export function getNativePlatform(): "android" | "ios" | "web" {
  return getCap()?.getPlatform?.() ?? "web";
}

export async function syncNativeStatusBar(
  resolvedTheme: string | undefined
): Promise<void> {
  if (!isNativeApp()) return;
  const statusBar = getCap()?.Plugins?.StatusBar;
  if (!statusBar) return;

  try {
    // Theme tối dùng chữ trắng ("DARK" theo quy ước Capacitor StatusBar),
    // theme sáng dùng chữ tối ("LIGHT").
    await statusBar.setStyle({
      style: resolvedTheme === "dark" ? "DARK" : "LIGHT",
    });
  } catch {
    // Bỏ qua nếu thiết bị/WebView không hỗ trợ đổi style status bar
  }
}

export async function registerAndroidBackHandler(
  onBackAtRoot?: () => void
): Promise<() => void> {
  if (!isNativeApp() || getNativePlatform() !== "android") {
    return () => {};
  }

  const appPlugin = getCap()?.Plugins?.App;
  if (!appPlugin) {
    return () => {};
  }

  const handle = await appPlugin.addListener("backButton", ({ canGoBack }) => {
    const isDashboard = window.location.pathname === "/dashboard";
    if (canGoBack && !isDashboard && window.history.length > 1) {
      window.history.back();
      return;
    }

    if (onBackAtRoot) {
      onBackAtRoot();
      return;
    }

    void appPlugin.minimizeApp();
  });

  return () => {
    void handle.remove();
  };
}

let socialLoginInitialized = false;

export async function signInWithNativeGoogle(
  webClientId: string,
  iOSClientId?: string
): Promise<string> {
  const socialLogin = getCap()?.Plugins?.SocialLogin;
  if (!socialLogin) {
    throw new Error("Plugin đăng nhập Google Native chưa sẵn sàng.");
  }

  if (!socialLoginInitialized) {
    await socialLogin.initialize({
      google: {
        webClientId,
        ...(iOSClientId ? { iOSClientId } : {}),
      },
    });
    socialLoginInitialized = true;
  }

  const response = await socialLogin.login({
    provider: "google",
    options: { scopes: ["email", "profile"] },
  });

  const idToken = response?.result?.idToken;
  if (!idToken) {
    throw new Error("Không nhận được Google ID Token từ thiết bị.");
  }

  return idToken;
}
