import { Toaster } from "sonner";
import { defaultLocale } from "../lib/locales";
import type { Metadata } from "next";
import { SiteNav } from "../components/site-nav";
import { SiteFooter } from "../components/site-footer";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "To‘ychi AI", template: "%s · To‘ychi AI" },
  description: "Har qanday tadbir. Barcha xizmatlar. Bitta platforma.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang={defaultLocale}><body>
    <a href="#main" className="skip-link">Asosiy mazmunga o‘tish</a>
    <SiteNav />
    <div id="main" tabIndex={-1} className="site-main">{children}</div>
    <Toaster position="bottom-right" richColors />
    <SiteFooter />
  </body></html>;
}
