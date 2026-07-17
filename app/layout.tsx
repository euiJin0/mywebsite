import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

const title = "Eui Jin — 아이디어를 조합하고 시뮬레이션하는 사람";
const description =
  "열정과 꼼꼼함으로 여러 생각을 연결하고, 실제 상황을 시뮬레이션해 최적의 아이디어를 만드는 Eui Jin의 개인 웹사이트입니다.";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ??
    requestHeaders.get("host") ??
    "localhost:3000";
  const protocol =
    requestHeaders.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https");
  const imageUrl = `${protocol}://${host}/og.png`;

  return {
    title,
    description,
    openGraph: {
      type: "website",
      title,
      description,
      images: [
        {
          url: imageUrl,
          width: 1733,
          height: 907,
          alt: "Eui Jin — Passion × Precision",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
