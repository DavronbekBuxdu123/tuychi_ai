import { Toaster } from "sonner";
import { defaultLocale, navText } from "../lib/locales";
import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "To‘ychi AI", template: "%s · To‘ychi AI" },
  description: "Har qanday tadbir. Barcha xizmatlar. Bitta platforma.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang={defaultLocale}>
      <body>
        <header className="bg-ink text-white">
          <div className="page-width flex min-h-18 flex-wrap items-center justify-between gap-3 py-3">
            <Link href="/" className="text-2xl font-extrabold tracking-tight">To‘ychi <span className="text-champagne">AI</span></Link>
            <nav aria-label="Asosiy menyu" className="flex flex-wrap gap-3 text-sm font-medium sm:gap-8">
              <Link href="/" className="hover:text-champagne">{navText[defaultLocale].home}</Link>
              <Link href="/services" className="hover:text-champagne">{navText[defaultLocale].services}</Link>
            <Link href="/products" className="hover:text-champagne">{navText[defaultLocale].products}</Link>
              <Link href="/ai-planner" className="hover:text-champagne">{navText[defaultLocale].planner}</Link>
              <Link href="/table-builder" className="hover:text-champagne">{navText[defaultLocale].table}</Link>
              <Link href="/invitations" className="hover:text-champagne">{navText[defaultLocale].invitations}</Link>
              <Link href="/partners" className="hover:text-champagne">{navText[defaultLocale].partners}</Link>
              <Link href="/account" className="hover:text-champagne">{navText[defaultLocale].account}</Link>
            </nav>
          </div>
        </header>
        {children}
        <Toaster position="bottom-right" richColors />
        <footer className="border-t border-bronze/15"><div className="page-width flex flex-wrap justify-between gap-3 py-8 text-sm font-semibold text-bronze"><span>To‘ychi AI · Buxoro, O‘zbekiston</span><Link className="underline" href="/customs">Hududiy urf-odatlar</Link></div></footer>
      </body>
    </html>
  );
}
