import { ArrowUpRight, Bell, CalendarDays, CalendarPlus, ClipboardList, Sparkles, Users, Utensils, Wallet } from "lucide-react";
import Link from "next/link";
import { requireRole } from "../../lib/current-user";
import { db } from "../../lib/db";
import { eventScope } from "../../lib/events";
import { formatUzs } from "../../lib/currency";
import { formatEventDate, summarizeBudget } from "../../lib/event-budget";
import { WorkspaceMetrics } from "../../components/workspace-metrics";
import { AccountShell } from "../account-shell";
import { LedgerChart } from "../ledger-chart";

export default async function Dashboard() {
  const user = await requireRole("CUSTOMER");
  const scope = eventScope(user.id);
  const [event, count, bookings, unread] = await Promise.all([
    db.event.findFirst({ where: { ...scope, startsAt: { gte: new Date() } }, orderBy: { startsAt: "asc" }, include: { region: true, expenses: true, tasks: { select: { done: true } } } }),
    db.event.count({ where: scope }),
    db.booking.count({ where: { event: scope, status: { in: ["PENDING", "CONFIRMED"] } } }),
    db.notification.count({ where: { userId: user.id, readAt: null } }),
  ]);
  const budget = event ? summarizeBudget(event.budgetUzs, event.guests, event.expenses) : null;
  const chart = budget ? [{ label: "Rejada", value: budget.planned }, { label: "To‘lanmagan", value: budget.unpaid }, { label: "To‘langan", value: budget.paid }] : [];
  const done = event?.tasks.filter((task) => task.done).length ?? 0;

  return <AccountShell title="Mijoz kabineti" name={user.name}>
    <section className="workspace-banner ornament"><div><p className="eyebrow">{event ? "Navbatdagi tadbir" : "Tadbir rejalari"}</p><h2>{event?.name ?? "Birinchi tadbiringizni yarating"}</h2>
      {event && <div className="banner-meta"><span><CalendarDays size={17} aria-hidden="true" />{formatEventDate(event.startsAt)}</span><span><Users size={17} aria-hidden="true" />{event.guests} mehmon</span><span>{event.region.name}</span></div>}</div>
      <Link className="primary-button gold-button" href={event ? `/dashboard/events/${event.id}` : "/dashboard/events"}>{event ? "Tadbirni ochish" : "Tadbir yaratish"} <ArrowUpRight size={18} aria-hidden="true" /></Link>
    </section>
    <WorkspaceMetrics items={[
      { label: "Tadbirlar", value: count, icon: <CalendarDays size={20} /> },
      { label: "Faol bronlar", value: bookings, icon: <ClipboardList size={20} /> },
      { label: "Qolgan byudjet", value: budget ? formatUzs(budget.remaining) : "—", icon: <Wallet size={20} /> },
      { label: "Yangi bildirishnomalar", value: unread, icon: <Bell size={20} /> },
    ]} />
    <div className="workspace-grid">
      <section className="panel"><h2 className="workspace-subtitle">Byudjet holati</h2><LedgerChart data={chart} /><Link className="text-link mt-3 text-sm" href="/dashboard/budget">Byudjetlarni ko‘rish <ArrowUpRight size={16} aria-hidden="true" /></Link></section>
      <section className="panel"><h2 className="workspace-subtitle">Tayyorgarlik</h2>
        {event && <div className="mb-4 text-sm"><p className="mb-2">{done} / {event.tasks.length} vazifa bajarildi</p>{event.tasks.length > 0 && <progress className="w-full accent-bronze" value={done} max={event.tasks.length} aria-label="Bajarilgan vazifalar" />}</div>}
        <div className="workspace-shortcuts">
          <Link href="/dashboard/ai"><Sparkles size={18} /> AI tavsiyalari <ArrowUpRight size={15} /></Link>
          <Link href="/dashboard/guests"><Users size={18} /> Mehmonlar <ArrowUpRight size={15} /></Link>
          <Link href="/table-builder"><Utensils size={18} /> Dasturxon <ArrowUpRight size={15} /></Link>
          <Link href="/dashboard/invitations"><CalendarPlus size={18} /> Taklifnomalar <ArrowUpRight size={15} /></Link>
        </div>
      </section>
    </div>
  </AccountShell>;
}
