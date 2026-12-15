import { Bell, CalendarHeart, LogOut, ShieldCheck, Store } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { WorkspaceNav } from "../components/workspace-nav";
import { currentUser } from "../lib/current-user";
import { logOut } from "./auth-actions";

const roles = {
  CUSTOMER: { label: "Mijoz kabineti", icon: CalendarHeart },
  BUSINESS: { label: "Hamkor kabineti", icon: Store },
  ADMIN: { label: "Administrator paneli", icon: ShieldCheck },
};

export async function AccountShell({ title, name, children }: { title: string; name: string; children?: ReactNode }) {
  const user = await currentUser();
  const role = user?.role ?? "CUSTOMER";
  const { label, icon: Icon } = roles[role];

  return <div className="workspace-shell page-width" data-role={role.toLowerCase()}>
    <aside className="workspace-sidebar">
      <div className="workspace-role"><span><Icon size={22} aria-hidden="true" /></span><div><strong>{label}</strong><p>{name}</p></div></div>
      <WorkspaceNav role={role} />
    </aside>
    <main className="workspace-main">
      <header className="workspace-header">
        <div><p className="eyebrow">{label}</p><h1>{title}</h1></div>
        <div className="flex flex-wrap items-center gap-2">
          <Link className="view-button" title="Bildirishnomalar" aria-label="Bildirishnomalar" href="/dashboard/notifications"><Bell size={18} aria-hidden="true" /></Link>
          <form action={logOut}><button className="view-button" type="submit"><LogOut size={17} aria-hidden="true" /> Chiqish</button></form>
        </div>
      </header>
      {children}
    </main>
  </div>;
}
