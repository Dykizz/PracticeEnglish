import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Phiên học Flashcard SRS",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
