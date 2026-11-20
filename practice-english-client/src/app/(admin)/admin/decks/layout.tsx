import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quản lý bộ từ vựng",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
