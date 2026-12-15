import { ArrowUpRight, CalendarDays, ClipboardList, Package, Utensils, Wallet } from "lucide-react";
import Link from "next/link";
import { bookingStatuses, paymentMethods } from "../../lib/booking-core";
import { requireRole } from "../../lib/current-user";
import { db } from "../../lib/db";
import { formatUzs } from "../../lib/currency";
import { formatEventDate } from "../../lib/event-budget";
import { WorkspaceMetrics } from "../../components/workspace-metrics";
import { LedgerChart } from "../ledger-chart";
import { AccountShell } from "../account-shell";

const profileStatus = { PENDING: "Tasdiq kutilmoqda", APPROVED: "Tasdiqlangan hamkor", REJECTED: "Ariza rad etilgan", SUSPENDED: "Faoliyat to‘xtatilgan" };

export default async function BusinessDashboard() {
  const user = await requireRole("BUSINESS");
  const profile = await db.businessProfile.findUnique({ where: { ownerId: user.id } });
  const owner = { resource: { service: { business: { ownerId: user.id } } } };
  const [states, revenue, services, quotations, recent, revenueByMethod] = await Promise.all([
    db.booking.groupBy({ by: ["status"], where: owner, _count: true }),
    db.payment.aggregate({ where: { status: "SIMULATED_SUCCESS", order: { booking: owner } }, _sum: { amountUzs: true } }),
    db.service.count({ where: { isPublished: true, isSuspended: false, business: { ownerId: user.id } } }),
    db.cateringRequest.count({ where: { status: "REQUESTED", business: { ownerId: user.id } } }),
    db.booking.findMany({ where: owner, take: 4, orderBy: { createdAt: "desc" }, include: { resource: { include: { service: { select: { name: true } } } } } }),
    db.payment.groupBy({ by: ["method"], where: { status: "SIMULATED_SUCCESS", order: { booking: owner } }, _sum: { amountUzs: true } }),
  ]);
  return <AccountShell title="Hamkor kabineti" name={user.name}>
    <section className="workspace-banner ornament"><div><p className="eyebrow">{profile ? profileStatus[profile.status] : "Hamkor profili"}</p><h2>{profile?.name ?? user.name}</h2><p className="mt-3 text-sm">Xizmatlar, bronlar va narx takliflarini boshqaring.</p></div><Link href="/business/calendar" className="primary-button gold-button">Kalendarni ochish <ArrowUpRight size={18} /></Link></section>
    <WorkspaceMetrics items={[
      { label: "Kutilayotgan bronlar", value: states.find((item) => item.status === "PENDING")?._count ?? 0, icon: <ClipboardList size={20} /> },
      { label: "Faol xizmat e’lonlari", value: services, icon: <Package size={20} /> },
      { label: "Yangi katering so‘rovlari", value: quotations, icon: <Utensils size={20} /> },
      { label: "Demo tushum", value: formatUzs(revenue._sum.amountUzs ?? 0), icon: <Wallet size={20} /> },
    ]} />
    <div className="workspace-grid">
      <section className="panel"><h2 className="workspace-subtitle">Bronlar statistikasi</h2><LedgerChart data={states.map((item) => ({ label: bookingStatuses[item.status], value: item._count }))} money={false} /><Link className="text-link mt-3 text-sm" href="/business/analytics">To‘liq analitika <ArrowUpRight size={16} /></Link></section>
      <section className="panel"><h2 className="workspace-subtitle">Oxirgi bronlar</h2>
        {recent.length ? <ul className="divide-y divide-bronze/15">{recent.map((booking) => <li className="py-3 text-sm" key={booking.id}><strong>{booking.resource.service.name}</strong><p>{formatEventDate(booking.startsAt)} · {bookingStatuses[booking.status]}</p></li>)}</ul> : <p className="mb-4 text-sm text-stone-700">Bron so‘rovlari hali yo‘q.</p>}
        <Link className="text-link text-sm" href="/business/bookings"><CalendarDays size={16} /> Bronlarni ko‘rish</Link>
      </section>
    </div>
    <section className="panel mt-4"><h2 className="workspace-subtitle">Usullar bo‘yicha demo tushum</h2><LedgerChart data={revenueByMethod.map((item) => ({ label: paymentMethods[item.method], value: item._sum.amountUzs ?? 0 }))} /></section>
  </AccountShell>;
}
