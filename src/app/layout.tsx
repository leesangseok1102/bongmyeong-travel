import type { Metadata, Viewport } from "next";
import "./globals.css";
import ChannelTracker from "@/components/channel-tracker";

export const metadata: Metadata = {
  title: {
    default: "봉명리 여행 | 강원 횡성 청일면 숙박·체험·마을 안내",
    template: "%s | 봉명리 여행",
  },
  description:
    "해발 350m 산촌 마을, 강원 횡성 청일면 봉명리. 고라데이마을 숙박을 시작으로 봉명리 안의 좋은 펜션을 한곳에서 안내합니다. 숙박·단체·체험 문의를 남겨 주세요.",
  keywords: ["봉명리", "고라데이마을", "횡성 숙박", "청일면 펜션", "강원 마을여행", "농촌체험", "봉명리 여행"],
  openGraph: {
    title: "봉명리 여행 | 강원 횡성 청일면 숙박·체험·마을 안내",
    description:
      "해발 350m 산촌 마을, 봉명리. 고라데이마을 숙박과 봉명리 펜션을 한곳에서 안내합니다.",
    type: "website",
    locale: "ko_KR",
    siteName: "봉명리 여행",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#1F3A2E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&display=swap"
        />
      </head>
      <body className="min-h-screen">
        <ChannelTracker />
        {children}
      </body>
    </html>
  );
}
