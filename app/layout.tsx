import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IDS - Send to Google Drive",
  description: "Send text to Google Drive as a .txt file",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tl">
      <body>{children}</body>
    </html>
  );
}
