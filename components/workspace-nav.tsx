"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, CalendarDays, ChartNoAxesCombined, ClipboardList, Heart, LayoutDashboard, Mail, Package, Settings, ShieldCheck, ShoppingBag, Sparkles, Store, Users, Utensils, Wallet, type LucideIcon } from "lucide-react";
import type { AccountRole } from "../lib/roles";

type Entry = [string, string, LucideIcon];
const notification: Entry = ["/dashboard/notifications", "Bildirishnomalar", Bell];
const items: Record<AccountRole, Entry[]> = {
  CUSTOMER: [
    ["/dashboard", "Umumiy ko‘rinish", LayoutDashboard], ["/dashboard/events", "Tadbirlarim", CalendarDays],
    ["/dashboard/budget", "Byudjetlar", Wallet], ["/dashboard/bookings", "Bronlarim", ClipboardList],
    ["/dashboard/ai", "AI yordamchi", Sparkles], ["/dashboard/guests", "Mehmonlar", Users], ["/dashboard/tasks", "Vazifalar", ClipboardList],
    ["/dashboard/invitations", "Taklifnomalar", Mail], ["/dashboard/table-builder", "3D dasturxon", Utensils],
    ["/dashboard/favorites", "Saralanganlar", Heart], ["/dashboard/cart", "Savatcha", ShoppingBag],
    ["/dashboard/orders", "Mahsulot buyurtmalari", Package], ["/dashboard/sarpo", "Sarpo", Heart], notification,
  ],
  BUSINESS: [
    ["/business", "Umumiy ko‘rinish", LayoutDashboard], ["/business/bookings", "Bron so‘rovlari", ClipboardList],
    ["/business/calendar", "Kalendar", CalendarDays], ["/business/services", "Xizmatlarim", Store],
    ["/business/products", "Mahsulotlarim", Package], ["/business/catering", "Katering takliflari", Utensils],
    ["/business/menus", "Taomnomalar", Utensils], ["/business/advertising", "Reklama", Sparkles],
    ["/business/analytics", "Analitika", ChartNoAxesCombined], ["/business/profile", "Profil", Users],
    ["/business/settings", "Demo obuna", Settings], notification,
  ],
  ADMIN: [
    ["/admin", "Platforma nazorati", LayoutDashboard], ["/admin/bookings", "Bronlar", CalendarDays],
    ["/admin/orders", "Xizmat buyurtmalari", ClipboardList], ["/admin/payments", "Demo to‘lovlar", Wallet],
    ["/admin/categories", "Toifa va hududlar", Package], ["/admin/services", "Xizmat moderatsiyasi", ShieldCheck],
    ["/admin/products", "Mahsulot moderatsiyasi", ShoppingBag], ["/admin/reviews", "Sharhlar", Heart],
    ["/admin/advertising", "Reklama", Sparkles], ["/admin/settings", "Tariflar", Settings], notification,
  ],
};

export function WorkspaceNav({ role }: { role: AccountRole }) {
  const path = usePathname();
  const active = items[role].filter(([href]) => path === href || path.startsWith(href + "/")).sort((a, b) => b[0].length - a[0].length)[0]?.[0];
  function links() {
    return items[role].map(([href, title, Icon]) => <Link key={href} href={href} aria-current={href === active ? "page" : undefined}><Icon size={17} aria-hidden="true" /><span>{title}</span></Link>);
  }
  return <><nav className="workspace-nav desktop-workspace-nav" aria-label="Kabinet bo‘limlari">{links()}</nav>
    <details key={path} className="mobile-workspace-nav"><summary>Kabinet bo‘limlari</summary><nav className="workspace-nav" aria-label="Mobil kabinet bo‘limlari">{links()}</nav></details></>;
}
