import { containsText } from "../../lib/database-url";
import { ArrowUpRight, CalendarDays, ClipboardList, ShieldCheck, Store, Users, Wallet } from "lucide-react";
import { WorkspaceMetrics } from "../../components/workspace-metrics";
import Link from "next/link";
import { requireRole } from "../../lib/current-user";
import { db } from "../../lib/db";
import { formatUzs } from "../../lib/currency";
import { AccountShell } from "../account-shell";
import { businessStatus, userActivity } from "../management-actions";

const labels = { PENDING: "Kutilmoqda", APPROVED: "Tasdiqlangan", REJECTED: "Rad etilgan", SUSPENDED: "To‘xtatilgan" } as const;

export default async function AdminDashboard({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await requireRole("ADMIN");
  const query = (await searchParams).q?.slice(0, 100).trim();
  const [userCount, businessCount, events, bookings, payments, businesses, accounts] = await Promise.all([
    db.user.count(), db.businessProfile.count(), db.event.count(), db.booking.count(),
    db.payment.aggregate({ where: { status: "SIMULATED_SUCCESS" }, _sum: { amountUzs: true } }),
    db.businessProfile.findMany({ where: query ? { name: containsText(query) } : {}, orderBy: [{ status: "desc" }, { name: "asc" }], take: 40 }),
    db.user.findMany({ where: query ? { OR: [{ name: containsText(query) }, { email: containsText(query) }] } : {}, select: { id: true, name: true, email: true, role: true, isActive: true }, orderBy: { createdAt: "desc" }, take: 40 }),
  ]);

  const stats = [
    { label: "Hisoblar", value: userCount, icon: <Users size={20} /> },
    { label: "Hamkorlar", value: businessCount, icon: <Store size={20} /> },
    { label: "Tadbirlar", value: events, icon: <CalendarDays size={20} /> },
    { label: "Bronlar", value: bookings, icon: <ClipboardList size={20} /> },
    { label: "Demo to‘lovlar", value: formatUzs(payments._sum.amountUzs ?? 0), icon: <Wallet size={20} /> },
  ];
  return <AccountShell title="Administrator paneli" name={user.name}>
    <section className="workspace-banner ornament"><div><p className="eyebrow"><ShieldCheck size={16} /> Platforma nazorati</p><h2>To‘ychi AI umumiy holati</h2><p className="mt-3 text-sm">Hisoblar, hamkorlar va demo tranzaksiyalar ustidan nazorat.</p></div><Link className="primary-button gold-button" href="/admin/payments">Demo tranzaksiyalar <ArrowUpRight size={18} /></Link></section>
    <WorkspaceMetrics items={stats} />
    <form className="mt-6 flex max-w-lg items-end gap-3" action="/admin"><label className="field flex-1">Hisob yoki hamkor<input name="q" defaultValue={query} /></label><button className="primary-button" type="submit">Qidirish</button></form>
    <div className="workspace-grid workspace-grid-even">
      <section className="rounded-3xl border border-bronze/15 bg-white p-6"><h2 className="font-serif text-3xl">Hamkorlar</h2><ul className="mt-4 divide-y divide-stone-200">
        {businesses.map((business) => <li key={business.id} className="py-3"><p className="font-bold">{business.name}</p><p className="text-sm text-stone-700">{labels[business.status]} {business.isDemo && "· Demo"}</p>
          <div className="mt-2 flex flex-wrap gap-3 text-sm text-bronze">{(["APPROVED", "REJECTED", "SUSPENDED"] as const).filter((status) => status !== business.status).map((status) => <form key={status} action={businessStatus.bind(null, business.id, status)}><button type="submit" className="underline">{status === "APPROVED" ? "Tasdiqlash" : status === "REJECTED" ? "Rad etish" : "To‘xtatish"}</button></form>)}</div>
        </li>)}
      </ul></section>
      <section className="rounded-3xl border border-bronze/15 bg-white p-6"><h2 className="font-serif text-3xl">Hisoblar</h2><ul className="mt-4 divide-y divide-stone-200">
        {accounts.map((account) => <li key={account.id} className="py-3"><p className="font-bold">{account.name}</p><p className="break-all text-sm text-stone-700">{account.email} · {account.role === "ADMIN" ? "Administrator" : account.role === "BUSINESS" ? "Hamkor" : "Mijoz"}</p>
          {account.role !== "ADMIN" && <form action={userActivity.bind(null, account.id, !account.isActive)}><button type="submit" className="mt-2 text-sm text-bronze underline">{account.isActive ? "Hisobni to‘xtatish" : "Hisobni faollashtirish"}</button></form>}
        </li>)}
      </ul></section>
    </div>
  </AccountShell>;
}
