import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Góp ý của tôi",
};

export default function MyFeedbacksLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
