import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Lora } from "next/font/google";
import AuthInitializer from "@/components/common/AuthInitializer";
import { NativeAppBridge } from "@/components/common/NativeAppBridge";
import { NotificationRealtimeProvider } from "@/components/common/NotificationRealtimeProvider";
import { PwaRegistrar } from "@/components/common/PwaRegistrar";
import GoogleProvider from "@/providers/google-provider";
import { PostHogProvider } from "@/providers/PostHogProvider";
import QueryProvider from "@/providers/QueryProvider";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin", "vietnamese"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafdfb" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1a16" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL("https://practice-english.app"),
  title: {
    default: "PracticeEnglish — Luyện Tiếng Anh Thông Minh",
    template: "%s | PracticeEnglish",
  },
  description:
    "Nền tảng luyện tập tiếng Anh toàn diện: TOEIC L&R, Nghe chép, Đọc viết với AI & SRS.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "PracticeEnglish",
  },
  icons: {
    icon: [
      { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/icons/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "PracticeEnglish",
    title: "PracticeEnglish — Luyện Tiếng Anh Thông Minh",
    description:
      "Nền tảng luyện tập tiếng Anh toàn diện: TOEIC L&R, Nghe chép, Đọc viết với AI & SRS.",
    images: [
      {
        url: "/images/og-cover.png",
        width: 1200,
        height: 630,
        alt: "PracticeEnglish — Luyện Tiếng Anh Thông Minh",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PracticeEnglish — Luyện Tiếng Anh Thông Minh",
    description:
      "Nền tảng luyện tập tiếng Anh toàn diện: TOEIC L&R, Nghe chép, Đọc viết với AI & SRS.",
    images: ["/images/og-cover.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="vi"
      className={`${geistSans.variable} ${geistMono.variable} ${lora.variable} h-full subpixel-antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <QueryProvider>
            <GoogleProvider>
              <AuthInitializer>
                <NotificationRealtimeProvider />
                <PostHogProvider>
                  <PwaRegistrar />
                  <NativeAppBridge />
                  {children}
                  <Toaster richColors />
                </PostHogProvider>
              </AuthInitializer>
            </GoogleProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
