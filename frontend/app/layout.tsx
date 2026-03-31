import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Resume Architect — AI-Powered Resume Builder",
  description: "AI副驾驶式简历精修工具",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-white antialiased">{children}</body>
    </html>
  );
}
