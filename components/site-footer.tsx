import Link from "next/link";
import { Brand } from "./brand";

const columns = [
  { label: "Katalog", links: [["/services", "Xizmatlar"], ["/products", "Mahsulotlar"], ["/customs", "Hududiy urf-odatlar"]] },
  { label: "Rejalashtirish", links: [["/ai-planner", "AI rejalashtiruvchi"], ["/table-builder", "3D dasturxon"], ["/invitations", "Taklifnomalar"]] },
  { label: "Platforma", links: [["/partners", "Hamkorlar uchun"], ["/register", "Ro‘yxatdan o‘tish"], ["/account", "Shaxsiy kabinet"]] },
];

export function SiteFooter() {
  return <footer className="site-footer">
    <div className="page-width">
      <div className="footer-grid">
        <div><Brand /><p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">Har qanday tadbir. Barcha xizmatlar. Bitta platforma.</p></div>
        {columns.map((column) => <div key={column.label}><h2 className="mb-3 font-semibold text-champagne">{column.label}</h2><ul className="space-y-2 text-sm">{column.links.map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul></div>)}
      </div>
      <p className="footer-bottom">To‘ychi AI · Buxoro, O‘zbekiston</p>
    </div>
  </footer>;
}
