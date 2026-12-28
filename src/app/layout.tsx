import type { Metadata } from "next";
import {
  Be_Vietnam_Pro,
  Bricolage_Grotesque,
  JetBrains_Mono,
} from "next/font/google";
import { AppProviders } from "@/context/AppProviders";
import { TopNav } from "@/components/layout/TopNav";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "vietnamese"],
  weight: "variable",
  variable: "--font-bricolage",
  display: "swap",
});

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-vietnam",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  weight: "variable",
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "VuBox — Client-side Toolkit",
    template: "%s · VuBox",
  },
  description:
    "Bộ công cụ tiện ích chạy trực tiếp trên trình duyệt: QR, đổi đuôi & resize ảnh, cắt/tách/gộp PDF, JSON, Base64, văn bản và tạo mật khẩu. Zero upload.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      data-scroll-behavior="smooth"
      className={`${bricolage.variable} ${beVietnam.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <AppProviders>
          <div className="rp-page">
            <TopNav />
            <div id="main-content" tabIndex={-1} className="rp-main-region">
              {children}
            </div>
            <Footer />
          </div>
        </AppProviders>
      </body>
    </html>
  );
}
