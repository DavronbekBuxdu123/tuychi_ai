import Link from "next/link";
import { requireRole } from "../../../lib/current-user";
import { db } from "../../../lib/db";
import { paymentMethods } from "../../../lib/booking-core";
import { formatUzs } from "../../../lib/currency";
import { formatEventDate } from "../../../lib/event-budget";
import { AccountShell } from "../../account-shell";

export default async function ProductOrders({ searchParams }: { searchParams: Promise<{ receipt?: string }> }) {
  const user = await requireRole("CUSTOMER");
  const { receipt } = await searchParams;
  const orders = await db.productOrder.findMany({ where: { userId: user.id }, include: { items: true }, orderBy: { createdAt: "desc" }, take: 50 });

  return <AccountShell title="Mahsulot buyurtmalari" name={user.name}>
    {orders.length === 0 && <Link href="/products" className="primary-button mt-6">Mahsulotlarni ko‘rish</Link>}
    <div className="mt-6 grid gap-4 lg:grid-cols-2">{orders.map((order) => <article className={`rounded-2xl border p-6 ${receipt === order.id ? "border-bronze bg-champagne/15" : "border-bronze/15 bg-white"}`} key={order.id}>
      <h2 className="font-serif text-3xl">Demo chek</h2><p className="mt-2 break-all text-sm">{order.reference}</p><p className="mt-2 text-sm">{formatEventDate(order.createdAt)} · {paymentMethods[order.method]}</p>
      <ul className="mt-3 divide-y divide-stone-200">{order.items.map((item) => <li key={item.id} className="py-2">{item.name} · {item.quantity} × {formatUzs(item.unitUzs)}</li>)}</ul>
      <p className="mt-3 font-bold">{formatUzs(order.totalUzs)}</p><p className="text-sm">Bu demo to‘lov. Haqiqiy pul yechilmaydi.</p>
    </article>)}</div>
  </AccountShell>;
}
