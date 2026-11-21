import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bài đọc & Luyện viết",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
