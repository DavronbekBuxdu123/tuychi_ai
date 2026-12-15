import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "To‘ychi AI",
  description: "Har qanday tadbir. Barcha xizmatlar. Bitta platforma.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uz">
      <body>{children}</body>
    </html>
  );
}
