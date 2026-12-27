import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AppProviders } from "@/context/AppProviders";
import { TopNav } from "@/components/layout/TopNav";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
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
    <html lang="vi" className={inter.variable} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <AppProviders>
          <div className="rp-page">
            <TopNav />
            <div id="main-content" tabIndex={-1} className="flex-1 flex flex-col outline-none">
              {children}
            </div>
            <Footer />
          </div>
        </AppProviders>
      </body>
    </html>
  );
}