import type { Metadata } from "next";
import { Geist, Geist_Mono, Lora } from "next/font/google";
import AuthInitializer from "@/components/common/AuthInitializer";
import GoogleProvider from "@/providers/google-provider";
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

export const metadata: Metadata = {
  metadataBase: new URL("https://practice-english.app"),
  title: {
    default: "PracticeEnglish — Luyện Tiếng Anh Thông Minh",
    template: "%s | PracticeEnglish",
  },
  description:
    "Nền tảng luyện tập tiếng Anh toàn diện: TOEIC L&R, Nghe chép, Đọc viết với AI & SRS.",
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "https://practice-english.app",
    siteName: "PracticeEnglish",
    title: "PracticeEnglish — Luyện Tiếng Anh Thông Minh",
    description:
      "Nền tảng luyện tập tiếng Anh toàn diện: TOEIC L&R, Nghe chép, Đọc viết với AI & SRS.",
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
                {children}
                <Toaster richColors position="top-right" />
              </AuthInitializer>
            </GoogleProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
