import type { CapacitorConfig } from "@capacitor/cli";

const serverUrl = process.env.CAP_SERVER_URL || "https://practice-english.app";

const config: CapacitorConfig = {
  appId: "app.practiceenglish.mobile",
  appName: "PracticeEnglish",
  webDir: "www",
  server: {
    url: serverUrl,
    cleartext: serverUrl.startsWith("http://"),
    errorPath: "offline.html",
    allowNavigation: [
      "practice-english.app",
      "*.practice-english.app",
    ],
  },
  android: {
    allowMixedContent: false,
    backgroundColor: "#0b1a16",
  },
  ios: {
    backgroundColor: "#0b1a16",
    allowsLinkPreview: false,
    contentInset: "never",
  },
  plugins: {
    StatusBar: {
      overlaysWebView: true,
    },
    SplashScreen: {
      launchAutoHide: true,
      launchShowDuration: 900,
      backgroundColor: "#10b981",
      showSpinner: false,
    },
    SocialLogin: {
      providers: {
        google: true,
        facebook: false,
        apple: false,
        twitter: false,
      },
    },
  },
};

export default config;
