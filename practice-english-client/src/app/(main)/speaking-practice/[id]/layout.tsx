import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Phòng luyện Speaking",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
