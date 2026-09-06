import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import AuthInitializer from "@/components/common/AuthInitializer";
import GoogleProvider from "@/providers/google-provider";
import QueryProvider from "@/providers/QueryProvider";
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

export const metadata: Metadata = {
  title: "Practice English",
  description: "Ứng dụng luyện tập tiếng Anh",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="vi"
      className={`${geistSans.variable} ${geistMono.variable} h-full subpixel-antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <QueryProvider>
          <GoogleProvider>
            <AuthInitializer>
              {children}
              <Toaster richColors position="top-right" />
            </AuthInitializer>
          </GoogleProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
