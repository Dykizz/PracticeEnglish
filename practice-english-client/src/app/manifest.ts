import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PracticeEnglish — Luyện Tiếng Anh Thông Minh",
    short_name: "PracticeEnglish",
    description:
      "Nền tảng luyện tập tiếng Anh toàn diện: TOEIC L&R, Nghe chép, Đọc viết với AI & SRS.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0b1a16",
    theme_color: "#10b981",
    lang: "vi",
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icons/icon-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
