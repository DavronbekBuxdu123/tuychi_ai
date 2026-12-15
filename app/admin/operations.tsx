import { containsText } from "../../lib/database-url";
import Link from "next/link";
import { bookingStatuses, paymentMethods } from "../../lib/booking-core";
import { requireRole } from "../../lib/current-user";
import { formatUzs } from "../../lib/currency";
import { db } from "../../lib/db";
import { formatEventDate } from "../../lib/event-budget";
import { AccountShell } from "../account-shell";

export const operationLabels = { bookings: "Bronlar", orders: "Xizmat buyurtmalari", payments: "Demo to‘lovlar" };
type Area = keyof typeof operationLabels;
export type OperationsQuery = { q?: string | string[]; page?: string | string[] };
const orderLabels = { UNPAID: "To‘lanmagan", PAID: "To‘langan", CANCELLED: "Bekor qilingan" };
const paymentLabels = {
  SIMULATED_SUCCESS: "Muvaffaqiyatli", SIMULATED_FAILURE: "Muvaffaqiyatsiz",
  CANCELLED: "Bekor qilingan", REFUNDED_SIMULATION: "Demo qaytarim",
};

async function getRows(area: Area, q: string, page: number) {
  const pagination = { take: 26, skip: (page - 1) * 25, orderBy: [{ createdAt: "desc" }, { id: "desc" }] } as const;
  const booking = {
    OR: [{ event: { name: containsText(q) } }, { resource: { service: { name: containsText(q) } } }],
  };
  if (area === "bookings") {
    const records = await db.booking.findMany({
      ...pagination, orderBy: [...pagination.orderBy], where: q ? booking : undefined,
      include: { event: { select: { name: true } }, resource: { select: { service: { select: { name: true } } } } },
    });
    return records.map((item) => ({
      id: item.id, title: item.event.name, detail: item.resource.service.name, status: bookingStatuses[item.status],
      amount: item.totalUzs, date: item.startsAt,
    }));
  }
  if (area === "orders") {
    const records = await db.order.findMany({
      ...pagination, orderBy: [...pagination.orderBy], where: q ? { booking } : undefined,
      include: { booking: { select: { event: { select: { name: true } }, resource: { select: { service: { select: { name: true } } } } } } },
    });
    return records.map((item) => ({
      id: item.id, title: item.booking.event.name, detail: item.booking.resource.service.name,
      status: orderLabels[item.status], amount: item.totalUzs, date: item.createdAt,
    }));
  }
  const records = await db.payment.findMany({
    ...pagination, orderBy: [...pagination.orderBy],
    where: q ? { OR: [{ reference: containsText(q) }, { order: { booking } }] } : undefined,
  });
  return records.map((item) => ({
    id: item.id, title: item.reference, detail: paymentMethods[item.method],
    status: paymentLabels[item.status], amount: item.amountUzs, date: item.createdAt,
  }));
}

export async function AdminOperations({ area, searchParams }: { area: Area; searchParams: Promise<OperationsQuery> }) {
  const user = await requireRole("ADMIN");
  const query = await searchParams;
  const q = typeof query.q === "string" ? query.q.trim().slice(0, 100) : "";
  const page = Math.max(1, Math.min(10_000, typeof query.page === "string" ? Number.parseInt(query.page, 10) || 1 : 1));
  const rows = await getRows(area, q, page);
  const path = `/admin/${area}`;
  const pageUrl = (value: number) => `${path}?${new URLSearchParams({ q, page: String(value) })}`;

  return <AccountShell title={operationLabels[area]} name={user.name}>
    <nav className="mt-5 flex flex-wrap gap-4 text-sm font-semibold text-bronze" aria-label="Admin bo‘limlari">
      <Link href="/admin" className="underline">Administrator paneli</Link>
      {(Object.keys(operationLabels) as Area[]).map((key) => <Link key={key} href={`/admin/${key}`} aria-current={key === area ? "page" : undefined} className="underline">{operationLabels[key]}</Link>)}
    </nav>
    <form action={path} className="mt-5 flex max-w-xl items-end gap-3">
      <label className="field flex-1">{area === "payments" ? "Tadbir, xizmat yoki chek raqami" : "Tadbir yoki xizmat nomi"}<input name="q" maxLength={100} defaultValue={q} /></label>
      <button className="primary-button" type="submit">Qidirish</button>
    </form>
    {rows.length === 0 ? <p className="mt-6">Mos yozuv topilmadi.</p> :
      <ul className="mt-6 divide-y divide-stone-200 rounded-2xl border border-bronze/15 bg-white px-5">{rows.slice(0, 25).map((row) => <li key={row.id} className="flex flex-wrap justify-between gap-3 py-4">
        <div className="min-w-0"><p className="break-all font-bold">{row.title}</p><p className="text-sm">{row.detail}</p></div>
        <div><p className="font-semibold">{formatUzs(row.amount)} · {row.status}</p><p className="text-sm">{formatEventDate(row.date)}</p></div>
      </li>)}</ul>}
    <nav className="mt-5 flex gap-5 text-sm text-bronze" aria-label="Natija sahifalari">
      {page > 1 && <Link href={pageUrl(page - 1)} className="underline">Oldingi</Link>}
      {rows.length > 25 && page < 10000 && <Link href={pageUrl(page + 1)} className="underline">Keyingi</Link>}
    </nav>
  </AccountShell>;
}
