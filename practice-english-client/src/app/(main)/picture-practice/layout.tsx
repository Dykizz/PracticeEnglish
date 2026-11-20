import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Miêu tả tranh",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
