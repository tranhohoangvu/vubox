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
  title: "VuBox — Warm Client-side Toolkit",
  description:
    "Tạo mã QR tĩnh và chuyển đổi định dạng ảnh ngay trên trình duyệt, không database.",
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
            {children}
            <Footer />
          </div>
        </AppProviders>
      </body>
    </html>
  );
}