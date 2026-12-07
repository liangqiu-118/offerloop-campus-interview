import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "面途 OfferLoop · 大学生模拟写简历与面试全流程练级平台",
  description:
    "从青涩校园经历出发，通过写改简历、按 JD 定制、面试准备、低焦虑模拟面试、正向复盘与回写简历的完整闭环，帮大学生轻松建立面试底气与自信。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen antialiased selection:bg-[#0E3A2F] selection:text-white">
        {children}
      </body>
    </html>
  );
}
