"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Brand } from "./brand";

const links = [
  ["/", "Bosh sahifa"], ["/services", "Xizmatlar"], ["/products", "Mahsulotlar"],
  ["/ai-planner", "AI reja"], ["/table-builder", "3D dasturxon"],
  ["/invitations", "Taklifnomalar"], ["/partners", "Hamkorlar"],
] as const;

export function SiteNav() {
  const path = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const open = menuPath === path;
  return <header className="site-header">
    <div className="page-width site-header-inner">
      <Brand />
      <button type="button" className="site-menu-button view-button" aria-expanded={open} aria-controls="site-nav" aria-label={open ? "Menyuni yopish" : "Menyuni ochish"} onClick={() => setMenuPath(open ? null : path)}>
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
      <nav id="site-nav" className={open ? "site-nav is-open" : "site-nav"} aria-label="Asosiy menyu" onKeyDown={(event) => { if (event.key === "Escape") setMenuPath(null); }}>
        {links.map(([href, label]) => {
          const active = href === "/" ? path === href : path === href || path.startsWith(href + "/");
          return <Link key={href} href={href} aria-current={active ? "page" : undefined} onClick={() => setMenuPath(null)}>{label}</Link>;
        })}
        <Link className="primary-button site-account" href="/account" onClick={() => setMenuPath(null)}>Kabinet <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </nav>
    </div>
  </header>;
}
