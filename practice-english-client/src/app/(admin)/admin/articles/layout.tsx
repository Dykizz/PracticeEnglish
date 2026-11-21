import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quản lý bài học & viết",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
