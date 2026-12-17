import type { Metadata, Viewport } from "next";
import "./globals.css";
import ChannelTracker from "@/components/channel-tracker";
import { siteUrl } from "@/lib/ota";

const SITE_NAME = "봉명리 여행";
const TITLE = "봉명리 여행 · 강원 횡성 산촌 마을 숙박·체험";
const DESCRIPTION =
  "해발 350m 산촌 마을, 강원 횡성 청일면 봉명리. 마을 숙소·독채·캠핑·글램핑을 한곳에서 비교하고 숙박 문의를 남겨 주세요.";

export const metadata: Metadata = {
  // metadataBase가 있어야 og:url·og:image가 절대 주소로 나간다(카톡 미리보기 필수).
  metadataBase: new URL(siteUrl()),
  title: {
    default: TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DESCRIPTION,
  keywords: ["봉명리", "고라데이마을", "횡성 숙박", "청일면 펜션", "강원 마을여행", "농촌체험", "봉명리 여행"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: SITE_NAME,
    url: "/",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: DESCRIPTION,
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
