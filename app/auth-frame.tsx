import { CalendarHeart } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { heroPhoto } from "../lib/catalog-art";

export function AuthFrame({ children }: { children: ReactNode }) {
  return <main className="page-width auth-page">
    <div className="auth-frame">
      <aside className="auth-art">
        <Image src={heroPhoto} fill alt="" sizes="(max-width: 760px) 95vw, 550px" />
        <div className="hero-shade" />
        <div className="auth-art-copy"><span className="feature-icon"><CalendarHeart size={23} aria-hidden="true" /></span><p className="eyebrow">To‘ychi AI</p><p className="auth-art-title">Har qanday tadbir.<br />Bitta platforma.</p></div>
        <span className="hero-image-note">Illyustrativ rasm</span>
      </aside>
      <section className="auth-form">{children}</section>
    </div>
  </main>;
}
