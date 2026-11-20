import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quản lý đề thi TOEIC",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
