import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quản lý chủ đề",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
